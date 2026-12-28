const test = require('node:test');
const assert = require('node:assert/strict');
const { createLedgerService, normalizePosting, LedgerError } = require('../ledger/service');

const A = '11111111-1111-4111-8111-111111111111';
const B = '22222222-2222-4222-8222-222222222222';

function fakePool() {
  const state = { transactions: new Map(), entries: [], insertedEntries: 0, released: 0 };
  return {
    state,
    async connect() {
      return {
        async query(sql, values = []) {
          if (sql === 'BEGIN' || sql === 'COMMIT' || sql === 'ROLLBACK') return { rows: [] };
          if (sql.includes('INSERT INTO ledger_transactions')) {
            const [key, hash, description] = values;
            if (state.transactions.has(key)) return { rows: [] };
            const row = { id: `tx-${state.transactions.size + 1}`, status: 'pending', request_hash: hash, description };
            state.transactions.set(key, row);
            return { rows: [{ id: row.id, status: row.status }] };
          }
          if (sql.includes('SELECT id, status, request_hash FROM ledger_transactions')) {
            const row = state.transactions.get(values[0]);
            return { rows: row ? [{ id: row.id, status: row.status, request_hash: row.request_hash }] : [] };
          }
          if (sql.includes('INSERT INTO ledger_entries')) {
            state.insertedEntries += 1;
            state.entries.push(values);
            return { rows: [], rowCount: 1 };
          }
          if (sql.includes('UPDATE ledger_transactions SET status')) {
            const row = [...state.transactions.values()].find((item) => item.id === values[0]);
            if (!row || row.status !== 'pending') return { rows: [] };
            row.status = 'posted';
            return { rows: [{ id: row.id }] };
          }
          throw new Error(`Unexpected SQL: ${sql}`);
        },
        release() { state.released += 1; },
      };
    },
  };
}

function validPosting(overrides = {}) {
  return {
    idempotencyKey: 'transfer-0001',
    description: 'Internal test transfer',
    entries: [
      { accountId: A, assetCode: 'USD', direction: 'debit', amount: '10.250000000000000001' },
      { accountId: B, assetCode: 'USD', direction: 'credit', amount: '10.250000000000000001' },
    ],
    ...overrides,
  };
}

test('normalizes exact decimal strings and balances each asset independently', () => {
  const normalized = normalizePosting(validPosting());
  assert.equal(normalized.entries[0].amount, '10.250000000000000001');
  assert.equal(normalized.entries[1].amount, '10.250000000000000001');
  assert.match(normalized.requestHash, /^[a-f0-9]{64}$/);
  assert.throws(() => normalizePosting(validPosting({ entries: [
    { accountId: A, assetCode: 'USD', direction: 'debit', amount: '10' },
    { accountId: B, assetCode: 'USD', direction: 'credit', amount: '9.99' },
  ] })), (error) => error instanceof LedgerError && error.code === 'unbalanced_transaction');
});

test('canonical idempotency hash ignores entry ordering and decimal formatting', () => {
  const first = normalizePosting(validPosting({ entries: [
    { accountId: A, assetCode: 'USD', direction: 'debit', amount: '10.25' },
    { accountId: B, assetCode: 'USD', direction: 'credit', amount: '10.25' },
  ] }));
  const reversed = normalizePosting(validPosting({ entries: [
    { accountId: B, assetCode: 'usd', direction: 'CREDIT', amount: '10.2500' },
    { accountId: A, assetCode: 'usd', direction: 'DEBIT', amount: '10.25' },
  ] }));
  assert.equal(first.requestHash, reversed.requestHash);
});

test('each asset must balance independently', () => {
  assert.throws(() => normalizePosting(validPosting({ entries: [
    { accountId: A, assetCode: 'USD', direction: 'debit', amount: '10' },
    { accountId: B, assetCode: 'EUR', direction: 'credit', amount: '10' },
  ] })), (error) => error instanceof LedgerError && error.code === 'unbalanced_transaction');
});

test('posting is atomic, writes entries, and finalizes only after all entries', async () => {
  const pool = fakePool();
  const service = createLedgerService(pool);
  const result = await service.postTransaction(validPosting());
  assert.deepEqual(result, { transactionId: 'tx-1', status: 'posted', replayed: false });
  assert.equal(pool.state.insertedEntries, 2);
  assert.equal(pool.state.transactions.get('transfer-0001').status, 'posted');
  assert.equal(pool.state.released, 1);
});

test('same idempotency key and same payload returns the original posting', async () => {
  const pool = fakePool();
  const service = createLedgerService(pool);
  const first = await service.postTransaction(validPosting());
  const replay = await service.postTransaction(validPosting());
  assert.equal(replay.transactionId, first.transactionId);
  assert.equal(replay.replayed, true);
  assert.equal(pool.state.insertedEntries, 2);
  assert.equal(pool.state.transactions.size, 1);
});

test('same idempotency key with a different payload is rejected', async () => {
  const pool = fakePool();
  const service = createLedgerService(pool);
  await service.postTransaction(validPosting());
  await assert.rejects(
    service.postTransaction(validPosting({ description: 'Different instruction' })),
    (error) => error instanceof LedgerError && error.code === 'idempotency_key_conflict',
  );
  assert.equal(pool.state.insertedEntries, 2);
});

test('invalid or unbalanced instructions are rejected before opening a database transaction', async () => {
  let connects = 0;
  const service = createLedgerService({ async connect() { connects += 1; throw new Error('should not connect'); } });
  await assert.rejects(service.postTransaction(validPosting({ entries: [
    { accountId: A, assetCode: 'USD', direction: 'debit', amount: '5' },
    { accountId: B, assetCode: 'USD', direction: 'credit', amount: '4' },
  ] })), /unbalanced_transaction/);
  await assert.rejects(service.postTransaction(validPosting({ entries: [
    { accountId: A, assetCode: 'USD', direction: 'debit', amount: 0.1 },
    { accountId: B, assetCode: 'USD', direction: 'credit', amount: '0.1' },
  ] })), /invalid_amount/);
  assert.equal(connects, 0);
});

test('database failures roll back and release the connection', async () => {
  let rolledBack = false;
  let released = false;
  const pool = { async connect() { return {
    async query(sql) {
      if (sql === 'BEGIN') return { rows: [] };
      if (sql === 'ROLLBACK') { rolledBack = true; return { rows: [] }; }
      if (sql.includes('INSERT INTO ledger_transactions')) throw new Error('database failure');
      throw new Error('unexpected query');
    },
    release() { released = true; },
  }; } };
  await assert.rejects(createLedgerService(pool).postTransaction(validPosting()), /database failure/);
  assert.equal(rolledBack, true);
  assert.equal(released, true);
});
