# Portfolio Email Integration Guide

This guide documents the serverless contact form email pipeline for **https://injo.so**, keeping the existing Vercel-hosted Vite + React frontend intact without introducing a traditional backend framework.

---

## 1. System Architecture

```text
Portfolio Frontend (Vercel — https://injo.so)
  │
  │  POST /api/contact  (JSON + Idempotency-Key)
  │  OPTIONS /api/contact (CORS preflight)
  ▼
Cloudflare Worker (`injo-portfolio-email`)
  ├── Strict Origin validation (`https://injo.so`, `https://www.injo.so`)
  ├── Rate limiting (per-IP binding + in-memory isolate fallback)
  ├── Body size limit (16 KB) & Content-Type enforcement
  ├── Input validation, email syntax check, & header-injection prevention
  ├── Honeypot (`website`) + optional Cloudflare Turnstile verification
  ├── HTML escaping for email template rendering
  │
  │  POST https://api.resend.com/emails  (Bearer RESEND_API_KEY)
  ▼
Resend API
  └── Sends email from verified sender (`CONTACT_FROM_EMAIL`)
      to owner inbox (`CONTACT_TO_EMAIL`)
      with `reply_to` set to the visitor's email address
```

### Key Design Decisions

- **Vercel hosting is preserved.** Only the public Worker endpoint URL (`VITE_EMAIL_API_URL`) is exposed to the frontend bundle.
- **No secrets in frontend or Git.** `RESEND_API_KEY` lives exclusively in Cloudflare Worker Secrets.
- **Zero runtime dependencies in the Worker.** Uses standard Web `fetch` against Resend's official REST API.
- **Acceptance vs. delivery honesty.** When Resend returns HTTP `2xx` with a message `id`, the Worker responds with `202 Accepted` and the UI displays **"Message Accepted"** rather than claiming guaranteed inbox delivery.

---

## 2. Resend Domain Verification

### Public DNS Inspection Findings (2026-12-19)

DNS lookups for `injo.so` revealed:

- **Authoritative DNS provider:** Cloudflare (`sid.ns.cloudflare.com`, `val.ns.cloudflare.com`)
- **Existing Resend records already present:**
  - `send.injo.so` `CNAME` → `send.forge.rmta.net` (Resend Forge return-path/SPF delegation; resolves to MX `10 feedback.forge.rmta.net` and SPF TXT `v=spf1 include:_spf.forge.rmta.net ~all`)
  - `resend._domainkey.injo.so` `TXT` → existing DKIM public key for **`injo.so`**
- **Not found:**
  - `resend._domainkey.send.injo.so` `TXT` (not present)
  - `_dmarc.injo.so` `TXT` (not present)
  - `www.injo.so` `A` / `CNAME` (not present)
  - `api.injo.so` `A` / `CNAME` (not present)

> **Important:** Because the DKIM record is on `resend._domainkey.injo.so` and `send.injo.so` is a Resend Forge return-path CNAME, your Resend sending domain appears to be **`injo.so`** (not a standalone `send.injo.so` domain). Verify the exact domain status in the **Resend Dashboard → Domains** before configuring `CONTACT_FROM_EMAIL` (for example, `contact@injo.so` if `injo.so` is verified).

### Recommended Resend API Key Setup

1. Go to **Resend Dashboard → API Keys → Create API Key**.
2. Set:
   - **Name:** `portfolio-contact-form`
   - **Permission:** `Sending access`
   - **Domain:** `injo.so` (confirm verified status in your dashboard)
3. Copy the key once and store it directly in Cloudflare Worker Secrets (never paste it into chat, source code, or Vercel env vars).

---

## 3. Required DNS Records

> Never invent DNS record values, and never delete or modify existing MX, SPF, DKIM, or verification records (`google-site-verification=...` on `injo.so`) without confirming their purpose first.

| Record | Host | Purpose | Status in Public DNS |
| --- | --- | --- | --- |
| `CNAME` | `send.injo.so` → `send.forge.rmta.net` | Resend Forge return-path & SPF delegation | Already present (leave intact; set to **DNS only / grey cloud** in Cloudflare) |
| `TXT` | `resend._domainkey.injo.so` | Resend DKIM signature key for `injo.so` | Already present (leave intact) |
| `TXT` | `_dmarc.injo.so` | Recommended DMARC policy for inbox deliverability | **Missing** — copy exact recommended record from Resend dashboard and add only after approval |

If Resend shows `injo.so` as **Pending** or **Failed**, copy the exact DNS records displayed in **Resend Dashboard → Domains → `injo.so`** and add them in **Cloudflare DNS → Records** (with Proxy status set to **DNS only** for email records).

---

## 4. Cloudflare Worker Setup

The Worker lives in `workers/injo-portfolio-email/`:

```text
workers/injo-portfolio-email/
├── package.json
├── tsconfig.json
├── wrangler.toml
├── .dev.vars.example
├── src/
│   ├── cors.ts         # Exact origin allowlist & security headers
│   ├── email.ts        # Resend REST API client & HTML-escaped email template
│   ├── index.ts        # HTTP router (GET /health, OPTIONS/POST /api/contact)
│   ├── rateLimit.ts    # Optional native RateLimit binding + per-isolate fallback
│   ├── turnstile.ts    # Server-side Cloudflare Turnstile verification
│   ├── types.ts        # Env and payload TypeScript definitions
│   └── validation.ts   # Input validation, byte limit reader, header-injection guards
└── test/
    └── index.test.ts   # Automated Node.js test suite
```

Install Worker development dependencies:

```bash
cd workers/injo-portfolio-email
npm install
```

Authenticate Wrangler with your Cloudflare account (only when you are ready to deploy):

```bash
npx wrangler login
```

---

## 5. Secret Configuration

Configure production secrets via Wrangler CLI (interactive prompt — never pass secrets in shell history or commit them):

```bash
cd workers/injo-portfolio-email

# Required
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put CONTACT_TO_EMAIL
npx wrangler secret put CONTACT_FROM_EMAIL

# Optional (recommended for production bot protection)
npx wrangler secret put TURNSTILE_SECRET_KEY
```

### Worker Variables Summary

| Variable | Type | Purpose |
| --- | --- | --- |
| `RESEND_API_KEY` | Secret | Resend API key with Sending Access |
| `CONTACT_TO_EMAIL` | Secret (or Var) | Verified inbox receiving contact form submissions |
| `CONTACT_FROM_EMAIL` | Secret (or Var) | Sender address on your verified Resend domain (e.g. `contact@injo.so`) |
| `CONTACT_FROM_NAME` | Var (`wrangler.toml`) | Optional display name in the `From` header (`Portfolio Contact`) |
| `ALLOWED_ORIGINS` | Var (`wrangler.toml`) | Comma-separated exact allowed origins (`https://injo.so,https://www.injo.so`) |
| `TURNSTILE_SECRET_KEY` | Secret (optional) | Enables server-side Turnstile verification when present |

---

## 6. Vercel Environment Configuration

In **Vercel Dashboard → Project Settings → Environment Variables**, add:

| Name | Value | Environment | Secret? |
| --- | --- | --- | --- |
| `VITE_EMAIL_API_URL` | `https://injo-portfolio-email.<your-subdomain>.workers.dev` (or `https://api.injo.so` if custom domain is later approved) | Production (and Preview if desired) | No (public URL) |
| `VITE_TURNSTILE_SITE_KEY` | Your public Turnstile **Site Key** (only if Turnstile is enabled on the Worker) | Production | No (public key) |

> **Never** add `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, or private credentials to Vercel frontend environment variables. Any variable prefixed with `VITE_` is bundled into public browser JavaScript.

After updating Vercel environment variables, trigger a frontend redeploy so Vite rebuilds with the new values.

---

## 7. Local Development

### Terminal 1 — Start the Worker locally

```bash
cd workers/injo-portfolio-email
cp .dev.vars.example .dev.vars
# Edit .dev.vars with local test values and ALLOWED_ORIGINS=http://localhost:8080,http://127.0.0.1:8080
npm run dev
```

Wrangler typically listens on `http://127.0.0.1:8787`.

### Terminal 2 — Start the Vite frontend

```bash
cp .env.example .env.local
# Set VITE_EMAIL_API_URL=http://127.0.0.1:8787
npm run dev
```

The portfolio runs on `http://localhost:8080/contact`.

> `.env`, `.env.local`, and `.dev.vars` are excluded in `.gitignore`.

---

## 8. Deployment Instructions

> **Do not deploy until approved and all secrets/domain checks are confirmed.**

1. **Confirm Resend domain** (`injo.so`) shows **Verified** in the Resend dashboard.
2. **Deploy the Worker** (from `workers/injo-portfolio-email/`):
   ```bash
   npx wrangler deploy
   ```
   Note the deployed `https://injo-portfolio-email.<subdomain>.workers.dev` URL.
3. **Configure Worker secrets** using `npx wrangler secret put` (see Section 5).
4. **Optional custom domain (`api.injo.so`):** After verifying DNS and getting approval, uncomment the `routes` block in `wrangler.toml` and redeploy. Do not modify root `injo.so` DNS records.
5. **Configure Vercel environment variables** (`VITE_EMAIL_API_URL`, and optional `VITE_TURNSTILE_SITE_KEY`).
6. **Redeploy Vercel frontend** so the production bundle picks up `VITE_EMAIL_API_URL`.

---

## 9. Testing Procedures

### Automated Checks

```bash
# Frontend (from repo root)
npx tsc --noEmit
npm run lint
npm run build

# Worker (from workers/injo-portfolio-email)
npm run typecheck
npm test
```

### Live Smoke Test (after deployment & secret setup)

1. Health check:
   ```bash
   curl -i https://<your-worker-url>/health
   ```
2. Verify disallowed origin is rejected (`403`):
   ```bash
   curl -i -X OPTIONS https://<your-worker-url>/api/contact -H "Origin: https://evil.example"
   ```
3. Verify allowed origin preflight succeeds (`204`):
   ```bash
   curl -i -X OPTIONS https://<your-worker-url>/api/contact -H "Origin: https://injo.so"
   ```
4. Submit one real message from `https://injo.so/contact`, confirm:
   - UI shows **Message Accepted** with a Resend reference ID.
   - Email arrives in `CONTACT_TO_EMAIL` inbox.
   - Clicking **Reply** in your email client replies to the visitor's email address.
   - Check **Resend Dashboard → Emails** for delivery status (`Delivered`).

---

## 10. Troubleshooting

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| `403 Origin not allowed` | Browser origin not in `ALLOWED_ORIGINS` | Confirm exact scheme + host in `wrangler.toml` (`https://injo.so`) or `.dev.vars` (`http://localhost:8080`). No trailing slash. |
| `500 Service is temporarily unavailable` | Missing/invalid `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, or `ALLOWED_ORIGINS` | Check Worker logs (`npx wrangler tail`) and verify required secrets are set and emails are valid. |
| `502 Unable to send your message right now` | Resend rejected the request (e.g., unverified domain, revoked key, wrong `CONTACT_FROM_EMAIL`) | Check `npx wrangler tail` for `resend_send_failed: provider_http_...` and confirm `injo.so` is verified in Resend. |
| `429 Too many requests` | IP hit the rate limit (5 requests / 10 min) | Wait for the `Retry-After` window before retrying. |
| Form button disabled with setup notice | `VITE_EMAIL_API_URL` missing or not `https://` at build time | Set `VITE_EMAIL_API_URL` in Vercel (or `.env.local`) and rebuild/redeploy. |
| Turnstile fails or loops | Site key / secret key mismatch, or hostname not allowed in Turnstile settings | Ensure `injo.so` (and `localhost` for dev) is listed in Turnstile widget hostnames and keys match. |

---

## 11. API Security Considerations

- **Strict CORS allowlist:** Rejects missing, wildcard, subdomain-spoofed, path-bearing, or non-HTTPS origins on `OPTIONS` and `POST`.
- **Fail-closed configuration:** Missing/invalid secrets or Turnstile verification errors never fall back to open/allow behavior.
- **Header injection prevention:** Rejects CR, LF, NUL, and control characters in `name`, `email`, `subject`, and headers (`Idempotency-Key`, `From`).
- **HTML escaping:** All visitor-supplied content is escaped before insertion into the HTML email template to prevent markup/XSS injection in email clients.
- **Request size limits:** Enforced both via `Content-Length` and streaming byte counting (`16 KB` cap), blocking oversized chunked payloads.
- **Bot & abuse defenses:** Hidden honeypot field, optional Cloudflare Turnstile verification, per-IP rate limiting (with optional Cloudflare native `RATE_LIMITER` binding), and Resend `Idempotency-Key` deduplication.
- **No PII or secret logging:** Error logs record only sanitized status/reason codes — never API keys, visitor messages, or raw upstream error bodies.
