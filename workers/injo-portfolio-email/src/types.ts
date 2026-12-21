export interface RateLimitBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

export interface Env {
  /** Resend API key with Sending Access (Worker Secret — never hardcode). */
  RESEND_API_KEY?: string;
  /** Destination inbox that receives portfolio contact messages (Worker Secret/Var). */
  CONTACT_TO_EMAIL?: string;
  /** Verified sender email address on your Resend domain (Worker Secret/Var). */
  CONTACT_FROM_EMAIL?: string;
  /** Optional display name for the From header. */
  CONTACT_FROM_NAME?: string;
  /** Comma-separated exact allowed origins (e.g. "https://injo.so,https://www.injo.so"). */
  ALLOWED_ORIGINS?: string;
  /** Single allowed origin alternative, if configured as ALLOWED_ORIGIN. */
  ALLOWED_ORIGIN?: string;
  /** Optional Cloudflare Turnstile secret key (enables server-side bot check when set). */
  TURNSTILE_SECRET_KEY?: string;
  /** Optional Cloudflare native Rate Limiting binding. */
  RATE_LIMITER?: RateLimitBinding;
}

export interface ValidatedContactPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  turnstileToken?: string;
  honeypotTriggered: boolean;
}

export type ValidationResult =
  | {
      ok: true;
      data: ValidatedContactPayload;
    }
  | {
      ok: false;
      error: string;
      fieldErrors: Record<string, string>;
    };

export interface JsonResponseBody {
  ok: boolean;
  status?: 'accepted';
  id?: string;
  message?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}
