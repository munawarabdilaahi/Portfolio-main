import type { Env, ValidatedContactPayload } from './types.ts';
import { escapeHtml, hasHeaderInjection, isValidEmail } from './validation.ts';

const RESEND_API_URL = 'https://api.resend.com/emails';
const RESEND_TIMEOUT_MS = 10_000;

export interface ResolvedEmailConfig {
  resendApiKey: string;
  toEmail: string;
  fromAddress: string;
}

export function resolveEmailConfig(env: Env): ResolvedEmailConfig | null {
  const resendApiKey = env.RESEND_API_KEY?.trim();
  const toEmail = env.CONTACT_TO_EMAIL?.trim().toLowerCase();
  const fromEmail = env.CONTACT_FROM_EMAIL?.trim().toLowerCase();
  const rawFromName = env.CONTACT_FROM_NAME?.trim() || 'Portfolio Contact';

  if (!resendApiKey || !toEmail || !fromEmail) {
    return null;
  }

  if (hasHeaderInjection(resendApiKey) || hasHeaderInjection(rawFromName)) {
    return null;
  }

  if (!isValidEmail(toEmail) || !isValidEmail(fromEmail)) {
    return null;
  }

  const safeFromName = rawFromName.replace(/["<>\\]/g, '').trim();
  const fromAddress = safeFromName ? `${safeFromName} <${fromEmail}>` : fromEmail;

  return {
    resendApiKey,
    toEmail,
    fromAddress,
  };
}

export function buildEmailContent(payload: ValidatedContactPayload): {
  subject: string;
  text: string;
  html: string;
} {
  const safeSubject = `[Portfolio] ${payload.subject}`;
  if (hasHeaderInjection(safeSubject) || hasHeaderInjection(payload.email)) {
    throw new Error('Header injection detected.');
  }

  const text = [
    'New message from the portfolio contact form (https://injo.so)',
    '',
    `From: ${payload.name} <${payload.email}>`,
    `Subject: ${payload.subject}`,
    '',
    'Message:',
    payload.message,
  ].join('\n');

  const escapedName = escapeHtml(payload.name);
  const escapedEmail = escapeHtml(payload.email);
  const escapedSubject = escapeHtml(payload.subject);
  const escapedMessage = escapeHtml(payload.message).replaceAll('\n', '<br />');

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#0b0f14;color:#f1f5f9;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#10161d;border:1px solid #1f2937;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:20px 24px;border-bottom:1px solid #1f2937;background-color:#0d131a;">
          <p style="margin:0;font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#34d399;">
            Portfolio Contact Inquiry
          </p>
          <h1 style="margin:8px 0 0;font-size:20px;line-height:1.3;color:#f8fafc;">
            ${escapedSubject}
          </h1>
        </td>
      </tr>
      <tr>
        <td style="padding:24px;">
          <p style="margin:0 0 8px;font-size:14px;color:#cbd5e1;">
            <strong style="color:#f8fafc;">From:</strong> ${escapedName}
          </p>
          <p style="margin:0 0 20px;font-size:14px;color:#cbd5e1;">
            <strong style="color:#f8fafc;">Reply-To:</strong>
            <a href="mailto:${escapedEmail}" style="color:#34d399;text-decoration:none;">${escapedEmail}</a>
          </p>
          <div style="padding:16px;background-color:#0b0f14;border:1px solid #1f2937;border-radius:8px;font-size:14px;line-height:1.6;color:#e2e8f0;">
            ${escapedMessage}
          </div>
          <p style="margin:20px 0 0;font-size:12px;color:#94a3b8;">
            Sent via <a href="https://injo.so/contact" style="color:#34d399;text-decoration:none;">injo.so/contact</a>
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject: safeSubject, text, html };
}

export type SendEmailResult =
  | { ok: true; id: string }
  | { ok: false; status: 502 | 504; reason: string };

/**
 * Sends a contact form email through Resend's official REST API.
 * Never logs or exposes API keys, visitor PII, or raw provider error payloads.
 */
export async function sendViaResend(params: {
  config: ResolvedEmailConfig;
  payload: ValidatedContactPayload;
  idempotencyKey?: string;
  fetchFn?: typeof fetch;
}): Promise<SendEmailResult> {
  const fetchFn = params.fetchFn ?? fetch;
  const emailContent = buildEmailContent(params.payload);

  const headers: Record<string, string> = {
    Authorization: `Bearer ${params.config.resendApiKey}`,
    'Content-Type': 'application/json',
  };

  if (params.idempotencyKey) {
    headers['Idempotency-Key'] = params.idempotencyKey;
  }

  let response: Response;
  try {
    response = await fetchFn(RESEND_API_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        from: params.config.fromAddress,
        to: [params.config.toEmail],
        reply_to: params.payload.email,
        subject: emailContent.subject,
        text: emailContent.text,
        html: emailContent.html,
      }),
      signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
    });
  } catch (error) {
    const isTimeout = error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError');
    return {
      ok: false,
      status: isTimeout ? 504 : 502,
      reason: isTimeout ? 'provider_timeout' : 'provider_network_error',
    };
  }

  if (!response.ok) {
    return {
      ok: false,
      status: 502,
      reason: `provider_http_${response.status}`,
    };
  }

  try {
    const data = (await response.json()) as { id?: unknown };
    if (typeof data.id === 'string' && data.id.trim().length > 0) {
      return { ok: true, id: data.id.trim() };
    }
    return { ok: false, status: 502, reason: 'provider_invalid_response' };
  } catch {
    return { ok: false, status: 502, reason: 'provider_invalid_json' };
  }
}
