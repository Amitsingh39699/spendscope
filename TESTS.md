# Tests

All tests are in `src/__tests__/audit-engine.test.ts`.

Run with:
```bash
npm test
# or with coverage:
npm test -- --coverage
```

## Test list

| # | Test name | File | What it covers |
|---|---|---|---|
| 1 | recommends Cursor Pro downgrade for small non-coding team on Business plan | audit-engine.test.ts | Cursor Business → Pro downgrade when team ≤ 3 seats and use case ≠ coding |
| 2 | recommends Claude Pro when Team plan used with < 5 seats | audit-engine.test.ts | Claude Team minimum-seats guardrail — most common Claude overspend pattern |
| 3 | recommends Copilot Business for small team on Enterprise | audit-engine.test.ts | GitHub Copilot Enterprise → Business downgrade for teams under 20 |
| 4 | suggests Cursor switch for coding team on ChatGPT Plus | audit-engine.test.ts | ChatGPT → Cursor switch recommendation for coding use case |
| 5 | recommends Windsurf Pro downgrade for 2-seat Teams plan | audit-engine.test.ts | Windsurf Teams → Pro downgrade for small teams |
| 6 | produces zero savings for optimal coding stack | audit-engine.test.ts | Correct behavior for well-configured stacks — no manufactured savings |
| 7 | recommends downgrade from Claude Max 20x to Max 5x for single user | audit-engine.test.ts | Claude Max tier right-sizing |
| 8 | aggregates total monthly and annual savings correctly | audit-engine.test.ts | Math correctness: sum of per-tool savings equals total; annual = monthly × 12 |
| 9 | recommends Credex credits for high API spend | audit-engine.test.ts | API spend > $500/mo triggers credits recommendation |
| 10 | credexRelevant is true when total savings exceed $100 | audit-engine.test.ts | credexRelevant flag logic — controls whether Credex CTA appears on results page |
| 11 | recommends Cursor switch for Gemini used by coding team | audit-engine.test.ts | Gemini → Cursor switch for coding use case |
| 12 | verdict is overspending when savings ratio is high | audit-engine.test.ts | overallVerdict classification — "overspending" when savings > 20% of total spend |

## Coverage

All tests cover `src/lib/audit-engine.ts`. The audit engine is the highest-criticality module (financial recommendations), which is why all tests target it. API routes and UI components are covered by manual end-to-end testing (see DEVLOG Day 7).

Minimum coverage threshold enforced in CI: 60% lines (configured in `package.json` jest config, enforced in `.github/workflows/ci.yml`).
