const maxBytes = 32768;

function result(status) {
  return Response.json({ ok: status === 200 }, {
    status, headers: { 'Cache-Control': 'no-store' },
  });
}

async function readInput(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let size = 0;
  let body = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    body += decoder.decode(value, { stream: true });
  }
  return JSON.parse(body + decoder.decode());
}

function validEmail(email) {
  const parts = email.split('@');
  if (parts.length !== 2 || parts[0].length > 64) return false;
  const labels = parts[1].split('.');
  return /^[a-z0-9_+%-]+(?:[.][a-z0-9_+%-]+)*$/i.test(parts[0])
    && labels.length > 1 && /^[a-z]{2,63}$/i.test(labels.at(-1))
    && labels.every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
}

async function contact(request, env, verify) {
  const url = new URL(request.url);
  if (url.pathname !== '/api/contact') return new Response(null, { status: 404 });
  const host = url.hostname;
  if (url.origin !== 'https://' + host || !env.CONTACT_HOSTS?.split(',').includes(host)
      || !env.TURNSTILE_SECRET_KEY?.trim()
      || typeof env.CONTACT_EMAIL?.send !== 'function'
      || typeof env.CONTACT_LIMIT?.limit !== 'function') return result(503);
  if (request.method === 'GET') return result(200);
  if (request.method !== 'POST') return result(405);
  if (request.headers.get('Origin') !== url.origin) return result(403);
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return result(415);
  const ip = request.headers.get('CF-Connecting-IP');
  if (!ip) return result(403);
  const limit = await env.CONTACT_LIMIT.limit({ key: 'contact:' + ip });
  if (limit.success !== true) return result(429);

  if (Number(request.headers.get('Content-Length')) > maxBytes) return result(413);
  const input = await readInput(request).catch(() => null);
  const { name, email, message, token } = input ?? {};
  if (![name, email, message, token].every(v => typeof v === 'string' && v.trim())
      || name.length > 100 || email.length > 254 || message.length > 5000
      || token.length > 2048 || /[\x00-\x1f\x7f]/.test(name + email)
      || message.includes('\x00') || !validEmail(email)) return result(400);

  const response = await verify('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST', body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return result(503);
  const check = await response.json();
  if (check.success !== true || check.hostname !== host || check.action !== 'contact') return result(403);

  const receipt = await env.CONTACT_EMAIL.send({
    from: 'contact@sjackson.co.uk', to: 'simon@sjackson.co.uk', replyTo: email,
    subject: 'Website contact enquiry',
    text: 'Name: ' + name.trim() + '\nEmail: ' + email + '\n\n' + message.trim(),
  });
  return result(receipt?.messageId ? 200 : 503);
}

export function handle(request, env, verify = fetch) {
  return contact(request, env, verify).catch(() => result(503));
}

export default { fetch(request, env) { return handle(request, env); } };
