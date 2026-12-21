import type { ValidationResult } from './types.ts';

export const LIMITS = {
  MAX_BODY_BYTES: 16_384, // 16 KB
  NAME_MIN: 2,
  NAME_MAX: 100,
  EMAIL_MAX: 254,
  EMAIL_LOCAL_MAX: 64,
  SUBJECT_MIN: 2,
  SUBJECT_MAX: 150,
  MESSAGE_MIN: 10,
  MESSAGE_MAX: 5_000,
  TURNSTILE_TOKEN_MAX: 2_048,
  IDEMPOTENCY_KEY_MAX: 128,
} as const;

// Rejects CR, LF, NUL, and other ASCII control characters (C0 + DEL).
// eslint-disable-next-line no-control-regex
const HEADER_UNSAFE_CONTROL_RE = /[\u0000-\u001F\u007F]/;

// Rejects NUL and control characters except tab (\t) and newline (\n) in message body.
// eslint-disable-next-line no-control-regex
const BODY_UNSAFE_CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

// Conservative email syntax check that also excludes header delimiters.
const EMAIL_RE = /^[^\s@<>(),;:"'\\]+@[^\s@<>(),;:"'\\]+\.[^\s@<>(),;:"'\\]{2,}$/;
const DOMAIN_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

// Safe Idempotency-Key format (UUIDs and simple opaque tokens).
const IDEMPOTENCY_KEY_RE = /^[A-Za-z0-9_-]{8,128}$/;

export function hasHeaderInjection(value: string): boolean {
  return HEADER_UNSAFE_CONTROL_RE.test(value);
}

export function isValidEmail(email: string): boolean {
  if (!email || email.length > LIMITS.EMAIL_MAX) return false;
  if (hasHeaderInjection(email)) return false;
  if (!EMAIL_RE.test(email)) return false;
  if (email.includes('..')) return false;

  const atIndex = email.indexOf('@');
  if (atIndex === -1 || atIndex !== email.lastIndexOf('@')) return false;

  const local = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);

  if (local.length === 0 || local.length > LIMITS.EMAIL_LOCAL_MAX) return false;
  if (local.startsWith('.') || local.endsWith('.')) return false;

  const labels = domain.split('.');
  if (labels.length < 2) return false;
  for (const label of labels) {
    if (!DOMAIN_LABEL_RE.test(label)) return false;
  }

  return true;
}

export function isValidIdempotencyKey(key: string): boolean {
  return IDEMPOTENCY_KEY_RE.test(key) && key.length <= LIMITS.IDEMPOTENCY_KEY_MAX;
}

export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Validates and normalizes an untrusted JSON contact submission body.
 */
export function validateContactPayload(raw: unknown): ValidationResult {
  if (!isPlainObject(raw)) {
    return {
      ok: false,
      error: 'Invalid request body. Expected a JSON object.',
      fieldErrors: {},
    };
  }

  // Honeypot field: bots often fill hidden fields like `website`.
  const rawWebsite = raw.website;
  const honeypotTriggered = typeof rawWebsite === 'string' && rawWebsite.trim().length > 0;

  const fieldErrors: Record<string, string> = {};

  // Name
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  if (!name) {
    fieldErrors.name = 'Name is required.';
  } else if (hasHeaderInjection(name)) {
    fieldErrors.name = 'Name contains invalid characters.';
  } else if (name.length < LIMITS.NAME_MIN) {
    fieldErrors.name = `Name must be at least ${LIMITS.NAME_MIN} characters.`;
  } else if (name.length > LIMITS.NAME_MAX) {
    fieldErrors.name = `Name must be ${LIMITS.NAME_MAX} characters or fewer.`;
  }

  // Email
  const email = typeof raw.email === 'string' ? raw.email.trim().toLowerCase() : '';
  if (!email) {
    fieldErrors.email = 'Email address is required.';
  } else if (!isValidEmail(email)) {
    fieldErrors.email = 'Please enter a valid email address.';
  }

  // Subject
  const subject = typeof raw.subject === 'string' ? raw.subject.trim() : '';
  if (!subject) {
    fieldErrors.subject = 'Subject is required.';
  } else if (hasHeaderInjection(subject)) {
    fieldErrors.subject = 'Subject contains invalid characters.';
  } else if (subject.length < LIMITS.SUBJECT_MIN) {
    fieldErrors.subject = `Subject must be at least ${LIMITS.SUBJECT_MIN} characters.`;
  } else if (subject.length > LIMITS.SUBJECT_MAX) {
    fieldErrors.subject = `Subject must be ${LIMITS.SUBJECT_MAX} characters or fewer.`;
  }

  // Message
  const message =
    typeof raw.message === 'string'
      ? raw.message.replace(/\r\n?/g, '\n').trim()
      : '';
  if (!message) {
    fieldErrors.message = 'Message is required.';
  } else if (BODY_UNSAFE_CONTROL_RE.test(message)) {
    fieldErrors.message = 'Message contains invalid control characters.';
  } else if (message.length < LIMITS.MESSAGE_MIN) {
    fieldErrors.message = `Message must be at least ${LIMITS.MESSAGE_MIN} characters.`;
  } else if (message.length > LIMITS.MESSAGE_MAX) {
    fieldErrors.message = `Message must be ${LIMITS.MESSAGE_MAX} characters or fewer.`;
  }

  // Optional Turnstile token (required later only if TURNSTILE_SECRET_KEY is configured).
  let turnstileToken: string | undefined;
  if (raw.turnstileToken !== undefined && raw.turnstileToken !== null) {
    if (typeof raw.turnstileToken !== 'string') {
      fieldErrors.turnstileToken = 'Invalid verification token.';
    } else {
      const trimmedToken = raw.turnstileToken.trim();
      if (trimmedToken.length > LIMITS.TURNSTILE_TOKEN_MAX) {
        fieldErrors.turnstileToken = 'Invalid verification token.';
      } else if (trimmedToken.length > 0) {
        turnstileToken = trimmedToken;
      }
    }
  }

  // If honeypot was tripped, short-circuit silently before leaking validation details to bots.
  if (honeypotTriggered) {
    return {
      ok: true,
      data: {
        name: '',
        email: '',
        subject: '',
        message: '',
        honeypotTriggered: true,
      },
    };
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: 'Please review the highlighted fields and try again.',
      fieldErrors,
    };
  }

  return {
    ok: true,
    data: {
      name,
      email,
      subject,
      message,
      turnstileToken,
      honeypotTriggered: false,
    },
  };
}

/**
 * Safely reads a request body up to `maxBytes` bytes.
 * Returns null if the body exceeds the limit (even if Content-Length is missing or spoofed).
 */
export async function readBodyWithLimit(
  request: Request,
  maxBytes: number = LIMITS.MAX_BODY_BYTES,
): Promise<{ ok: true; text: string } | { ok: false; reason: 'too_large' }> {
  const contentLengthHeader = request.headers.get('Content-Length');
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      return { ok: false, reason: 'too_large' };
    }
  }

  if (!request.body) {
    return { ok: true, text: '' };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return { ok: false, reason: 'too_large' };
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { ok: true, text: new TextDecoder('utf-8').decode(merged) };
}
