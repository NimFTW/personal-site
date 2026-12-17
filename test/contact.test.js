import test from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../worker.js';

import { readFileSync } from 'node:fs';

const config = JSON.parse(readFileSync(new URL('../wrangler.jsonc', import.meta.url)));
const hostname = 'feature-contact-form-personal-site.simon-jackson01.workers.dev';
const origin = 'https://' + hostname;
const fields = { name: 'Visitor', email: 'visitor+test@example.org', message: 'Hello', token: 'test' };
const verified = { success: true, hostname, action: 'contact' };

async function run(status, options = {}) {
  const sent = [];
  const env = {
    ...config.previews.vars,
    TURNSTILE_SECRET_KEY: 'mock',
    CONTACT_LIMIT: { limit: async () => ({ success: true }) },
    CONTACT_EMAIL: { send: async mail => {
      sent.push(mail);
      if (options.fail) throw Error('private provider detail');
      return { messageId: 'mock' };
    } },
    ...options.env,
  };
  const request = new Request((options.origin ?? origin) + '/api/contact', {
    method: options.method ?? 'POST',
    headers: { Origin: options.source ?? options.origin ?? origin, 'Content-Type': 'application/json', 'CF-Connecting-IP': '192.0.2.1' },
    body: options.method ? undefined : JSON.stringify({ ...fields, ...options.fields }),
  });
  const response = await handle(request, env, async (url, init) => {
    assert.equal(url, 'https://challenges.cloudflare.com/turnstile/v0/siteverify');
    assert.equal(init.body.get('response'), fields.token);
    assert.equal(init.body.get('secret'), 'mock');
    return Response.json({ ...verified, ...options.check }, { status: options.http ?? 200 });
  });
  assert.equal(response.status, status);
  assert.deepEqual(await response.json(), { ok: status === 200 });
  assert.equal(sent.length, options.fail || (status === 200 && !options.method) ? 1 : 0);
  return sent[0];
}

test('fixed envelope and visitor reply address', async () => {
  const mail = await run(200, { fields: { to: 'other@example.com', from: 'other@example.com' } });
  assert.equal(mail.from, 'contact@sjackson.co.uk');
  assert.equal(mail.to, 'simon@sjackson.co.uk');
  assert.equal(mail.replyTo, fields.email);
  assert.ok(mail.text.includes(fields.message));
});
test('readiness never sends', () => run(200, { method: 'GET' }));
test('preview rejects production host', () => run(503, { origin: 'https://sjackson.co.uk' }));
for (const key of ['CONTACT_HOSTS', 'CONTACT_EMAIL', 'CONTACT_LIMIT', 'TURNSTILE_SECRET_KEY']) {
  test('missing ' + key, () => run(503, { env: { [key]: undefined } }));
}
for (const check of [{ success: false }, { hostname: 'example.com' }, { action: 'login' }]) {
  test('reject wrong ' + Object.keys(check)[0], () => run(403, { check }));
}
for (const fields of [{ name: ' ' }, { email: 'x@example.org\r\nBcc: y@example.org' },
  { email: 'a@-example.org' }, { message: 'x'.repeat(5001) }, { token: '' },
  { token: 'x'.repeat(2049) }, { message: 'x'.repeat(40000) }]) {
  test('invalid ' + Object.keys(fields)[0] + ' length ' + Object.values(fields)[0].length,
    () => run(400, { fields }));
}
test('throttled', () => run(429, { env: { CONTACT_LIMIT: { limit: async () => ({ success: false }) } } }));
test('verification unavailable', () => run(503, { http: 502 }));
test('mail error stays private', () => run(503, { fail: true }));

for (const host of ['personal-site.simon-jackson01.workers.dev', 'sjackson.co.uk', 'www.sjackson.co.uk', 'preview.sjackson.co.uk']) {
  const production = { origin: 'https://' + host, env: config.vars };
  test('matching production token on ' + host, () =>
    run(200, { ...production, check: { hostname: host } }));
  test('reject preview token on ' + host, () => run(403, production));
  test('reject cross-origin POST on ' + host, () =>
    run(403, { ...production, source: origin, check: { hostname: host } }));
}
test('production rejects unlisted subdomains', () =>
  run(503, { env: config.vars, origin: 'https://other.sjackson.co.uk' }));
test('production rejects feature branch URL', () => run(503, { env: config.vars }));
test('production without secret stays closed', () => run(503, {
  origin: 'https://sjackson.co.uk', env: { ...config.vars, TURNSTILE_SECRET_KEY: undefined },
}));
