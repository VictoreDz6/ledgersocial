const test = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../index');

async function withServer(app, run) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const address = server.address();
  try {
    await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}

test('health endpoint responds and includes baseline security headers', async () => {
  await withServer(createApp(), async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/health`);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'ok', service: 'ledgersocial-api' });
    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('x-frame-options'), 'DENY');
    assert.equal(response.headers.get('cache-control'), 'no-store');
  });
});

test('withdrawal creation is fail-closed and never queues a simulated payment', async () => {
  await withServer(createApp(), async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/withdrawals`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ asset: 'ETH', amount: 1, recipient: '0x0000000000000000000000000000000000000000' }),
    });
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error, 'financial_operations_unavailable');
  });
});

test('withdrawal listing is disabled to prevent cross-user data exposure', async () => {
  await withServer(createApp(), async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/withdrawals`);
    assert.equal(response.status, 503);
    assert.equal((await response.json()).error, 'financial_operations_unavailable');
  });
});

test('malformed JSON is rejected with a client error', async () => {
  await withServer(createApp(), async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/withdrawals`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{invalid',
    });
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error, 'invalid_json');
  });
});

test('unknown routes return JSON 404 responses', async () => {
  await withServer(createApp(), async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/unknown`);
    assert.equal(response.status, 404);
    assert.equal((await response.json()).error, 'not_found');
  });
});
