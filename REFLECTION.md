# Reflection

## 1. The hardest bug this week

The hardest bug was a silent plan-ID mismatch in the audit engine that caused the Claude Max 20x → Max 5x test to fail with `monthlySavings === 0` instead of the expected `100`.

My first hypothesis was that the `auditClaude` function wasn't being called — I added a `console.log` at the top of the function and confirmed it was running. Second hypothesis: the plan ID string wasn't matching. I logged `entry.planId` and saw `"max_20"`, then checked `pricing.ts` and found the plan was defined as `id: "max_20"` — correct. But then I checked `audit-engine.ts` and the condition was `if (planId === "max20" && seats === 1)` — missing the underscore. A single character, invisible in casual reading, caused the recommendation block to be skipped entirely and fall through to the `optimal` default.

What worked: adding targeted `console.log` statements at the function entry and at each conditional branch, rather than trying to read the logic cold. The lesson: for decision-tree code, instrument the branches, not just the output.

## 2. A decision I reversed mid-week

I initially planned to use `@vercel/og` for dynamic Open Graph images. On Day 3 I started implementing it and immediately hit friction: the Edge runtime doesn't support all Node APIs, the custom font loading requires hosting the font file in `/public` and importing it with `ArrayBuffer`, and the local dev experience requires a separate `@vercel/og` dev server. Forty minutes in I had a working prototype, but it was adding complexity that didn't justify itself for what is ultimately a static layout.

I reversed to SVG generated inline in a standard API route. The SVG renders correctly in Twitter, LinkedIn, and Slack preview scrapers (I tested with metatags.io and a direct Slack paste). The trade-off is that I can't use custom fonts in the OG image — it falls back to `system-ui`. For a tool that competes on data accuracy rather than brand polish, this is an acceptable trade. If this were a consumer product where the brand was the hook, I'd invest in proper OG image infrastructure.

## 3. What I'd build in Week 2

The single highest-value addition is a **benchmark mode**: "your team of 8 spends $X/person/month on AI tools — the median for engineering-heavy startups your size is $Y." Right now the audit tells people whether they're on the wrong plan. Benchmarking tells them whether their overall AI investment level is healthy relative to peers. This is harder to build (requires a dataset of aggregated spend) but it's the kind of insight that gets the tool shared and talked about — "we're 3× the average" is a memorable, shareable finding.

Second priority: the **embeddable widget**. A `<script>` tag that a Hacker News commenter or blogger can drop into their site and surface a mini-audit form would create a viral distribution loop that doesn't depend on anyone remembering to come back to spendscope.credex.rocks.

Third: **a proper email sequence**. Right now the transactional email is one-time. A 3-email sequence over 2 weeks — Day 0 (report), Day 7 (pricing update: Cursor raised prices), Day 14 (did you implement the changes? here's a recalculator) — would meaningfully improve the conversion from "audit completed" to "Credex consultation booked."

## 4. How I used AI tools

I used Claude (via claude.ai) throughout the week for several categories of work:

- **Boilerplate generation**: generating the initial `package.json`, `tsconfig.json`, and GitHub Actions YAML. These are mechanical, low-judgment tasks where AI is strictly faster and equally correct.
- **Type definition drafts**: I described the data shapes in plain English and asked Claude to propose TypeScript interfaces, then reviewed and adjusted. Saved 10–15 minutes per iteration.
- **Prompt iteration for the AI summary**: I ran my prompt against several test inputs and had Claude critique the output — meta, but effective. The final prompt's instruction "Do NOT use generic phrases like 'in today's competitive landscape'" came directly from Claude identifying a cliché in its own early drafts.

What I didn't trust AI with:
- **Audit logic and pricing numbers**: every rule in `audit-engine.ts` was written and verified by me against actual pricing pages. An AI confidently generating "$25/seat for Cursor Business" would have been wrong and would have broken the core product promise.
- **User interview notes**: obviously, I conducted those myself.

One specific case where AI was wrong: I asked Claude to suggest a rate-limiting approach for the API route. It suggested using the `x-real-ip` header. I caught this because on Vercel, the correct header is `x-forwarded-for` — `x-real-ip` isn't set by Vercel's proxy. If I'd shipped the AI's suggestion, the rate limiter would have received `undefined` for every request and bucketed all traffic under the same key, making it useless. I verified this in the Vercel docs before using my own implementation.

## 5. Self-ratings

**Discipline: 7/10** — Committed across all 7 days with entries on each, but Day 4 and Day 5 ran long; I would have benefited from clearer daily scoping to avoid the end-of-week compression on documentation.

**Code quality: 7/10** — The audit engine is clean, well-tested, and readable. The front-end components are functional but could be better componentized — `AuditPage` in particular is too long and should be split into smaller components with clearer separation of concerns.

**Design sense: 7/10** — The dark minimal aesthetic is intentional and cohesive. The typography pairing (Syne display + DM Mono for numbers) is distinctive without being noisy. I'm less satisfied with the mobile layout of the tool-entry form — it works but feels cramped below 400px.

**Problem-solving: 8/10** — The decision to use hardcoded rules for the audit (rather than AI) and reserve AI for narrative summaries was the right call and I made it early. The in-memory storage fallback was a similar "make it work without infrastructure" decision that paid off.

**Entrepreneurial thinking: 7/10** — The user interviews were genuinely useful and changed the product (the "not sure? enter your total" UX change). The GTM plan is specific rather than generic. I'm less confident in the conversion-rate assumptions in ECONOMICS.md — those numbers are educated guesses, not validated by real data.
