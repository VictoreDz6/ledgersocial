const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp, hashToken, normalizeEmail } = require('../index');

async function withServer(app, run) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const address = server.address();
  try { await run(`http://127.0.0.1:${address.port}`); }
  finally { await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())); }
}

test('health endpoint responds and includes security headers', async () => {
  await withServer(createApp(), async (url) => {
    const response = await fetch(`${url}/api/health`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('x-frame-options'), 'DENY');
  });
});

test('readiness endpoint confirms a PostgreSQL round trip', async () => {
  const pool = { async query(sql) {
    assert.equal(sql, 'SELECT 1');
    return { rows: [{ '?column?': 1 }] };
  } };
  await withServer(createApp({ pool, dbConfigured: true }), async (url) => {
    const response = await fetch(`${url}/api/ready`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'ready', database: 'connected' });
  });
});

test('readiness endpoint fails closed when database is unavailable', async () => {
  const pool = { async query() { throw new Error('sensitive driver detail'); } };
  await withServer(createApp({ pool, dbConfigured: true }), async (url) => {
    const response = await fetch(`${url}/api/ready`);
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { status: 'not_ready', database: 'unavailable' });
  });
});

test('financial routes fail closed', async () => {
  await withServer(createApp(), async (url) => {
    for (const route of ['/api/withdrawals', '/api/deposits', '/api/trades', '/api/staking']) {
      const response = await fetch(`${url}${route}`, { method: 'POST' });
      assert.equal(response.status, 503, route);
    }
  });
});

test('authentication endpoints fail closed when DATABASE_URL is absent', async () => {
  await withServer(createApp({ dbConfigured: false }), async (url) => {
    const response = await fetch(`${url}/api/auth/register`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'person@example.com', password: 'long-enough-password' }),
    });
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error, 'database_not_configured');
  });
});

test('registration creates a password-hashed account and opaque server session', async () => {
  let insertedUser = null;
  let insertedSession = null;
  const pool = { async query(sql, values) {
    if (sql.includes('INSERT INTO users')) {
      insertedUser = { id: 'user-uuid', email: values[0], password_hash: values[1], display_name: values[2] };
      return { rows: [{ id: insertedUser.id, email: insertedUser.email, display_name: insertedUser.display_name, created_at: 'now' }] };
    }
    if (sql.includes('INSERT INTO user_sessions')) {
      insertedSession = values;
      return { rows: [], rowCount: 1 };
    }
    throw new Error('Unexpected query');
  } };
  await withServer(createApp({ pool, dbConfigured: true }), async (url) => {
    const response = await fetch(`${url}/api/auth/register`, {
      method: 'POST', headers: { 'content-type': 'application/json', origin: 'http://localhost:5173' },
      body: JSON.stringify({ email: ' PERSON@Example.com ', password: 'a-very-long-password', displayName: 'Trader' }),
    });
    assert.equal(response.status, 201);
    assert.equal(insertedUser.email, 'person@example.com');
    assert.notEqual(insertedUser.password_hash, 'a-very-long-password');
    assert.equal(insertedSession[0], 'user-uuid');
    assert.match(insertedSession[1], /^[a-f0-9]{64}$/);
    assert.match(response.headers.get('set-cookie'), /HttpOnly/);
    assert.match(response.headers.get('set-cookie'), /SameSite=Strict/);
  });
});

test('invalid registration passwords are rejected', async () => {
  const pool = { async query() { throw new Error('database must not be queried'); } };
  await withServer(createApp({ pool, dbConfigured: true }), async (url) => {
    const response = await fetch(`${url}/api/auth/register`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'person@example.com', password: 'short' }),
    });
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error, 'password_policy');
  });
});

test('session tokens are stored as one-way hashes and emails normalize', () => {
  assert.equal(normalizeEmail(' A@EXAMPLE.COM '), 'a@example.com');
  assert.equal(hashToken('sample-token').length, 64);
  assert.notEqual(hashToken('sample-token'), 'sample-token');
});
