import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { setImmediate as tick } from 'node:timers/promises';

const page = readFileSync(new URL('../src/pages/contact.astro', import.meta.url), 'utf8');
const script = page.match(/<script is:inline>([\s\S]*?)<\/script>/)[1];

async function setup(ready) {
  let submit, token, sends = 0;
  const button = { disabled: true };
  const note = {};
  const form = {
    action: '/api/contact', querySelector: () => button,
    addEventListener: (_, handler) => { submit = handler; }, reset() {},
  };
  const window = { turnstile: { reset() { token = ''; } } };
  runInNewContext(script, {
    window, document: { querySelector: () => form, getElementById: () => note },
    location: { hostname: 'sjackson.co.uk' }, setTimeout: fn => fn(),
    FormData: class { get(key) { return key === 'cf-turnstile-response' ? token : 'sample'; } },
    fetch: async (_, options) => {
      if (options) sends++;
      return Response.json({ ok: ready });
    },
  });
  await tick();
  return {
    button, note, sends: () => sends,
    verify() { token = 'test'; window.contactVerified(); },
    expire() { token = ''; window.contactExpired(); },
    submit: () => submit({ preventDefault() {} }),
  };
}

test('Send requires readiness and Turnstile, prevents duplicates and resets', async () => {
  const form = await setup(true);
  assert.equal(form.note.hidden, true);
  assert.equal(form.button.disabled, true);
  form.verify();
  assert.equal(form.button.disabled, false);
  form.expire();
  assert.equal(form.button.disabled, true);
  form.verify();
  const first = form.submit();
  assert.equal(form.button.disabled, true);
  await Promise.all([first, form.submit()]);
  assert.equal(form.sends(), 1);
  assert.match(form.note.textContent, /accepted/);
  assert.equal(form.note.hidden, false);
  assert.equal(form.button.disabled, true);
  form.verify();
  assert.equal(form.button.disabled, false);
});

test('unconfigured form cannot send even after a challenge', async () => {
  const form = await setup(false);
  form.verify();
  await form.submit();
  assert.equal(form.button.disabled, true);
  assert.equal(form.sends(), 0);
});
