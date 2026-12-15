const { test } = require('node:test');
const assert = require('node:assert/strict');
const demo = require('../api/demo-request');
const body = { name: 'Test User', business: 'Sample Shop', email: 'test@example.com' };
async function request(changes = {}) {
  const headers = { host: 'localhost', origin: 'http://localhost', 'content-type': 'application/json' };
  const req = { method: 'POST', body, ...changes, headers: { ...headers, ...changes.headers } };
  const res = {
    setHeader() {},
    status(code) { this.code = code; return this; },
    json(value) { this.value = value; },
  };
  await demo(req, res);
  return [res.code, res.value];
}

test('rejects unsupported, off-origin, invalid and honeypot requests; reports a missing sender', async () => {
  delete process.env.RESEND_API_KEY;
  delete process.env.RESEND_FROM_EMAIL;
  for (const [changes, expected] of [
    [{ method: 'GET' }, 405],
    [{ headers: { 'content-type': 'text/plain' } }, 415],
    [{ headers: { 'content-length': '16001' } }, 413],
    [{ headers: { origin: 'https://other.example' } }, 403],
    [{ body: { ...body, email: 'not-an-email' } }, 400],
    [{ body: { ...body, message: 'a'.repeat(2001) } }, 400],
    [{ body: { ...body, website: 'spam.test' } }, 400],
    [{}, 503],
  ]) assert.deepEqual(await request(changes), [expected, { ok: false }]);
});

test('sends to the fixed inbox and only confirms if the provider accepts it', async t => {
  process.env.RESEND_API_KEY = 'mock-key';
  process.env.RESEND_FROM_EMAIL = 'Shop360 <sender@example.com>';
  t.after(() => { delete process.env.RESEND_API_KEY; delete process.env.RESEND_FROM_EMAIL; });
  const fetch = t.mock.method(global, 'fetch', async () => new Response(JSON.stringify({ id: 'mock-receipt' })));
  assert.deepEqual(await request({ body: { ...body, to: 'other@example.com' } }), [200, { ok: true }]);
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, 'https://api.resend.com/emails');
  const message = JSON.parse(options.body);
  assert.deepEqual(message.to, ['hello@shop360.africa']);
  assert.equal(message.reply_to, body.email);
  assert.match(message.text, /Sample Shop/);
  fetch.mock.mockImplementation(async () => new Response('{}', { status: 429 }));
  assert.deepEqual(await request(), [502, { ok: false }]);
});
