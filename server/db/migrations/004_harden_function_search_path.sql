-- Pin a safe, deterministic search_path for all ledger trigger/helper functions.
ALTER FUNCTION public.ledger_assert_transaction_balanced(UUID)
  SET search_path = pg_catalog, public;
ALTER FUNCTION public.ledger_guard_transaction()
  SET search_path = pg_catalog, public;
ALTER FUNCTION public.ledger_guard_account()
  SET search_path = pg_catalog, public;
ALTER FUNCTION public.ledger_guard_entry()
  SET search_path = pg_catalog, public;
ALTER FUNCTION public.ledger_deferred_balance_check()
  SET search_path = pg_catalog, public;
