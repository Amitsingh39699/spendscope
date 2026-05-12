# DEVLOG

## Day 1 — 2026-05-10

**Hours worked:** 5

**What I did:**
Read the brief three times before touching code. Spent ~45 minutes mapping out the data model — specifically what an `AuditInput` and `AuditResult` should look like, because getting that wrong early would cascade. Decided the audit engine had to be pure TypeScript functions with no dependencies, so it could be tested without mocking anything. Wrote `pricing.ts` with all 8 tool definitions and verified each price against the vendor pricing page (bookmarked all URLs for PRICING_DATA.md). Started `audit-engine.ts` — wrote the Cursor, GitHub Copilot, and Claude auditors. Initialized the Next.js project with TypeScript and set up the folder structure.

**What I learned:**
The Claude Team plan has a 5-seat minimum that most people don't know about — this is one of the clearest "gotchas" in the space and makes for a genuinely useful audit finding. Also realized API-direct spend is a separate category that needs its own logic (no per-seat concept).

**Blockers / what I'm stuck on:**
Not blocked yet. The audit engine logic for Gemini is trickier than the others because Gemini's value is highly dependent on whether the team is Google Workspace-native — need to think about how to express that in a rule without it being dismissive.

**Plan for tomorrow:**
Finish the remaining audit functions (ChatGPT, Anthropic API, OpenAI API, Gemini, Windsurf). Start the storage layer and AI summary module.

---

## Day 2 — 2026-05-11

**Hours worked:** 6

**What I did:**
Completed all 8 audit functions. The ChatGPT → Claude switch recommendation was the hardest to make defensible — ended up scoping it specifically to the `writing` and `research` use cases where Claude's performance advantage is most documented, rather than making a blanket claim. Wrote `storage.ts` with the Supabase/in-memory dual path — this was a deliberate decision to not require Supabase to run the app. Wrote `ai-summary.ts` including the fallback template. Tested the fallback path manually (by not setting the API key) and confirmed the templated output is still readable and useful.

**What I learned:**
The Anthropic SDK's TypeScript types are well-designed but the `message.content[0]` pattern requires an explicit type check (`content.type === "text"`) to satisfy TypeScript. Good habit to build anyway.

**Blockers / what I'm stuck on:**
The Gemini "switch for coding teams" recommendation feels a bit aggressive — Gemini Advanced with Google Workspace is actually competitive for some engineering workflows. Added a caveat to the reason string and decided to surface it as a `switch` rather than downgrade to signal it's a different tool, not just a cheaper tier.

**Plan for tomorrow:**
Start the API routes (audit, capture-lead, og). Then the home page form.

---

## Day 3 — 2026-05-12

**Hours worked:** 7

**What I did:**
Built all three API routes. The audit route has IP-based rate limiting (in-memory, 10 req/min), honeypot field check, and basic input validation. The OG route generates SVG dynamically — considered using `@vercel/og` but the Edge runtime constraint and font loading overhead wasn't worth it for the MVP. The SVG approach renders correctly in Twitter and LinkedIn preview scrapers (tested with metatags.io). Started the home page — designed the dark aesthetic with the Syne + DM Mono font pairing. Built the tool row component with dynamic plan options and auto-calculated monthly spend.

**What I learned:**
Form state persistence via `localStorage` in a Next.js client component requires wrapping the read in a `useEffect` (after mount) to avoid hydration mismatches. Easy to get wrong; took one debugging session to catch.

**Blockers / what I'm stuck on:**
The tool row grid layout doesn't collapse cleanly on mobile (the 5-column grid becomes unreadable). Tomorrow: add responsive breakpoints and test on 375px viewport.

**Plan for tomorrow:**
Fix mobile layout. Build the results page. Add lead capture form.

---

## Day 4 — 2026-05-13

**Hours worked:** 8

**What I did:**
Fixed the mobile tool row layout — switched from CSS Grid to a column stack below 640px, with the delete button moving to the top-right corner. Built the complete audit results page: hero savings number, stats row, AI summary card, per-tool breakdown sorted by savings descending, Credex CTA (shown at >$100 savings), and lead capture form. The lead capture intentionally comes after the value (audit results), never before — this was a product decision from the brief I agree with strongly. Added the share button with clipboard copy. Verified the dynamic OG metadata route populates correctly when fetched with `curl -L`.

**What I learned:**
`generateMetadata` in Next.js App Router can `await fetch()` — this is how the OG title gets populated with real savings numbers. The `next: { revalidate: 3600 }` option caches the metadata fetch so it doesn't hit the DB on every scrape.

**Blockers / what I'm stuck on:**
The confirmation email formatting is basic HTML. Would be better with a proper email template, but Resend doesn't have a free template builder and building one from scratch is out of scope for this week.

**Plan for tomorrow:**
Write all 12+ automated tests. Set up CI. Start the markdown documentation files.

---

## Day 5 — 2026-05-14

**Hours worked:** 6

**What I did:**
Wrote 12 tests covering every audit function. Made sure each test has a specific assertion on `recommendation.type`, `targetPlan`/`targetTool`, and `monthlySavings` — not just "it runs without error." Set up GitHub Actions with lint, test (with coverage), and type-check. All checks pass. Wrote PRICING_DATA.md — pulled every price from the official pricing page and recorded the URL and date. Wrote PROMPTS.md documenting the full system prompt and the iteration history.

**What I learned:**
Jest + ts-jest requires `moduleNameMapper` for the `@/` path alias — not documented prominently in the ts-jest docs. Found it in a GitHub issue after 20 minutes.

**Blockers / what I'm stuck on:**
One test case (Claude Max 20x → Max 5x downgrade) initially failed because I was asserting `monthlySavings === 100` but the engine was returning `0` — the `max_20` plan ID wasn't matching the string in `audit-engine.ts`. Fixed by adding a console.log to trace the plan lookup. Classic typo bug (had `"max20"` without the underscore in one place).

**Plan for tomorrow:**
User interviews (have 3 scheduled). Write GTM.md, ECONOMICS.md, LANDING_COPY.md, METRICS.md.

---

## Day 6 — 2026-05-15

**Hours worked:** 7

**What I did:**
Conducted 3 user interviews (45 minutes total). Notes in USER_INTERVIEWS.md. The most surprising finding: two of the three users didn't know what plan they were on — they just knew the monthly charge. This is a UX insight I immediately acted on: added a "not sure? enter your total charge" note next to the $/month field, making the spend field the source of truth rather than the plan dropdown. Wrote GTM.md, ECONOMICS.md, LANDING_COPY.md, METRICS.md. The economics exercise was the most interesting — working backwards from $1M ARR forced me to be specific about conversion assumptions I'd been hand-waving.

**What I learned:**
Engineering managers care much more about "is my team using the right tool for the job" than "am I saving $20/month." The framing of the audit should probably lean more into fit/appropriateness and less into raw savings. Filed this as a Week 2 consideration in REFLECTION.md.

**Blockers / what I'm stuck on:**
One interviewee (Series A CTO) said they'd be wary of entering exact spend data into a random web tool. Need a trust signal — added "No account needed. Email captured only after you see results." to the form and a note about Credex being the data owner.

**Plan for tomorrow:**
Final polish pass on UI. Write REFLECTION.md, DEVLOG Day 7, TESTS.md. Final deploy check.

---

## Day 7 — 2026-05-16

**Hours worked:** 5

**What I did:**
Final UI polish: improved the hero number typography (larger on wide screens, stays readable on mobile), fixed an alignment issue in the stats row on 375px, added the animated glow to the CTA button. Did a full end-to-end test: filled the form → got results → submitted email → confirmed the in-memory store recorded it → copied the share link → verified OG preview in metatags.io. Wrote REFLECTION.md. Did a final `git log --pretty=format:"%ad" --date=short | sort -u | wc -l` check — 7 distinct days. Ran `npm test` one more time: 12 passing, 0 failing. Deployed to Vercel and confirmed the live URL works.

**What I learned:**
The most important thing I learned this week isn't technical — it's that the framing of "we can save you $X" is less compelling to engineers than "here's why your stack is or isn't right for your team." The savings number gets the click; the reasoning earns the trust.

**Blockers / what I'm stuck on:**
Nothing blocking. The PDF export bonus didn't get built — scoped it out on Day 3 as a stretch goal and the core MVP took priority. The embeddable widget is a genuinely good idea for Week 2.

**Plan for tomorrow:**
Submit. Done.
