const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('ledger migration has complete PostgreSQL dollar-quoted function bodies', () => {
  const migration = fs.readFileSync(path.join(__dirname, '../db/migrations/002_double_entry_invariants.sql'), 'utf8');
  assert.equal((migration.match(/\\$\\$/g) || []).length, 10, 'five PL/pgSQL functions must have paired dollar quotes');
  assert.equal(/AS \\$(?!\\$)/.test(migration), false, 'function bodies must not use an unmatched single-dollar delimiter');
  assert.match(migration, /CREATE CONSTRAINT TRIGGER ledger_transactions_balance_at_commit/);
});
