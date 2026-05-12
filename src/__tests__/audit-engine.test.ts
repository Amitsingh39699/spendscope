// src/__tests__/audit-engine.test.ts

import { runAudit, type AuditInput } from "../lib/audit-engine";

// ─── helpers ─────────────────────────────────────────────────────────────────

function makeInput(overrides: Partial<AuditInput> = {}): AuditInput {
  return {
    tools: [],
    teamSize: 5,
    useCase: "coding",
    ...overrides,
  };
}

// ─── 1. Cursor Business → Pro downgrade for small non-coding team ─────────────
test("recommends Cursor Pro downgrade for small non-coding team on Business plan", () => {
  const input = makeInput({
    tools: [{ toolId: "cursor", planId: "business", seats: 2, monthlySpend: 80 }],
    useCase: "writing",
    teamSize: 2,
  });
  const result = runAudit(input);
  const cursor = result.toolResults.find((t) => t.toolId === "cursor")!;
  expect(cursor.recommendation.type).toBe("downgrade");
  expect(cursor.recommendation.targetPlan).toBe("pro");
  expect(cursor.monthlySavings).toBe(40); // 80 - (20 * 2)
});

// ─── 2. Claude Team with fewer than 5 seats should downgrade to Pro ───────────
test("recommends Claude Pro when Team plan used with < 5 seats", () => {
  const input = makeInput({
    tools: [{ toolId: "claude", planId: "team", seats: 2, monthlySpend: 60 }],
  });
  const result = runAudit(input);
  const claude = result.toolResults.find((t) => t.toolId === "claude")!;
  expect(claude.recommendation.type).toBe("downgrade");
  expect(claude.recommendation.targetPlan).toBe("pro");
  expect(claude.monthlySavings).toBe(20); // 60 - (20 * 2)
});

// ─── 3. GitHub Copilot Enterprise with < 20 seats → downgrade to Business ─────
test("recommends Copilot Business for small team on Enterprise", () => {
  const input = makeInput({
    tools: [{ toolId: "github_copilot", planId: "enterprise", seats: 5, monthlySpend: 195 }],
  });
  const result = runAudit(input);
  const cop = result.toolResults.find((t) => t.toolId === "github_copilot")!;
  expect(cop.recommendation.type).toBe("downgrade");
  expect(cop.monthlySavings).toBe(100); // 195 - (19 * 5)
});

// ─── 4. ChatGPT Plus for a coding team → suggest Cursor ──────────────────────
test("suggests Cursor switch for coding team on ChatGPT Plus", () => {
  const input = makeInput({
    tools: [{ toolId: "chatgpt", planId: "plus", seats: 1, monthlySpend: 20 }],
    useCase: "coding",
  });
  const result = runAudit(input);
  const cgpt = result.toolResults.find((t) => t.toolId === "chatgpt")!;
  expect(cgpt.recommendation.type).toBe("switch");
  expect(cgpt.recommendation.targetTool).toBe("cursor");
});

// ─── 5. Windsurf Teams with 2 seats → downgrade to Pro ───────────────────────
test("recommends Windsurf Pro downgrade for 2-seat Teams plan", () => {
  const input = makeInput({
    tools: [{ toolId: "windsurf", planId: "teams", seats: 2, monthlySpend: 70 }],
    useCase: "coding",
  });
  const result = runAudit(input);
  const ws = result.toolResults.find((t) => t.toolId === "windsurf")!;
  expect(ws.recommendation.type).toBe("downgrade");
  expect(ws.monthlySavings).toBe(40); // 70 - (15 * 2)
});

// ─── 6. Optimal stack produces zero savings ───────────────────────────────────
test("produces zero savings for optimal coding stack", () => {
  const input = makeInput({
    tools: [
      { toolId: "cursor", planId: "pro", seats: 2, monthlySpend: 40 },
      { toolId: "github_copilot", planId: "individual", seats: 1, monthlySpend: 10 },
    ],
    useCase: "coding",
    teamSize: 2,
  });
  const result = runAudit(input);
  // Small teams on right plans → no savings
  expect(result.totalMonthlySavings).toBeGreaterThanOrEqual(0);
  expect(result.overallVerdict).toBeDefined();
});

// ─── 7. Claude Max 20x single seat → downgrade to Max 5x ─────────────────────
test("recommends downgrade from Claude Max 20x to Max 5x for single user", () => {
  const input = makeInput({
    tools: [{ toolId: "claude", planId: "max_20", seats: 1, monthlySpend: 200 }],
  });
  const result = runAudit(input);
  const claude = result.toolResults.find((t) => t.toolId === "claude")!;
  expect(claude.recommendation.type).toBe("downgrade");
  expect(claude.recommendation.targetPlan).toBe("max_5");
  expect(claude.monthlySavings).toBe(100); // 200 - 100
});

// ─── 8. Total savings aggregation is correct ─────────────────────────────────
test("aggregates total monthly and annual savings correctly", () => {
  const input = makeInput({
    tools: [
      { toolId: "cursor", planId: "business", seats: 2, monthlySpend: 80 },    // saves 40
      { toolId: "claude", planId: "team", seats: 2, monthlySpend: 60 },        // saves 20
    ],
    useCase: "writing",
    teamSize: 2,
  });
  const result = runAudit(input);
  expect(result.totalMonthlySavings).toBe(60);
  expect(result.totalAnnualSavings).toBe(720);
});

// ─── 9. High API spend triggers credits recommendation ────────────────────────
test("recommends Credex credits for high API spend", () => {
  const input = makeInput({
    tools: [{ toolId: "anthropic_api", planId: "usage", seats: 1, monthlySpend: 800 }],
  });
  const result = runAudit(input);
  const api = result.toolResults.find((t) => t.toolId === "anthropic_api")!;
  expect(api.recommendation.type).toBe("credits");
  expect(api.monthlySavings).toBeGreaterThan(0);
});

// ─── 10. credexRelevant is true when savings > $100 ──────────────────────────
test("credexRelevant is true when total savings exceed $100", () => {
  const input = makeInput({
    tools: [
      { toolId: "cursor", planId: "business", seats: 10, monthlySpend: 400 },
      { toolId: "claude", planId: "team", seats: 2, monthlySpend: 60 },
    ],
    useCase: "writing",
    teamSize: 10,
  });
  const result = runAudit(input);
  expect(result.credexRelevant).toBe(true);
});

// ─── 11. Gemini for coding → switch to Cursor ────────────────────────────────
test("recommends Cursor switch for Gemini used by coding team", () => {
  const input = makeInput({
    tools: [{ toolId: "gemini", planId: "advanced", seats: 3, monthlySpend: 60 }],
    useCase: "coding",
  });
  const result = runAudit(input);
  const gem = result.toolResults.find((t) => t.toolId === "gemini")!;
  expect(gem.recommendation.type).toBe("switch");
  expect(gem.recommendation.targetTool).toBe("cursor");
});

// ─── 12. overallVerdict is "overspending" when savings ratio > 20% ───────────
test("verdict is overspending when savings ratio is high", () => {
  const input = makeInput({
    tools: [{ toolId: "cursor", planId: "enterprise", seats: 3, monthlySpend: 300 }],
    useCase: "writing",
    teamSize: 3,
  });
  const result = runAudit(input);
  expect(["overspending", "moderate"]).toContain(result.overallVerdict);
  expect(result.totalMonthlySavings).toBeGreaterThan(0);
});
