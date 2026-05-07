# Architecture

## System Diagram

```mermaid
flowchart TD
  Visitor[Cold visitor] --> Form[Next.js client audit form]
  Form --> LocalStorage[Browser localStorage persistence]
  Form --> AuditAPI[POST /api/audits]
  AuditAPI --> Rules[Deterministic TypeScript audit engine]
  Rules --> Summary[LLM summary service]
  Summary --> Anthropic[Anthropic Messages API]
  Summary --> OpenAI[OpenAI Responses API fallback]
  Summary --> Template[Templated fallback]
  AuditAPI --> Store[Storage adapter]
  Store --> Supabase[Supabase PostgREST in production]
  Store --> Memory[In-memory local fallback]
  Store --> Share[Public /a/:id report]
  Share --> OG[Dynamic Open Graph metadata]
  Form --> LeadAPI[POST /api/leads]
  LeadAPI --> Abuse[IP rate limit + honeypot]
  LeadAPI --> LeadStore[Lead storage]
  LeadAPI --> Resend[Resend transactional email]
```

## Data Flow

A user enters team size, primary use case, and one or more tool line items. The browser persists that form state in `localStorage` so a reload does not wipe work. On submit, `POST /api/audits` normalizes the input, runs `runAudit`, asks the summary service for a short paragraph, stores a public audit snapshot, and returns the result plus a share URL. The stored audit excludes email and company fields because those are only collected later through `POST /api/leads`.

The lead route validates email, checks a honeypot field, rate-limits by IP, looks up the audit, stores lead details, and sends a confirmation email through Resend when credentials are configured. Without credentials, local development still works using in-memory storage and a no-send email response.

## Stack Choice

I chose Next.js with TypeScript because the product needs a polished app, server routes, public report URLs, and dynamic metadata for Open Graph previews. A single Next app keeps the MVP deployable on Vercel without splitting frontend and backend services. I avoided a component template library so the UI remains specific to the audit workflow rather than feeling like a generic dashboard.

TypeScript is used for the audit engine and server boundaries because the core risk is finance logic drifting silently. The tests import the TypeScript audit engine directly through Node 22's type stripping, so the rules can be verified without a browser.

## 10k Audits Per Day

At 10k audits/day I would replace in-memory rate limiting with Upstash Redis or Cloudflare Turnstile plus durable counters, move summary generation to a queue, and store audit snapshots in Postgres with indexed `created_at`, `monthly_savings`, and `verdict` columns. I would also cache pricing data as versioned rows so an audit can always show which price table produced it. Resend should move behind an event queue with retries and dead-letter logging. For high-savings leads, I would enrich only after consent and route them into a CRM with explicit attribution fields for channel, source URL, and referral code.
