# SpendScope — Free AI Spend Audit

SpendScope is a free web tool for startup founders and engineering managers to audit their AI tool spend in 60 seconds — surfacing overspending, recommending plan changes or tool switches, and quantifying exact monthly and annual savings. Built as a lead-generation asset for [Credex](https://credex.rocks), which sells discounted AI infrastructure credits.

**Live demo:** https://spendscope.credex.rocks

---

## Screenshots

> _See `/docs/screenshots/` or the [Loom walkthrough](https://loom.com/share/placeholder) for a 30-second demo._

| Landing page | Audit results | Share URL |
|---|---|---|
| ![Landing](docs/screenshots/landing.png) | ![Results](docs/screenshots/results.png) | ![Share](docs/screenshots/share.png) |

---

## Quick start

```bash
# 1. Clone
git clone https://github.com/your-username/spendscope
cd spendscope

# 2. Install
npm install

# 3. Environment variables (copy and fill in)
cp .env.example .env.local

# 4. Run locally
npm run dev
# → http://localhost:3000
```

### Environment variables

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | No* | For AI-generated summaries. Falls back to template if absent. |
| `SUPABASE_URL` | No* | Supabase project URL. Falls back to in-memory store if absent. |
| `SUPABASE_SERVICE_KEY` | No* | Supabase service role key. |
| `RESEND_API_KEY` | No* | For confirmation emails. Silently skipped if absent. |
| `NEXT_PUBLIC_BASE_URL` | Yes | Your deployed URL, e.g. `https://spendscope.credex.rocks` |

*The app runs fully without any of these — it just uses in-memory storage and templated summaries. For production, all four are recommended.

### Deploy to Vercel

```bash
npm install -g vercel
vercel --prod
```

Set env vars in the Vercel dashboard under Settings → Environment Variables.

### Supabase schema

```sql
create table audits (
  id uuid primary key,
  input jsonb not null,
  result jsonb not null,
  ai_summary text,
  created_at timestamptz default now()
);

create table leads (
  id uuid primary key default gen_random_uuid(),
  audit_id uuid references audits(id),
  email text not null,
  company_name text,
  role text,
  created_at timestamptz default now()
);
```

---

## Decisions

1. **Next.js App Router over plain React SPA** — Server components for metadata/OG generation, API routes co-located with the app, and easy Vercel deployment. Trade-off: more complex mental model than CRA. Worth it for the OG image route and server-side audit fetch.

2. **Hardcoded audit rules, not AI** — The brief explicitly flagged this as a test of judgment. LLMs are unreliable for financial arithmetic and would make the reasoning unauditable. A finance person can read `audit-engine.ts` and verify every number traces to a pricing URL. AI is reserved for the narrative summary where its strength (natural language) actually applies.

3. **In-memory fallback over requiring Supabase** — The tool works end-to-end without any database configured. This lets evaluators (and anyone forking the repo) run it instantly. The trade-off is that audits are ephemeral in dev; production should always use Supabase.

4. **Resend over SES** — Resend has a 3,000-email/month free tier and a developer-first API. SES requires domain verification, sandbox exit approval, and IAM setup — days of overhead for a feature that's secondary to the core tool. Resend is operational in minutes.

5. **SVG-based OG images over `@vercel/og`** — `@vercel/og` uses the Edge runtime and requires custom font loading. Pure SVG works on any runtime, has no dependencies, and renders cleanly in Twitter/LinkedIn previews. Trade-off: can't use custom fonts — system fonts only. Acceptable for a launch-ready MVP.
