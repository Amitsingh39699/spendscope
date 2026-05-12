# Architecture

## System Diagram

```mermaid
graph TD
    User["User (browser)"] -->|"POST /api/audit"| AuditAPI["API Route: /api/audit"]
    AuditAPI --> AuditEngine["Audit Engine\n(audit-engine.ts)\nPure TypeScript rules"]
    AuditAPI --> AISummary["AI Summary\n(ai-summary.ts)\nAnthropic API"]
    AuditEngine --> DB[("Storage\nSupabase / In-memory")]
    AISummary --> DB
    AuditAPI -->|"{ id, result, aiSummary }"| User

    User -->|"GET /audit/:id"| ResultPage["Results Page\n(Client Component)"]
    ResultPage -->|"GET /api/audit-summary/:id"| SummaryAPI["API Route: /api/audit-summary"]
    SummaryAPI --> DB

    User -->|"POST /api/capture-lead"| LeadAPI["API Route: /api/capture-lead"]
    LeadAPI --> DB
    LeadAPI --> Email["Transactional Email\n(Resend)"]

    ShareURL["Share URL\n/audit/:id"] -->|"OG scraper"| OGRoute["API Route: /api/og/:id\nSVG generation"]
    OGRoute --> DB
```

## Data Flow: Input → Audit Result

1. User fills the form (tool, plan, seats, monthly spend × N tools + team size + use case).
2. Form POSTs to `/api/audit`. Rate limiter checks IP. Honeypot field checked.
3. `runAudit(input)` evaluates each tool independently against ~5 rules per tool (plan fit for team size, use case fit, cheaper same-vendor plan, cheaper alternative tool, credits opportunity).
4. `generateAISummary(input, result)` calls the Anthropic API with a structured prompt. If the API is unavailable or the key is missing, a deterministic template is used.
5. Both results are saved to Supabase (or in-memory map) under a UUID.
6. Response includes `{ id, result, aiSummary }`. Client redirects to `/audit/:id`.
7. Results page fetches `/api/audit-summary/:id` (strips PII) and renders the breakdown.

## Stack Choice

| Layer | Choice | Reason |
|---|---|---|
| Framework | Next.js 14 (App Router) | Server components for OG metadata, API routes colocated, Vercel-native |
| Language | TypeScript | Type safety on AuditInput/Result prevents mismatched data shapes |
| Styling | Vanilla CSS + CSS variables | Zero runtime overhead; full design control; no Tailwind purge issues |
| Database | Supabase | Postgres with a JS client, free tier sufficient for MVP; in-memory fallback for dev |
| Email | Resend | 3k/mo free; 5-line API; instant domain verification |
| AI | Anthropic `claude-opus-4-5` | Coherent 100-word summaries; graceful fallback |
| Deploy | Vercel | Zero-config Next.js; edge functions for OG route |
| CI | GitHub Actions | Lint + test + typecheck on every push |

## Scaling to 10k Audits/Day

- **Audit compute** is pure CPU (no I/O) and takes <2ms. Already handles 10k/day on a single serverless function.
- **Database** — add a Supabase Pro plan (or move to PlanetScale for horizontal reads). Add a Redis cache for audit reads (audit data is immutable after creation).
- **Rate limiting** — replace in-memory map with an Upstash Redis rate limiter (persists across function instances on Vercel).
- **Email** — upgrade Resend plan or switch to SES for volume pricing.
- **OG images** — add a CDN cache header (already `Cache-Control: max-age=86400`) and optionally pregenerate on audit creation.
- **AI summaries** — batch or queue with a background worker (e.g., Inngest) to avoid blocking the audit response.
