import type { Env } from './types.ts';

/**
 * Normalizes a candidate origin string into its exact canonical origin (`scheme://host[:port]`).
 * Returns null if the value is empty, wildcard, contains path/query/hash, or is not http/https.
 */
export function normalizeOrigin(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '*') {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  if (parsed.pathname !== '/' || parsed.search || parsed.hash || parsed.username || parsed.password) {
    return null;
  }

  return parsed.origin;
}

/**
 * Parses configured allowed origins strictly from environment variables.
 * Never defaults to wildcard `*` or hardcoded insecure fallback origins.
 */
export function getAllowedOrigins(env: Pick<Env, 'ALLOWED_ORIGINS' | 'ALLOWED_ORIGIN'>): Set<string> {
  const allowed = new Set<string>();
  const sources = [env.ALLOWED_ORIGINS, env.ALLOWED_ORIGIN];

  for (const source of sources) {
    if (!source) continue;
    for (const part of source.split(',')) {
      const normalized = normalizeOrigin(part);
      if (normalized) {
        allowed.add(normalized);
      }
    }
  }

  return allowed;
}

/**
 * Checks whether the request Origin header strictly matches an allowed origin.
 * Returns the canonical matched origin, or null if missing/disallowed.
 */
export function matchAllowedOrigin(
  request: Request,
  allowedOrigins: ReadonlySet<string>,
): string | null {
  const rawOrigin = request.headers.get('Origin');
  if (!rawOrigin) {
    return null;
  }

  const normalized = normalizeOrigin(rawOrigin);
  if (!normalized || !allowedOrigins.has(normalized)) {
    return null;
  }

  return normalized;
}

export function buildSecurityHeaders(): Record<string, string> {
  return {
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Cache-Control': 'no-store',
    Vary: 'Origin',
  };
}

export function buildCorsHeaders(allowedOrigin: string): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Idempotency-Key',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}
