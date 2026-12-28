const { createHash } = require('node:crypto');

const SCALE = 10n ** 18n;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

class LedgerError extends Error {
  constructor(code, status = 400) {
    super(code);
    this.name = 'LedgerError';
    this.code = code;
    this.status = status;
  }
}

function parseAmount(value) {
  if (typeof value !== 'string' || !/^(?:0|[1-9]\d{0,17})(?:\.\d{1,18})?$/.test(value)) {
    throw new LedgerError('invalid_amount');
  }
  const [whole, fraction = ''] = value.split('.');
  const units = BigInt(whole) * SCALE + BigInt((fraction + '0'.repeat(18)).slice(0, 18));
  if (units <= 0n) throw new LedgerError('invalid_amount');
  return units;
}

function formatAmount(units) {
  const whole = units / SCALE;
  const fraction = (units % SCALE).toString().padStart(18, '0').replace(/0+$/, '');
  return fraction ? `${whole}.${fraction}` : whole.toString();
}

function normalizePosting(input) {
  const idempotencyKey = String(input?.idempotencyKey || '');
  if (idempotencyKey.length < 8 || idempotencyKey.length > 128) {
    throw new LedgerError('invalid_idempotency_key');
  }
  if (!Array.isArray(input?.entries) || input.entries.length < 2 || input.entries.length > 100) {
    throw new LedgerError('invalid_entry_count');
  }
  const description = String(input.description || '').trim();
  if (description.length > 500) throw new LedgerError('invalid_description');

  const totals = new Map();
  const entries = input.entries.map((entry) => {
    const accountId = String(entry?.accountId || '').toLowerCase();
    const assetCode = String(entry?.assetCode || '').toUpperCase();
    const direction = String(entry?.direction || '').toLowerCase();
    if (!UUID_PATTERN.test(accountId)) throw new LedgerError('invalid_account_id');
    if (!/^[A-Z0-9._-]{2,16}$/.test(assetCode)) throw new LedgerError('invalid_asset_code');
    if (direction !== 'debit' && direction !== 'credit') throw new LedgerError('invalid_direction');
    const units = parseAmount(entry.amount);
    const current = totals.get(assetCode) || { debit: 0n, credit: 0n };
    current[direction] += units;
    totals.set(assetCode, current);
    return { accountId, assetCode, direction, amount: formatAmount(units), units };
  });

  for (const [assetCode, total] of totals) {
    if (total.debit !== total.credit) {
      throw new LedgerError('unbalanced_transaction', 422);
    }
  }
  if (![...totals.values()].some((total) => total.debit > 0n)) {
    throw new LedgerError('empty_transaction');
  }

  const canonicalEntries = entries
    .map(({ units, ...entry }) => entry)
    .sort((a, b) => [a.assetCode, a.accountId, a.direction, a.amount].join(':')
      .localeCompare([b.assetCode, b.accountId, b.direction, b.amount].join(':')));
  const canonical = JSON.stringify({ description, entries: canonicalEntries });
  const requestHash = createHash('sha256').update(canonical).digest('hex');
  return { idempotencyKey, description, entries, requestHash };
}

function createLedgerService(pool) {
  if (!pool || typeof pool.connect !== 'function') {
    throw new TypeError('A PostgreSQL-compatible pool is required');
  }

  async function postTransaction(input) {
    const posting = normalizePosting(input);
    const client = await pool.connect();
    let inTransaction = false;
    try {
      await client.query('BEGIN');
      inTransaction = true;
      const inserted = await client.query(
        `INSERT INTO ledger_transactions (idempotency_key, request_hash, status, description)
         VALUES ($1, $2, 'pending', $3)
         ON CONFLICT (idempotency_key) DO NOTHING
         RETURNING id, status`,
        [posting.idempotencyKey, posting.requestHash, posting.description || null],
      );

      if (inserted.rows.length === 0) {
        const existing = await client.query(
          'SELECT id, status, request_hash FROM ledger_transactions WHERE idempotency_key = $1 FOR UPDATE',
          [posting.idempotencyKey],
        );
        const transaction = existing.rows[0];
        if (!transaction || transaction.request_hash !== posting.requestHash) {
          throw new LedgerError('idempotency_key_conflict', 409);
        }
        if (transaction.status !== 'posted') {
          throw new LedgerError('transaction_not_finalized', 409);
        }
        await client.query('COMMIT');
        inTransaction = false;
        return { transactionId: transaction.id, status: 'posted', replayed: true };
      }

      const transactionId = inserted.rows[0].id;
      for (const entry of posting.entries) {
        await client.query(
          `INSERT INTO ledger_entries (transaction_id, account_id, asset_code, direction, amount)
           VALUES ($1, $2, $3, $4, $5::numeric)`,
          [transactionId, entry.accountId, entry.assetCode, entry.direction, entry.amount],
        );
      }
      const finalized = await client.query(
        `UPDATE ledger_transactions SET status = 'posted', posted_at = NOW()
         WHERE id = $1 AND status = 'pending' RETURNING id`,
        [transactionId],
      );
      if (finalized.rows.length !== 1) throw new LedgerError('transaction_not_finalized', 409);
      await client.query('COMMIT');
      inTransaction = false;
      return { transactionId, status: 'posted', replayed: false };
    } catch (error) {
      if (inTransaction) {
        try { await client.query('ROLLBACK'); } catch { /* preserve the original failure */ }
      }
      throw error;
    } finally {
      client.release();
    }
  }

  return { postTransaction };
}

module.exports = { createLedgerService, normalizePosting, parseAmount, LedgerError };
