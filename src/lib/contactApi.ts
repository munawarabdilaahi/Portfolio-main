export interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactSubmissionResult {
  ok: boolean;
  status?: 'accepted';
  id?: string;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
  httpStatus?: number;
}

export const CONTACT_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 100,
  EMAIL_MAX: 254,
  SUBJECT_MIN: 2,
  SUBJECT_MAX: 150,
  MESSAGE_MIN: 10,
  MESSAGE_MAX: 5000,
} as const;

const EMAIL_RE = /^[^\s@<>(),;:"'\\]+@[^\s@<>(),;:"'\\]+\.[^\s@<>(),;:"'\\]{2,}$/;
const REQUEST_TIMEOUT_MS = 15_000;

export function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}

/**
 * Resolves the public Worker endpoint URL from Vite's environment configuration.
 * Accepts either a base Worker URL (e.g. `https://injo-portfolio-email.<sub >.workers.dev`)
 * or a full endpoint URL ending with `/api/contact`.
 */
export function resolveEmailApiEndpoint(rawUrl?: string): string | null {
  const configured = (rawUrl ?? import.meta.env.VITE_EMAIL_API_URL)?.trim();
  if (!configured) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(configured);
  } catch {
    return null;
  }

  const isLocalHttp =
    parsed.protocol === 'http:' &&
    (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');

  if (parsed.protocol !== 'https:' && !isLocalHttp) {
    return null;
  }

  const cleanPath = parsed.pathname.replace(/\/+$/, '');
  parsed.pathname = cleanPath.endsWith('/api/contact')
    ? cleanPath
    : `${cleanPath}/api/contact`.replace(/\/{2,}/g, '/');
  parsed.search = '';
  parsed.hash = '';

  return parsed.toString();
}

export function validateContactFields(values: ContactFormValues): Record<string, string> {
  const errors: Record<string, string> = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = 'Please enter your name.';
  } else if (name.length < CONTACT_LIMITS.NAME_MIN) {
    errors.name = `Name must be at least ${CONTACT_LIMITS.NAME_MIN} characters.`;
  } else if (name.length > CONTACT_LIMITS.NAME_MAX) {
    errors.name = `Name must be ${CONTACT_LIMITS.NAME_MAX} characters or fewer.`;
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (email.length > CONTACT_LIMITS.EMAIL_MAX || !EMAIL_RE.test(email) || email.includes('..')) {
    errors.email = 'Please enter a valid email address.';
  }

  const subject = values.subject.trim();
  if (!subject) {
    errors.subject = 'Please enter a subject.';
  } else if (subject.length < CONTACT_LIMITS.SUBJECT_MIN) {
    errors.subject = `Subject must be at least ${CONTACT_LIMITS.SUBJECT_MIN} characters.`;
  } else if (subject.length > CONTACT_LIMITS.SUBJECT_MAX) {
    errors.subject = `Subject must be ${CONTACT_LIMITS.SUBJECT_MAX} characters or fewer.`;
  }

  const message = values.message.trim();
  if (!message) {
    errors.message = 'Please enter your message.';
  } else if (message.length < CONTACT_LIMITS.MESSAGE_MIN) {
    errors.message = `Message must be at least ${CONTACT_LIMITS.MESSAGE_MIN} characters.`;
  } else if (message.length > CONTACT_LIMITS.MESSAGE_MAX) {
    errors.message = `Message must be ${CONTACT_LIMITS.MESSAGE_MAX} characters or fewer.`;
  }

  return errors;
}

export async function submitContactMessage(params: {
  values: ContactFormValues;
  honeypot?: string;
  turnstileToken?: string;
  idempotencyKey: string;
  endpoint?: string | null;
}): Promise<ContactSubmissionResult> {
  const endpoint = params.endpoint !== undefined ? params.endpoint : resolveEmailApiEndpoint();

  if (!endpoint) {
    return {
      ok: false,
      error: 'The contact form service is not configured yet. Please email me directly using the address on this page.',
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': params.idempotencyKey,
      },
      body: JSON.stringify({
        name: params.values.name.trim(),
        email: params.values.email.trim(),
        subject: params.values.subject.trim(),
        message: params.values.message.trim(),
        website: params.honeypot ?? '',
        ...(params.turnstileToken ? { turnstileToken: params.turnstileToken } : {}),
      }),
      signal: controller.signal,
    });

    let data: ContactSubmissionResult | null = null;
    try {
      data = (await response.json()) as ContactSubmissionResult;
    } catch {
      data = null;
    }

    if (response.ok && data?.ok === true && data.status === 'accepted') {
      return {
        ok: true,
        status: 'accepted',
        id: data.id,
        message: data.message,
        httpStatus: response.status,
      };
    }

    return {
      ok: false,
      httpStatus: response.status,
      error:
        data?.error ||
        (response.status === 429
          ? 'Too many requests. Please wait a few minutes before trying again.'
          : 'Unable to send your message right now. Please try again shortly or email me directly.'),
      fieldErrors: data?.fieldErrors,
    };
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === 'AbortError';
    return {
      ok: false,
      error: isTimeout
        ? 'The request timed out. Please check your connection and try again.'
        : 'Could not reach the email service. Please check your connection or email me directly.',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
