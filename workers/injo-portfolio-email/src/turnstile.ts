const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TURNSTILE_TIMEOUT_MS = 8_000;

interface TurnstileVerifyResponse {
  success?: boolean;
  'error-codes'?: string[];
}

export interface TurnstileResult {
  ok: boolean;
  errorCode?: string;
}

/**
 * Verifies a Cloudflare Turnstile token server-side.
 * Fails closed: any network error, timeout, or non-2xx response returns `{ ok: false }`.
 */
export async function verifyTurnstileToken(params: {
  secretKey: string;
  token: string;
  remoteIp?: string;
  fetchFn?: typeof fetch;
}): Promise<TurnstileResult> {
  const fetchFn = params.fetchFn ?? fetch;

  const body = new URLSearchParams();
  body.set('secret', params.secretKey);
  body.set('response', params.token);
  if (params.remoteIp) {
    body.set('remoteip', params.remoteIp);
  }

  try {
    const response = await fetchFn(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
      signal: AbortSignal.timeout(TURNSTILE_TIMEOUT_MS),
    });

    if (!response.ok) {
      return { ok: false, errorCode: `http_${response.status}` };
    }

    const result = (await response.json()) as TurnstileVerifyResponse;
    if (result.success === true) {
      return { ok: true };
    }

    const firstCode = Array.isArray(result['error-codes']) ? result['error-codes'][0] : 'verification_failed';
    return { ok: false, errorCode: firstCode };
  } catch {
    return { ok: false, errorCode: 'verification_unavailable' };
  }
}
