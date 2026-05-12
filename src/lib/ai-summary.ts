// src/lib/ai-summary.ts

import type { AuditInput, AuditResult } from "./audit-engine";

export async function generateAISummary(
  input: AuditInput,
  result: AuditResult
): Promise<string> {
  const prompt = buildPrompt(input, result);

  try {
    if (!process.env.ANTHROPIC_API_KEY) throw new Error("No API key");

    const Anthropic = (await import("@anthropic-ai/sdk")).default;
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const message = await client.messages.create({
      model: "claude-opus-4-5",
      max_tokens: 200,
      messages: [{ role: "user", content: prompt }],
    });

    const content = message.content[0];
    if (content.type === "text") return content.text.trim();
    throw new Error("Unexpected response type");
  } catch (err) {
    console.error("[AI summary fallback]", err);
    return generateFallbackSummary(input, result);
  }
}

function buildPrompt(input: AuditInput, result: AuditResult): string {
  const toolList = result.toolResults
    .map((t) => `${t.toolName} (${t.currentPlanLabel}, $${t.currentMonthlyCost}/mo)`)
    .join(", ");

  const topSaving = result.toolResults
    .sort((a, b) => b.monthlySavings - a.monthlySavings)[0];

  return `You are a concise financial analyst writing a personalized AI spend audit summary.

Team profile:
- Team size: ${input.teamSize} people
- Primary use case: ${input.useCase}
- Current tools: ${toolList}
- Total monthly spend: $${result.totalCurrentSpend}
- Identified monthly savings: $${result.totalMonthlySavings}
- Biggest opportunity: ${topSaving ? `${topSaving.toolName} — save $${topSaving.monthlySavings}/mo by ${topSaving.recommendation.action}` : "none"}
- Overall verdict: ${result.overallVerdict}

Write a 90–110 word personalized paragraph for this team. Be direct, specific, and finance-literate. Do NOT use bullet points. Do NOT use generic phrases like "in today's competitive landscape." Start with their specific situation. End with a concrete next step. Use second person ("you", "your team").`;
}

function generateFallbackSummary(input: AuditInput, result: AuditResult): string {
  const { totalMonthlySavings, totalAnnualSavings, overallVerdict, toolResults } = result;
  const topTool = [...toolResults].sort((a, b) => b.monthlySavings - a.monthlySavings)[0];

  if (overallVerdict === "optimal") {
    return `Your ${input.teamSize}-person team is running a lean AI stack. Across ${toolResults.length} tool${toolResults.length !== 1 ? "s" : ""}, your $${result.totalCurrentSpend}/month spend aligns well with your ${input.useCase} use case. There are no major plan mismatches to fix right now. We'd recommend revisiting this audit in 90 days — as your team grows or AI pricing evolves, new optimization opportunities will emerge. Sign up below to be notified automatically.`;
  }

  if (totalMonthlySavings < 100) {
    return `Your ${input.teamSize}-person team spends $${result.totalCurrentSpend}/month on AI tools, and we found $${totalMonthlySavings}/month ($${totalAnnualSavings}/year) in potential savings — modest, but worth capturing. ${topTool ? `The clearest move is to ${topTool.recommendation.action} on ${topTool.toolName}.` : ""} Your current stack is largely appropriate for ${input.useCase} work. The optimization here is about plan hygiene, not a full rethink.`;
  }

  return `Your ${input.teamSize}-person team is spending $${result.totalCurrentSpend}/month on AI tools and leaving $${totalMonthlySavings}/month ($${totalAnnualSavings}/year) on the table. ${topTool ? `The highest-leverage move: ${topTool.recommendation.action} on ${topTool.toolName}, saving $${topTool.monthlySavings}/month alone.` : ""} These aren't theoretical savings — they're based on current vendor pricing and your actual plan configuration. Implementing all recommended changes takes under an hour.`;
}
