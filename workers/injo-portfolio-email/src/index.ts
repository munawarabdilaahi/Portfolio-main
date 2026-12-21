import type { Env, JsonResponseBody } from './types.ts';
import {
  buildCorsHeaders,
  buildSecurityHeaders,
  getAllowedOrigins,
  matchAllowedOrigin,
} from './cors.ts';
import { resolveEmailConfig, sendViaResend } from './email.ts';
import { checkRateLimit, defaultRateLimiter, getClientIpKey, type InMemoryRateLimiter } from './rateLimit.ts';
import { verifyTurnstileToken } from './turnstile.ts';
import {
  isValidIdempotencyKey,
  LIMITS,
  readBodyWithLimit,
  validateContactPayload,
} from './validation.ts';

const CONTACT_PATH = '/api/contact';
const HEALTH_PATH = '/health';

export interface HandlerDependencies {
  fetchFn?: typeof fetch;
  rateLimiter?: InMemoryRateLimiter;
}

function jsonResponse(
  status: number,
  body: JsonResponseBody,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...buildSecurityHeaders(),
      ...extraHeaders,
    },
  });
}

export async function handleRequest(
  request: Request,
  env: Env,
  deps: HandlerDependencies = {},
): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method.toUpperCase();

  // Lightweight health check (exposes no secrets or configuration values).
  if (path === HEALTH_PATH && method === 'GET') {
    return jsonResponse(200, { ok: true, message: 'Service healthy.' });
  }

  if (path !== CONTACT_PATH) {
    return jsonResponse(404, { ok: false, error: 'Not found.' });
  }

  // Strictly validate configured origins (no wildcard or insecure fallback).
  const allowedOrigins = getAllowedOrigins(env);
  if (allowedOrigins.size === 0) {
    console.error('email_api_misconfigured: ALLOWED_ORIGINS is empty or invalid');
    return jsonResponse(500, {
      ok: false,
      error: 'Service is temporarily unavailable.',
    });
  }

  const matchedOrigin = matchAllowedOrigin(request, allowedOrigins);

  // CORS preflight
  if (method === 'OPTIONS') {
    if (!matchedOrigin) {
      return jsonResponse(403, { ok: false, error: 'Origin not allowed.' });
    }
    return new Response(null, {
      status: 204,
      headers: {
        ...buildSecurityHeaders(),
        ...buildCorsHeaders(matchedOrigin),
      },
    });
  }

  if (method !== 'POST') {
    return jsonResponse(
      405,
      { ok: false, error: 'Method not allowed.' },
      {
        Allow: 'POST, OPTIONS',
        ...(matchedOrigin ? buildCorsHeaders(matchedOrigin) : {}),
      },
    );
  }

  // Enforce strict origin allowlist on POST submissions.
  if (!matchedOrigin) {
    return jsonResponse(403, { ok: false, error: 'Origin not allowed.' });
  }

  const corsHeaders = buildCorsHeaders(matchedOrigin);

  // Rate limiting before parsing body / calling upstream services.
  const rateLimit = await checkRateLimit(request, env, deps.rateLimiter ?? defaultRateLimiter);
  if (!rateLimit.allowed) {
    return jsonResponse(
      429,
      {
        ok: false,
        error: 'Too many requests. Please wait a few minutes before trying again.',
      },
      {
        ...corsHeaders,
        'Retry-After': String(rateLimit.retryAfterSeconds),
      },
    );
  }

  // Ensure JSON content type.
  const contentType = request.headers.get('Content-Type')?.toLowerCase() ?? '';
  if (!contentType.startsWith('application/json')) {
    return jsonResponse(
      415,
      { ok: false, error: 'Unsupported Media Type. Expected application/json.' },
      corsHeaders,
    );
  }

  // Optional client-supplied idempotency key for safe deduplication.
  const rawIdempotencyKey = request.headers.get('Idempotency-Key')?.trim();
  if (rawIdempotencyKey && !isValidIdempotencyKey(rawIdempotencyKey)) {
    return jsonResponse(
      400,
      { ok: false, error: 'Invalid Idempotency-Key header.' },
      corsHeaders,
    );
  }

  // Verify email configuration before sending (fail closed without exposing details).
  const emailConfig = resolveEmailConfig(env);
  if (!emailConfig) {
    console.error('email_api_misconfigured: missing or invalid email provider configuration');
    return jsonResponse(
      500,
      { ok: false, error: 'Service is temporarily unavailable.' },
      corsHeaders,
    );
  }

  // Enforce request size limit safely (works even without Content-Length).
  const bodyResult = await readBodyWithLimit(request, LIMITS.MAX_BODY_BYTES);
  if (!bodyResult.ok) {
    return jsonResponse(
      413,
      { ok: false, error: 'Request payload is too large.' },
      corsHeaders,
    );
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(bodyResult.text);
  } catch {
    return jsonResponse(
      400,
      { ok: false, error: 'Invalid JSON payload.' },
      corsHeaders,
    );
  }

  const validation = validateContactPayload(parsedBody);
  if (!validation.ok) {
    return jsonResponse(
      400,
      {
        ok: false,
        error: validation.error,
        fieldErrors: validation.fieldErrors,
      },
      corsHeaders,
    );
  }

  // Quietly accept honeypot hits without sending email or leaking detection.
  if (validation.data.honeypotTriggered) {
    return jsonResponse(
      202,
      {
        ok: true,
        status: 'accepted',
        message: 'Your message has been accepted for delivery.',
      },
      corsHeaders,
    );
  }

  // Optional Cloudflare Turnstile verification (enforced when TURNSTILE_SECRET_KEY is configured).
  const turnstileSecret = env.TURNSTILE_SECRET_KEY?.trim();
  if (turnstileSecret) {
    const token = validation.data.turnstileToken;
    if (!token) {
      return jsonResponse(
        400,
        {
          ok: false,
          error: 'Please complete the human verification challenge.',
          fieldErrors: { turnstileToken: 'Verification is required.' },
        },
        corsHeaders,
      );
    }

    const remoteIpKey = getClientIpKey(request);
    const remoteIp = remoteIpKey.startsWith('ip:') && remoteIpKey !== 'ip:unknown'
      ? remoteIpKey.slice(3)
      : undefined;

    const turnstile = await verifyTurnstileToken({
      secretKey: turnstileSecret,
      token,
      remoteIp,
      fetchFn: deps.fetchFn,
    });

    if (!turnstile.ok) {
      console.warn(`turnstile_rejected: ${turnstile.errorCode ?? 'unknown'}`);
      return jsonResponse(
        403,
        {
          ok: false,
          error: 'Human verification failed. Please retry the challenge.',
        },
        corsHeaders,
      );
    }
  }

  const sendResult = await sendViaResend({
    config: emailConfig,
    payload: validation.data,
    idempotencyKey: rawIdempotencyKey || undefined,
    fetchFn: deps.fetchFn,
  });

  if (!sendResult.ok) {
    console.error(`resend_send_failed: ${sendResult.reason}`);
    return jsonResponse(
      sendResult.status,
      {
        ok: false,
        error: 'Unable to send your message right now. Please try again shortly or email directly.',
      },
      corsHeaders,
    );
  }

  return jsonResponse(
    202,
    {
      ok: true,
      status: 'accepted',
      id: sendResult.id,
      message: 'Your message has been accepted by the mail service for delivery.',
    },
    corsHeaders,
  );
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, env);
  },
};
