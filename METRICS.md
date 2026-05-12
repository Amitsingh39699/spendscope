# Metrics

## North Star Metric

**Credex consultations booked per week** (from SpendScope-sourced leads)

**Why:** This is the only metric that directly maps to Credex's business outcome. DAU, audit completions, and email captures are all inputs — they only matter if they eventually produce a consultation booking that can close into a credit purchase. A tool with 1,000 completions/week and 0 consultations is not working. A tool with 50 completions/week and 5 consultations is.

## 3 Input Metrics

**1. Audit completion rate** (completions ÷ unique visitors)
- Target: ≥25%
- Why it matters: if the form is too intimidating or long, visitors drop before getting value. This metric tells us whether the input experience is working.
- How to instrument: track `page_view` on `/` and `audit_completed` event on successful API response.

**2. High-savings rate** (audits with >$500/mo savings ÷ all completed audits)
- Target: ≥15%
- Why it matters: consultations are triggered by the high-savings flag. If only 2% of audits hit the threshold, the Credex CTA almost never appears regardless of funnel health downstream.
- How to instrument: `audit_completed` event includes `totalMonthlySavings` — filter above threshold.

**3. Email capture rate** (email submits ÷ audit completions)
- Target: ≥20%
- Why it matters: email capture is the moment of intent signal. Users who submit email have self-identified as interested in follow-up. This feeds the Credex outreach sequence.
- How to instrument: `lead_captured` event on `/api/capture-lead` success response.

## What to instrument first

In order of value:
1. `page_view` with referrer (where is traffic coming from — HN, Reddit, Twitter?)
2. `audit_completed` with `{ totalMonthlySavings, toolCount, useCase, overallVerdict }`
3. `lead_captured` with `{ auditId, savingsBracket }`
4. `share_link_clicked` (copy button on results page)
5. `credex_cta_clicked` (consultation link click)

Tools: Plausible Analytics (privacy-friendly, no cookies, simple) or PostHog (more powerful, free tier). Avoid Google Analytics for a tool targeting privacy-aware engineering managers.

## Pivot trigger

**If audit completion rate is <15% after 500 unique visitors:** the form is the problem. The input asks for too much or the value proposition isn't clear before the work. Pivot: reduce the form to 3 fields (tool, plan, seats for one tool) and show a partial result immediately — let users add more tools after seeing the first finding.

**If email capture rate is <10%:** the results aren't compelling enough to justify sharing an email. Pivot: add social proof on the results page ("203 teams have used this audit to save $X on average") or make the email delivery the only way to get the formatted PDF report.

**If high-savings rate is <8%:** the tool is attracting the wrong audience (small teams on low-cost plans) or the audit logic is too conservative. Audit the audit: check whether the engine is surfacing recommendations appropriately, and refine GTM targeting toward larger teams.
