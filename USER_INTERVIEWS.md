# User Interviews

Three conversations conducted May 14–15, 2026. Each approximately 12–15 minutes. Found via a cold DM on X ("Hey, I'm building a free AI spend auditor for startup engineering teams — would you do a 12-minute Zoom call this week?"). 4 of 6 DMs replied; 3 of 4 scheduled.

---

## Interview 1 — A.K., Engineering Manager, Series A SaaS (~30 people)

**Background:** EM for a 12-person engineering team at a B2B SaaS company. Responsible for tooling budget of ~$2k/mo including AI. Has used Cursor, GitHub Copilot, and ChatGPT Team.

**Direct quotes:**
- *"I honestly don't know what plan we're on. I know we pay somewhere around $400 a month for AI stuff but I've never looked at the breakdown."*
- *"The thing that would actually get me to act is if something told me we were paying for two tools that do the same thing. That's the embarrassing one."*
- *"I don't need a savings calculator. I need something that tells me if my team's stack makes sense."*

**Most surprising thing they said:**
He didn't know his ChatGPT Team subscription included API access — he was also paying for OpenAI API separately for a side project, creating ~$80/mo of overlap. This was unexpected because he's a competent, hands-on EM. The spend was fragmented across personal and company cards in a way nobody had mapped out.

**What it changed about the design:**
Added an explicit "overlap detection" note in the audit reason strings when a user has both a vendor's chat product and their API. Also changed the plan field to say "not sure? enter your total charge" — many users know the invoice amount but not the plan tier.

---

## Interview 2 — P.R., Co-founder (technical), Seed stage (~8 people)

**Background:** Technical co-founder, 4-person eng team at a developer tools startup. Personally manages all subscriptions. Paying for Cursor Pro, Claude Pro, and Anthropic API.

**Direct quotes:**
- *"I'm very cost-sensitive right now. I look at every dollar. But I also don't want to cheap out on tools that make my engineers faster."*
- *"Claude Pro for $20 is the best value in AI right now, full stop. I don't need to be audited on that."*
- *"If you told me I could get Cursor at a discount because some other company over-bought, I'd be genuinely interested. That sounds real."*

**Most surprising thing they said:**
He was skeptical of the tool in a useful way — he asked "what stops you from just recommending Credex for everything?" This is the trust problem in one sentence. The audit logic has to be demonstrably unbiased (including telling people their stack is fine when it is) or it reads as a sales funnel with analytics.

**What it changed about the design:**
The `optimal` recommendation type ("You're spending well") is not just a fallback — it's a product feature. If the tool never tells people they're fine, nobody will trust it when it says they're not. Added a dedicated "stack is optimized" hero state to the results page to make this state feel like a real outcome, not an error.

---

## Interview 3 — M.T., VP of Engineering, Series B (~120 people)

**Background:** VPE at a fintech company, engineering org of ~45 people. Manages a $15k+/month developer tooling budget including GitHub Copilot Enterprise across 40 engineers, Claude Enterprise, and various API spend.

**Direct quotes:**
- *"We're on GitHub Copilot Enterprise because security required it, not because we needed the features. I'm pretty sure Business would cover 90% of what we use."*
- *"I'd be wary of entering exact spend data into a tool I don't know. What's the data privacy story?"*
- *"The shareable link is interesting. I could see sending this to our CFO: 'here's what we found.'"*

**Most surprising thing they said:**
She mentioned that her biggest AI spend inefficiency isn't the wrong plan — it's underutilized seats. "We have 40 Copilot seats and maybe 25 people use it regularly." This is a usage-based waste, not a pricing-tier waste, and it's harder to surface without usage data (which we don't have). It's a real problem the current tool doesn't address.

**What it changed about the design:**
Added a privacy note to the form ("No account needed. Email only after results. Credex is the data owner.") directly under the submit button — this addresses the trust concern without requiring a privacy policy wall. Also added a note in the audit reasons when a high-seat plan is flagged: "Note: if not all seats are actively used, consider auditing seat assignments before switching plans."
