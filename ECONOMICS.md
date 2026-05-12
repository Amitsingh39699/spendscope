# Economics

## What a converted lead is worth to Credex

Credex sells discounted AI credits. A plausible deal structure:
- Average deal: a startup spending $800/mo on AI tools captures $150/mo in savings through Credex credits
- That $150/mo savings comes from Credex buying credits at, say, 25% below retail and passing 60% of the discount to the customer (keeping 15% margin)
- The customer's annual commitment: $800/mo × 12 = $9,600/year in AI spend, of which Credex facilitates ~$6,000/year
- Credex gross margin on that customer: ~$6,000 × 15% = **$900/year per customer**
- With reasonable churn assumptions (annual tool: 70% retention), **LTV ≈ $2,700 per converted customer**

This is a rough but directionally correct model. The actual LTV is higher for larger teams (the savings scale with seat count) and lower for one-time buyers.

## CAC by channel

| Channel | Est. CAC (audit completion → Credex customer) | Notes |
|---|---|---|
| Hacker News Show HN | $0 (time only) | High effort, high variance, occasionally zero-to-100-users |
| Reddit organic | $0 | Sustainable if tool is genuinely useful; fragile |
| Twitter/X organic | $0 | Requires founder with existing audience or viral post |
| LinkedIn sponsored | ~$80–150/lead | B2B LinkedIn CPL for EM/CTO audiences; conversion to customer ~5% → $1,600–3,000 CAC |
| Content SEO | ~$30/lead (at scale) | 6–12 months to materialize; not Week 1 |
| Credex sales hand-off | ~$20 (incremental) | Marginal cost if sales team already talking to customer |

**Conclusion:** Organic channels (Reddit, HN, Twitter) have essentially zero CAC and should be exhausted first. Paid makes sense only after $900 LTV is validated.

## Conversion funnel math

```
Landing page visitors (unique)   → 1,000/mo
Audit completed                  → 25%  = 250
Email captured                   → 20%  = 50
High-savings flag shown (>$500)  → 15% of completed = 37
Credex consultation booked       → 30% of high-savings flagged = 11
Credit purchase closed           → 40% of consultations = 4–5/mo
```

At 4–5 new customers/month × $900 LTV = $3,600–4,500 gross margin/month from this channel.
The funnel is most sensitive to the "audit completed → email captured" step — improving from 20% to 35% nearly doubles output with no other changes.

## What would have to be true for $1M ARR in 18 months

$1M ARR ÷ $900 LTV = ~1,111 active customers needed.

Starting from zero, to reach 1,111 customers in 18 months:
- Need to add ~62 customers/month by Month 18 (ramping from ~10/month early)
- Requires approximately 800–1,200 audit completions/month at maturity
- Which requires approximately 3,000–5,000 unique visitors/month

**What has to be true:**
1. **Organic distribution scales.** The tool generates enough "I found $X in savings" screenshots that it spreads without paid budget. This is plausible if the results page is genuinely surprising/shareable.
2. **Credex's existing sales motion adopts SpendScope.** If Credex's current sales team uses SpendScope as a pre-qualification tool in 20% of calls, that alone generates warm leads at near-zero CAC.
3. **Retention is real.** Customers who buy through Credex credits renew, because the savings are real and the credits work. If the discount is illusory, the model breaks.
4. **Deal size grows.** The model above assumes a $150/mo savings deal. Landing 10-person engineering teams (not 3-person ones) doubles LTV. GTM targeting (EM at 15–80 person company) is deliberately sized for this.

**The most likely failure mode:** The conversion from "audit completed" to "Credex consultation booked" is lower than 30% because users prefer to implement the free recommendations themselves (downgrade, switch plans) rather than going through a credit reseller. Mitigation: make the Credex credits proposition clearly distinct from the free recommendations — credits are for ongoing spend at a discount, not a one-time plan change.
