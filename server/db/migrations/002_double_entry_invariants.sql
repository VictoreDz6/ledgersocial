-- Double-entry posting invariants. This migration does not enable any public money-movement endpoint.
ALTER TABLE ledger_transactions
  ADD COLUMN request_hash VARCHAR(64);

-- Existing historical rows, if any, cannot be safely replayed through the new service.
-- The service rejects an idempotency-key collision when the stored hash is NULL/different.
ALTER TABLE ledger_transactions
  ADD CONSTRAINT ledger_transactions_request_hash_format
  CHECK (request_hash IS NULL OR request_hash ~ '^[a-f0-9]{64}$');

CREATE OR REPLACE FUNCTION ledger_assert_transaction_balanced(p_transaction_id UUID)
RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
  entry_count BIGINT;
BEGIN
  SELECT COUNT(*) INTO entry_count
  FROM ledger_entries
  WHERE transaction_id = p_transaction_id;

  IF entry_count < 2 THEN
    RAISE EXCEPTION 'posted ledger transaction requires at least two entries'
      USING ERRCODE = '23514';
  END IF;

  IF EXISTS (
    SELECT asset_code
    FROM ledger_entries
    WHERE transaction_id = p_transaction_id
    GROUP BY asset_code
    HAVING SUM(CASE WHEN direction = 'debit' THEN amount ELSE 0::numeric END)
        <> SUM(CASE WHEN direction = 'credit' THEN amount ELSE 0::numeric END)
  ) THEN
    RAISE EXCEPTION 'ledger transaction is not balanced per asset'
      USING ERRCODE = '23514';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION ledger_guard_transaction()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.status = 'posted' THEN
      RAISE EXCEPTION 'posted ledger transactions are immutable' USING ERRCODE = '55000';
    END IF;
    RETURN OLD;
  END IF;

  IF OLD.status = 'posted' THEN
    RAISE EXCEPTION 'posted ledger transactions are immutable' USING ERRCODE = '55000';
  END IF;

  IF NEW.status = 'posted' THEN
    PERFORM ledger_assert_transaction_balanced(NEW.id);
    IF NEW.posted_at IS NULL THEN
      NEW.posted_at := NOW();
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER ledger_transactions_guard
BEFORE UPDATE OR DELETE ON ledger_transactions
FOR EACH ROW EXECUTE FUNCTION ledger_guard_transaction();

-- Ledger account identity and asset denomination are permanent once created.
CREATE OR REPLACE FUNCTION ledger_guard_account()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.asset_code IS DISTINCT FROM OLD.asset_code
     OR NEW.account_kind IS DISTINCT FROM OLD.account_kind THEN
    RAISE EXCEPTION 'ledger account identity and asset are immutable' USING ERRCODE = '55000';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER ledger_accounts_guard
BEFORE UPDATE ON ledger_accounts
FOR EACH ROW EXECUTE FUNCTION ledger_guard_account();

CREATE OR REPLACE FUNCTION ledger_guard_entry()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  target_transaction UUID;
  target_status TEXT;
  account_asset TEXT;
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.transaction_id <> OLD.transaction_id THEN
    RAISE EXCEPTION 'ledger entries cannot be moved between transactions' USING ERRCODE = '55000';
  END IF;

  target_transaction := CASE WHEN TG_OP = 'DELETE' THEN OLD.transaction_id ELSE NEW.transaction_id END;

  -- Serialize entry writes against posting; after waiting, the status is re-read under row lock.
  SELECT status INTO target_status
  FROM ledger_transactions
  WHERE id = target_transaction
  FOR UPDATE;

  IF target_status IS NULL THEN
    RAISE EXCEPTION 'ledger transaction does not exist' USING ERRCODE = '23503';
  END IF;
  IF target_status <> 'pending' THEN
    RAISE EXCEPTION 'entries may only be added to pending transactions' USING ERRCODE = '55000';
  END IF;

  IF TG_OP <> 'DELETE' THEN
    SELECT asset_code INTO account_asset
    FROM ledger_accounts
    WHERE id = NEW.account_id;
    IF account_asset IS DISTINCT FROM NEW.asset_code THEN
      RAISE EXCEPTION 'entry asset must match its ledger account asset' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
  END IF;
  RETURN OLD;
END;
$$;

CREATE TRIGGER ledger_entries_guard
BEFORE INSERT OR UPDATE OR DELETE ON ledger_entries
FOR EACH ROW EXECUTE FUNCTION ledger_guard_entry();

-- Also validate the final transaction state at commit. This catches direct SQL writes
-- that try to leave a transaction marked posted with incomplete/unbalanced entries.
CREATE OR REPLACE FUNCTION ledger_deferred_balance_check()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  current_status TEXT;
BEGIN
  SELECT status INTO current_status FROM ledger_transactions WHERE id = NEW.id;
  IF current_status = 'posted' THEN
    PERFORM ledger_assert_transaction_balanced(NEW.id);
  END IF;
  RETURN NULL;
END;
$$;

CREATE CONSTRAINT TRIGGER ledger_transactions_balance_at_commit
AFTER INSERT OR UPDATE ON ledger_transactions
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION ledger_deferred_balance_check();
