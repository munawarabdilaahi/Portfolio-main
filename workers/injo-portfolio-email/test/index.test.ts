import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { handleRequest } from '../src/index.ts';
import { InMemoryRateLimiter } from '../src/rateLimit.ts';
import type { Env } from '../src/types.ts';

const TEST_ENV: Env = {
  RESEND_API_KEY: 're_test_key_never_expose',
  CONTACT_TO_EMAIL: 'owner@example.com',
  CONTACT_FROM_EMAIL: 'contact@injo.so',
  CONTACT_FROM_NAME: 'Portfolio Contact',
  ALLOWED_ORIGINS: 'https://injo.so,https://www.injo.so',
};

const VALID_BODY = {
  name: 'Sarah Jenkins',
  email: 'sarah@example.com',
  subject: 'Full-Stack Project Inquiry',
  message: 'Hello, I would love to collaborate on a new web application project.',
};

function makeContactRequest(
  body: unknown,
  options: {
    origin?: string | null;
    method?: string;
    contentType?: string | null;
    ip?: string;
    idempotencyKey?: string;
    rawBody?: string;
    extraHeaders?: Record<string, string>;
  } = {},
): Request {
  const headers = new Headers();
  if (options.origin !== null) {
    headers.set('Origin', options.origin ?? 'https://injo.so');
  }
  if (options.contentType !== null) {
    headers.set('Content-Type', options.contentType ?? 'application/json');
  }
  if (options.ip) {
    headers.set('CF-Connecting-IP', options.ip);
  }
  if (options.idempotencyKey) {
    headers.set('Idempotency-Key', options.idempotencyKey);
  }
  if (options.extraHeaders) {
    for (const [k, v] of Object.entries(options.extraHeaders)) {
      headers.set(k, v);
    }
  }

  const method = options.method ?? 'POST';
  const requestBody =
    method === 'OPTIONS' || method === 'GET'
      ? undefined
      : options.rawBody ?? JSON.stringify(body);

  return new Request('https://injo-portfolio-email.example.workers.dev/api/contact', {
    method,
    headers,
    body: requestBody,
  });
}

function createMockResendFetch(
  responseFactory: (input: string | URL | Request, init?: RequestInit) => Response | Promise<Response>,
) {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  const fetchFn: typeof fetch = async (input, init) => {
    calls.push({ url: String(input), init });
    return responseFactory(input, init);
  };
  return { fetchFn, calls };
}

describe('injo-portfolio-email Worker', () => {
  it('returns 200 on GET /health without exposing configuration', async () => {
    const req = new Request('https://worker.example/health', { method: 'GET' });
    const res = await handleRequest(req, TEST_ENV);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.ok, true);
    assert.equal(JSON.stringify(json).includes('re_test_key'), false);
    assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
  });

  it('returns 404 on unknown routes', async () => {
    const req = new Request('https://worker.example/unknown', { method: 'POST' });
    const res = await handleRequest(req, TEST_ENV);
    assert.equal(res.status, 404);
  });

  it('returns 405 on unsupported methods for /api/contact', async () => {
    const req = makeContactRequest(undefined, { method: 'GET' });
    const res = await handleRequest(req, TEST_ENV);
    assert.equal(res.status, 405);
    assert.equal(res.headers.get('Allow'), 'POST, OPTIONS');
  });

  it('allows CORS preflight for https://injo.so and https://www.injo.so', async () => {
    for (const origin of ['https://injo.so', 'https://www.injo.so']) {
      const req = makeContactRequest(undefined, { method: 'OPTIONS', origin, contentType: null });
      const res = await handleRequest(req, TEST_ENV);
      assert.equal(res.status, 204);
      assert.equal(res.headers.get('Access-Control-Allow-Origin'), origin);
      assert.equal(res.headers.get('Vary'), 'Origin');
    }
  });

  it('rejects CORS preflight and POST for disallowed or spoofed origins', async () => {
    const badOrigins: Array<string | null> = [
      null,
      'https://evil.example',
      'https://injo.so.evil.example',
      'http://injo.so',
      'https://injo.so/contact',
      '*',
    ];

    for (const origin of badOrigins) {
      const preflight = makeContactRequest(undefined, { method: 'OPTIONS', origin, contentType: null });
      const preflightRes = await handleRequest(preflight, TEST_ENV);
      assert.equal(preflightRes.status, 403, `preflight should reject origin=${String(origin)}`);
      assert.equal(preflightRes.headers.get('Access-Control-Allow-Origin'), null);

      const post = makeContactRequest(VALID_BODY, { origin });
      const postRes = await handleRequest(post, TEST_ENV, { rateLimiter: new InMemoryRateLimiter() });
      assert.equal(postRes.status, 403, `POST should reject origin=${String(origin)}`);
      assert.equal(postRes.headers.get('Access-Control-Allow-Origin'), null);
    }
  });

  it('rejects empty fields with 400 and fieldErrors', async () => {
    const req = makeContactRequest({ name: '  ', email: '', subject: '', message: '' });
    const res = await handleRequest(req, TEST_ENV, { rateLimiter: new InMemoryRateLimiter() });
    assert.equal(res.status, 400);
    const json = await res.json();
    assert.equal(json.ok, false);
    assert.ok(json.fieldErrors.name);
    assert.ok(json.fieldErrors.email);
    assert.ok(json.fieldErrors.subject);
    assert.ok(json.fieldErrors.message);
  });

  it('rejects invalid email formats', async () => {
    const invalidEmails = [
      'not-an-email',
      'user@',
      '@example.com',
      'user@domain',
      'user..name@example.com',
      'user name@example.com',
      'user@example.com\r\nBcc: evil@attacker.com',
      'user<script>@example.com',
      'a@b.c',
    ];

    for (const email of invalidEmails) {
      const req = makeContactRequest({ ...VALID_BODY, email });
      const res = await handleRequest(req, TEST_ENV, { rateLimiter: new InMemoryRateLimiter() });
      assert.equal(res.status, 400, `should reject invalid email: ${JSON.stringify(email)}`);
      const json = await res.json();
      assert.ok(json.fieldErrors.email);
    }
  });

  it('blocks email header injection attempts in name and subject', async () => {
    const injectedName = makeContactRequest({ ...VALID_BODY, name: 'Mallory\r\nBcc: victim@example.com' });
    const res1 = await handleRequest(injectedName, TEST_ENV, { rateLimiter: new InMemoryRateLimiter() });
    assert.equal(res1.status, 400);

    const injectedSubject = makeContactRequest({ ...VALID_BODY, subject: 'Hello\nTo: victim@example.com' });
    const res2 = await handleRequest(injectedSubject, TEST_ENV, { rateLimiter: new InMemoryRateLimiter() });
    assert.equal(res2.status, 400);
  });

  it('rejects oversized message (> 5000 chars) with 400', async () => {
    const req = makeContactRequest({ ...VALID_BODY, message: 'a'.repeat(5001) });
    const res = await handleRequest(req, TEST_ENV, { rateLimiter: new InMemoryRateLimiter() });
    assert.equal(res.status, 400);
    const json = await res.json();
    assert.ok(json.fieldErrors.message);
  });

  it('rejects oversized HTTP body (> 16 KB) with 413', async () => {
    const huge = JSON.stringify({ ...VALID_BODY, message: 'x'.repeat(20_000) });
    const req = makeContactRequest(undefined, { rawBody: huge });
    const res = await handleRequest(req, TEST_ENV, { rateLimiter: new InMemoryRateLimiter() });
    assert.equal(res.status, 413);
  });

  it('rejects non-JSON Content-Type with 415 and malformed JSON with 400', async () => {
    const req415 = makeContactRequest(VALID_BODY, { contentType: 'text/plain' });
    const res415 = await handleRequest(req415, TEST_ENV, { rateLimiter: new InMemoryRateLimiter() });
    assert.equal(res415.status, 415);

    const req400 = makeContactRequest(undefined, { rawBody: '{not-valid-json' });
    const res400 = await handleRequest(req400, TEST_ENV, { rateLimiter: new InMemoryRateLimiter() });
    assert.equal(res400.status, 400);

    const reqArr = makeContactRequest(undefined, { rawBody: '["not","an","object"]' });
    const resArr = await handleRequest(reqArr, TEST_ENV, { rateLimiter: new InMemoryRateLimiter() });
    assert.equal(resArr.status, 400);
  });

  it('fails closed with 500 without leaking secret names when env config is missing', async () => {
    const incompleteEnv: Env = { ALLOWED_ORIGINS: 'https://injo.so' };
    const req = makeContactRequest(VALID_BODY);
    const res = await handleRequest(req, incompleteEnv, { rateLimiter: new InMemoryRateLimiter() });
    assert.equal(res.status, 500);
    const text = await res.text();
    assert.equal(text.includes('RESEND_API_KEY'), false);
    assert.equal(text.includes('CONTACT_TO_EMAIL'), false);
  });

  it('rejects invalid Idempotency-Key and forwards valid key to Resend', async () => {
    const badReq = makeContactRequest(VALID_BODY, { idempotencyKey: 'bad key\r\n' });
    const badRes = await handleRequest(badReq, TEST_ENV, { rateLimiter: new InMemoryRateLimiter() });
    assert.equal(badRes.status, 400);

    const mock = createMockResendFetch(
      () => new Response(JSON.stringify({ id: 'msg_123' }), { status: 200 }),
    );
    const key = '550e8400-e29b-41d4-a716-446655440000';
    const goodReq = makeContactRequest(VALID_BODY, { idempotencyKey: key });
    const goodRes = await handleRequest(goodReq, TEST_ENV, {
      fetchFn: mock.fetchFn,
      rateLimiter: new InMemoryRateLimiter(),
    });
    assert.equal(goodRes.status, 202);
    const sentHeaders = mock.calls[0].init?.headers as Record<string, string>;
    assert.equal(sentHeaders['Idempotency-Key'], key);
  });

  it('handles Resend API failure safely without exposing internals or API key', async () => {
    const mock = createMockResendFetch(
      () =>
        new Response(
          JSON.stringify({ name: 'validation_error', message: 'Internal secret detail re_test_key_never_expose' }),
          { status: 422 },
        ),
    );
    const req = makeContactRequest(VALID_BODY);
    const res = await handleRequest(req, TEST_ENV, {
      fetchFn: mock.fetchFn,
      rateLimiter: new InMemoryRateLimiter(),
    });
    assert.equal(res.status, 502);
    const text = await res.text();
    assert.equal(text.includes('re_test_key_never_expose'), false);
    assert.equal(text.includes('validation_error'), false);
  });

  it('returns 504 on Resend API timeout', async () => {
    const mock = createMockResendFetch(() => {
      const err = new Error('The operation timed out.');
      err.name = 'TimeoutError';
      throw err;
    });
    const req = makeContactRequest(VALID_BODY);
    const res = await handleRequest(req, TEST_ENV, {
      fetchFn: mock.fetchFn,
      rateLimiter: new InMemoryRateLimiter(),
    });
    assert.equal(res.status, 504);
  });

  it('returns 502 if Resend returns 200 without a message id', async () => {
    const mock = createMockResendFetch(() => new Response(JSON.stringify({}), { status: 200 }));
    const req = makeContactRequest(VALID_BODY);
    const res = await handleRequest(req, TEST_ENV, {
      fetchFn: mock.fetchFn,
      rateLimiter: new InMemoryRateLimiter(),
    });
    assert.equal(res.status, 502);
  });

  it('silently drops honeypot submissions without calling Resend', async () => {
    const mock = createMockResendFetch(
      () => new Response(JSON.stringify({ id: 'should_not_send' }), { status: 200 }),
    );
    const req = makeContactRequest({ ...VALID_BODY, website: 'https://spam.example' });
    const res = await handleRequest(req, TEST_ENV, {
      fetchFn: mock.fetchFn,
      rateLimiter: new InMemoryRateLimiter(),
    });
    assert.equal(res.status, 202);
    const json = await res.json();
    assert.equal(json.ok, true);
    assert.equal(json.id, undefined);
    assert.equal(mock.calls.length, 0);
  });

  it('enforces Cloudflare Turnstile when TURNSTILE_SECRET_KEY is configured', async () => {
    const turnstileEnv: Env = { ...TEST_ENV, TURNSTILE_SECRET_KEY: 'secret_turnstile_test' };

    // Missing token -> 400
    const missingReq = makeContactRequest(VALID_BODY);
    const missingRes = await handleRequest(missingReq, turnstileEnv, {
      rateLimiter: new InMemoryRateLimiter(),
    });
    assert.equal(missingRes.status, 400);

    // Failed verification -> 403
    const failMock = createMockResendFetch(
      () => new Response(JSON.stringify({ success: false, 'error-codes': ['invalid-input-response'] }), { status: 200 }),
    );
    const failReq = makeContactRequest({ ...VALID_BODY, turnstileToken: 'bad-token' });
    const failRes = await handleRequest(failReq, turnstileEnv, {
      fetchFn: failMock.fetchFn,
      rateLimiter: new InMemoryRateLimiter(),
    });
    assert.equal(failRes.status, 403);
    assert.equal(failMock.calls.length, 1); // Only Turnstile called, never Resend

    // Valid token -> calls Turnstile then Resend -> 202
    const okMock = createMockResendFetch((input) => {
      if (String(input).includes('turnstile')) {
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }
      return new Response(JSON.stringify({ id: 'msg_turnstile_ok' }), { status: 200 });
    });
    const okReq = makeContactRequest({ ...VALID_BODY, turnstileToken: 'valid-token' });
    const okRes = await handleRequest(okReq, turnstileEnv, {
      fetchFn: okMock.fetchFn,
      rateLimiter: new InMemoryRateLimiter(),
    });
    assert.equal(okRes.status, 202);
    assert.equal(okMock.calls.length, 2);
  });

  it('enforces rate limiting per IP with 429 and Retry-After', async () => {
    const limiter = new InMemoryRateLimiter(2, 60_000);
    const mock = createMockResendFetch(
      () => new Response(JSON.stringify({ id: 'msg_ok' }), { status: 200 }),
    );

    const r1 = await handleRequest(makeContactRequest(VALID_BODY, { ip: '203.0.113.10' }), TEST_ENV, {
      fetchFn: mock.fetchFn,
      rateLimiter: limiter,
    });
    const r2 = await handleRequest(makeContactRequest(VALID_BODY, { ip: '203.0.113.10' }), TEST_ENV, {
      fetchFn: mock.fetchFn,
      rateLimiter: limiter,
    });
    const r3 = await handleRequest(makeContactRequest(VALID_BODY, { ip: '203.0.113.10' }), TEST_ENV, {
      fetchFn: mock.fetchFn,
      rateLimiter: limiter,
    });

    assert.equal(r1.status, 202);
    assert.equal(r2.status, 202);
    assert.equal(r3.status, 429);
    assert.ok(Number(r3.headers.get('Retry-After')) > 0);
    assert.equal(mock.calls.length, 2);

    // Different IP should still be allowed.
    const otherIp = await handleRequest(makeContactRequest(VALID_BODY, { ip: '203.0.113.20' }), TEST_ENV, {
      fetchFn: mock.fetchFn,
      rateLimiter: limiter,
    });
    assert.equal(otherIp.status, 202);
  });

  it('escapes HTML in email body and sends correct Resend payload', async () => {
    const mock = createMockResendFetch(
      () => new Response(JSON.stringify({ id: 'msg_clean_123' }), { status: 200 }),
    );
    const payload = {
      name: '<script>alert("xss")</script>',
      email: 'visitor@example.com',
      subject: 'Hello <b>World</b>',
      message: 'Line 1 <img src=x onerror=alert(1)>\nLine 2 & more.',
    };

    const req = makeContactRequest(payload);
    const res = await handleRequest(req, TEST_ENV, {
      fetchFn: mock.fetchFn,
      rateLimiter: new InMemoryRateLimiter(),
    });

    assert.equal(res.status, 202);
    const json = await res.json();
    assert.equal(json.ok, true);
    assert.equal(json.status, 'accepted');
    assert.equal(json.id, 'msg_clean_123');

    assert.equal(mock.calls.length, 1);
    assert.equal(mock.calls[0].url, 'https://api.resend.com/emails');
    const headers = mock.calls[0].init?.headers as Record<string, string>;
    assert.equal(headers.Authorization, 'Bearer re_test_key_never_expose');

    const sent = JSON.parse(String(mock.calls[0].init?.body));
    assert.equal(sent.from, 'Portfolio Contact <contact@injo.so>');
    assert.deepEqual(sent.to, ['owner@example.com']);
    assert.equal(sent.reply_to, 'visitor@example.com');
    assert.equal(sent.subject, '[Portfolio] Hello <b>World</b>');
    assert.equal(sent.html.includes('<script>'), false);
    assert.equal(sent.html.includes('&lt;script&gt;'), true);
    assert.equal(sent.html.includes('<img'), false);
    assert.equal(sent.html.includes('&lt;img'), true);
    assert.equal(sent.html.includes('Line 1 &lt;img src=x onerror=alert(1)&gt;<br />Line 2 &amp; more.'), true);
  });
});
