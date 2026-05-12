// src/lib/audit-engine.ts

import { TOOLS, type ToolId, type UseCase, type Plan } from "./pricing";

export interface ToolEntry {
  toolId: ToolId;
  planId: string;
  monthlySpend: number; // actual amount they pay (seats × price or override)
  seats: number;
}

export interface AuditInput {
  tools: ToolEntry[];
  teamSize: number;
  useCase: UseCase;
}

export interface Recommendation {
  type: "downgrade" | "switch" | "credits" | "optimal";
  action: string;
  reason: string;
  targetTool?: ToolId;
  targetPlan?: string;
  estimatedMonthlyCost: number;
}

export interface ToolAuditResult {
  toolId: ToolId;
  toolName: string;
  currentPlanLabel: string;
  currentMonthlyCost: number;
  recommendation: Recommendation;
  monthlySavings: number;
  annualSavings: number;
}

export interface AuditResult {
  toolResults: ToolAuditResult[];
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  totalCurrentSpend: number;
  optimizedSpend: number;
  overallVerdict: "overspending" | "moderate" | "optimal";
  credexRelevant: boolean; // show Credex CTA
}

// ─── helpers ────────────────────────────────────────────────────────────────

function findPlan(toolId: ToolId, planId: string): Plan | undefined {
  return TOOLS[toolId]?.plans.find((p) => p.id === planId);
}

function effectiveCostPerSeat(toolId: ToolId, planId: string): number {
  const plan = findPlan(toolId, planId);
  return plan?.pricePerSeat ?? 0;
}

// ─── individual tool evaluations ────────────────────────────────────────────

function auditCursor(entry: ToolEntry, useCase: UseCase, teamSize: number): Recommendation {
  const { planId, seats, monthlySpend } = entry;
  const costPerSeat = monthlySpend / Math.max(seats, 1);

  if (planId === "business" && seats <= 3 && useCase !== "coding") {
    return {
      type: "downgrade",
      action: "Downgrade to Cursor Pro",
      reason: `Business plan ($40/seat) is designed for teams needing SSO and admin controls. With ${seats} seat(s) and a non-coding primary use case, Pro ($20/seat) covers everything you need and halves your cost.`,
      targetTool: "cursor",
      targetPlan: "pro",
      estimatedMonthlyCost: 20 * seats,
    };
  }

  if (planId === "business" && useCase !== "coding") {
    return {
      type: "switch",
      action: "Consider GitHub Copilot Business instead",
      reason: `Your team's primary use case is ${useCase}, not coding. GitHub Copilot Business ($19/seat) covers IDE autocomplete for less. Cursor's differentiators (long-context edits, chat) matter most for heavy coders.`,
      targetTool: "github_copilot",
      targetPlan: "business",
      estimatedMonthlyCost: 19 * seats,
    };
  }

  if (planId === "enterprise" && seats < 10) {
    return {
      type: "downgrade",
      action: "Downgrade to Cursor Business",
      reason: `Enterprise tier adds compliance and procurement features suited for 10+ person eng teams. At ${seats} seats, Business ($40/seat) provides the same AI capabilities for significantly less.`,
      targetTool: "cursor",
      targetPlan: "business",
      estimatedMonthlyCost: 40 * seats,
    };
  }

  if (planId === "pro" && useCase === "coding" && seats > 0) {
    // Already on best-fit plan
    if (seats >= 5) {
      return {
        type: "credits",
        action: "Buy Cursor Pro credits through Credex",
        reason: `You're on the right plan. Credex sources discounted Cursor credits from companies that overpurchased, offering 15–30% off retail. At $20/seat × ${seats} seats, that's potential savings of $${Math.round(20 * seats * 0.2)}/mo.`,
        estimatedMonthlyCost: Math.round(20 * seats * 0.8),
      };
    }
    return {
      type: "optimal",
      action: "No change needed",
      reason: `Cursor Pro at $20/seat is the right plan for a ${seats}-person coding team. You're not over-provisioned.`,
      estimatedMonthlyCost: monthlySpend,
    };
  }

  return {
    type: "optimal",
    action: "No change needed",
    reason: "Current plan appears well-matched to your usage profile.",
    estimatedMonthlyCost: monthlySpend,
  };
}

function auditGitHubCopilot(entry: ToolEntry, useCase: UseCase): Recommendation {
  const { planId, seats, monthlySpend } = entry;

  if (useCase !== "coding") {
    return {
      type: "switch",
      action: "Switch to Claude Pro or ChatGPT Plus",
      reason: `GitHub Copilot is purpose-built for in-IDE code completion. Your primary use case is ${useCase}. Claude Pro ($20/seat) or ChatGPT Plus ($20/seat) offer far better value for non-coding workflows.`,
      targetTool: "claude",
      targetPlan: "pro",
      estimatedMonthlyCost: 20 * seats,
    };
  }

  if (planId === "enterprise" && seats < 20) {
    return {
      type: "downgrade",
      action: "Downgrade to GitHub Copilot Business",
      reason: `Copilot Enterprise ($39/seat) adds GitHub.com chat and PR summaries — features that deliver value at 20+ engineers. At ${seats} seats, Business ($19/seat) covers IDE autocomplete and policy management you actually need.`,
      targetTool: "github_copilot",
      targetPlan: "business",
      estimatedMonthlyCost: 19 * seats,
    };
  }

  if (planId === "business" && seats >= 5) {
    return {
      type: "credits",
      action: "Source GitHub Copilot Business through Credex",
      reason: `Copilot Business at $19/seat × ${seats} seats = $${19 * seats}/mo retail. Credex can supply the same licenses at a discount from companies that over-purchased enterprise agreements.`,
      estimatedMonthlyCost: Math.round(19 * seats * 0.82),
    };
  }

  return {
    type: "optimal",
    action: "No change needed",
    reason: "Plan is well-matched to your team size and coding use case.",
    estimatedMonthlyCost: monthlySpend,
  };
}

function auditClaude(entry: ToolEntry, useCase: UseCase, teamSize: number): Recommendation {
  const { planId, seats, monthlySpend } = entry;

  if (planId === "team" && seats < 5) {
    return {
      type: "downgrade",
      action: "Switch to Claude Pro (individual seats)",
      reason: `Claude Team requires a 5-seat minimum at $30/seat = $150/mo floor. With only ${seats} actual users, individual Pro plans at $20/seat = $${20 * seats}/mo saves you $${150 - 20 * seats}/mo.`,
      targetTool: "claude",
      targetPlan: "pro",
      estimatedMonthlyCost: 20 * seats,
    };
  }

  if (planId === "max_20" && seats === 1) {
    return {
      type: "downgrade",
      action: "Downgrade to Claude Max (5x) or Pro",
      reason: `Claude Max 20x ($200/mo) delivers 20× the Pro usage cap — justified for users hitting limits daily. Max 5x ($100/mo) covers most power users. Pro ($20/mo) handles typical workloads. Evaluate your actual usage against your cap.`,
      targetTool: "claude",
      targetPlan: "max_5",
      estimatedMonthlyCost: 100,
    };
  }

  if (planId === "enterprise" && seats < 10) {
    return {
      type: "downgrade",
      action: "Downgrade to Claude Team",
      reason: `Claude Enterprise is priced for large organizations needing SSO, custom retention, and priority support. At ${seats} seats, Team ($30/seat) provides the same core capability — including higher usage limits — at nearly half the cost.`,
      targetTool: "claude",
      targetPlan: "team",
      estimatedMonthlyCost: 30 * Math.max(seats, 5),
    };
  }

  if ((planId === "team" || planId === "enterprise") && seats >= 10) {
    return {
      type: "credits",
      action: "Purchase Claude Enterprise licenses through Credex",
      reason: `At ${seats} seats, your annual Claude commitment is ~$${monthlySpend * 12}/year. Credex sources enterprise AI credits from companies that over-contracted, typically at 15–25% off. That's $${Math.round(monthlySpend * 0.2 * 12)}/year back.`,
      estimatedMonthlyCost: Math.round(monthlySpend * 0.8),
    };
  }

  return {
    type: "optimal",
    action: "No change needed",
    reason: "Your Claude plan matches your team size and use case well.",
    estimatedMonthlyCost: monthlySpend,
  };
}

function auditChatGPT(entry: ToolEntry, useCase: UseCase, teamSize: number): Recommendation {
  const { planId, seats, monthlySpend } = entry;

  if (planId === "team" && seats < 5 && useCase !== "coding") {
    return {
      type: "switch",
      action: "Switch to Claude Pro for writing/research",
      reason: `ChatGPT Team at $30/seat is well-priced for OpenAI power users, but Claude Pro ($20/seat) has become the preferred tool for ${useCase} tasks, with longer context and stronger instruction-following. You'd save $${10 * seats}/mo and likely improve output quality.`,
      targetTool: "claude",
      targetPlan: "pro",
      estimatedMonthlyCost: 20 * seats,
    };
  }

  if (planId === "plus" && useCase === "coding") {
    return {
      type: "switch",
      action: "Add Cursor or GitHub Copilot for coding",
      reason: `ChatGPT Plus ($20/mo) works for coding Q&A but lacks IDE integration. Cursor Hobby (free) or GitHub Copilot Individual ($10/mo) provide in-editor autocomplete that makes developers 30–50% faster on completion tasks. Keep Plus for general use if needed.`,
      targetTool: "cursor",
      targetPlan: "hobby",
      estimatedMonthlyCost: 0,
    };
  }

  if (planId === "enterprise" && seats >= 10) {
    return {
      type: "credits",
      action: "Source ChatGPT Enterprise licenses through Credex",
      reason: `At ${seats} seats, ChatGPT Enterprise is a major spend. Credex sources surplus enterprise AI licenses from companies that over-forecast their AI roadmap. Typical discount: 15–20%.`,
      estimatedMonthlyCost: Math.round(monthlySpend * 0.82),
    };
  }

  if (planId === "team" && seats >= 5) {
    return {
      type: "credits",
      action: "Consider Credex for ChatGPT Team licenses",
      reason: `At ${seats} seats × $30, you're spending $${monthlySpend}/mo. Credex can supply discounted licenses from companies that over-purchased.`,
      estimatedMonthlyCost: Math.round(monthlySpend * 0.85),
    };
  }

  return {
    type: "optimal",
    action: "No change needed",
    reason: "Your ChatGPT plan appears well-suited to your team.",
    estimatedMonthlyCost: monthlySpend,
  };
}

function auditAPI(entry: ToolEntry): Recommendation {
  const { toolId, monthlySpend } = entry;
  const name = TOOLS[toolId].name;

  if (monthlySpend > 500) {
    return {
      type: "credits",
      action: `Prepay ${name} credits through Credex`,
      reason: `At $${monthlySpend}/mo, you're spending ~$${monthlySpend * 12}/year on ${name}. Credex sells prepaid API credits sourced from companies that over-purchased, typically 15–25% below retail. At your volume, that's $${Math.round(monthlySpend * 0.2 * 12)}/year.`,
      estimatedMonthlyCost: Math.round(monthlySpend * 0.8),
    };
  }

  if (monthlySpend > 200) {
    return {
      type: "credits",
      action: `Review ${name} usage and consider Credex credits`,
      reason: `$${monthlySpend}/mo on ${name} API is meaningful spend. Review whether all API calls are necessary (check for redundant requests, enable caching). Credex prepaid credits could also reduce the effective rate.`,
      estimatedMonthlyCost: Math.round(monthlySpend * 0.85),
    };
  }

  return {
    type: "optimal",
    action: "No change needed",
    reason: `$${monthlySpend}/mo API spend is modest. Focus on your product — the optimization opportunity is small.`,
    estimatedMonthlyCost: monthlySpend,
  };
}

function auditGemini(entry: ToolEntry, useCase: UseCase): Recommendation {
  const { planId, seats, monthlySpend } = entry;

  if (useCase === "coding") {
    return {
      type: "switch",
      action: "Switch to Cursor or GitHub Copilot for coding",
      reason: `Gemini Advanced ($20/seat) is Google Workspace-first and not optimized for IDE-native coding. Cursor Pro ($20/seat) offers the same price with purpose-built code editing, multi-file context, and superior autocomplete for engineering teams.`,
      targetTool: "cursor",
      targetPlan: "pro",
      estimatedMonthlyCost: 20 * seats,
    };
  }

  if (planId === "business" && useCase !== "data") {
    return {
      type: "switch",
      action: "Consider Claude Team instead",
      reason: `Gemini Business ($24/seat) is strong when deeply embedded in Google Workspace. If your team doesn't live in Google Docs/Gmail, Claude Team ($30/seat, min 5) or ChatGPT Team ($30/seat) offer better general-purpose reasoning for ${useCase} tasks. Evaluate based on your actual workflow.`,
      targetTool: "claude",
      targetPlan: "team",
      estimatedMonthlyCost: 30 * Math.max(seats, 5),
    };
  }

  return {
    type: "optimal",
    action: "No change needed",
    reason: "Gemini is a solid choice, especially for Google Workspace-heavy teams.",
    estimatedMonthlyCost: monthlySpend,
  };
}

function auditWindsurf(entry: ToolEntry, useCase: UseCase, teamSize: number): Recommendation {
  const { planId, seats, monthlySpend } = entry;

  if (useCase !== "coding") {
    return {
      type: "switch",
      action: "Switch to a general-purpose AI tool",
      reason: `Windsurf is designed for agentic coding workflows. For ${useCase}, Claude Pro ($20/seat) or ChatGPT Plus ($20/seat) will serve your team significantly better.`,
      targetTool: "claude",
      targetPlan: "pro",
      estimatedMonthlyCost: 20 * seats,
    };
  }

  if (planId === "teams" && seats < 5) {
    return {
      type: "downgrade",
      action: "Downgrade to Windsurf Pro",
      reason: `Windsurf Teams ($35/seat) adds admin controls and priority support — valuable at 5+ engineers. At ${seats} seats, Pro ($15/seat) gives you the same AI capabilities for 57% less.`,
      targetTool: "windsurf",
      targetPlan: "pro",
      estimatedMonthlyCost: 15 * seats,
    };
  }

  if (planId === "pro") {
    // Windsurf Pro vs Cursor Pro comparison
    return {
      type: "optimal",
      action: "No change needed — but compare with Cursor",
      reason: `Windsurf Pro ($15/seat) is 25% cheaper than Cursor Pro ($20/seat). If your team is satisfied with Windsurf's agentic features, stay. If you need Cursor's stronger model selection and ecosystem, the $5/seat premium may be worth it.`,
      estimatedMonthlyCost: monthlySpend,
    };
  }

  return {
    type: "optimal",
    action: "No change needed",
    reason: "Plan is appropriate for your team.",
    estimatedMonthlyCost: monthlySpend,
  };
}

// ─── main engine ─────────────────────────────────────────────────────────────

export function runAudit(input: AuditInput): AuditResult {
  const toolResults: ToolAuditResult[] = [];

  for (const entry of input.tools) {
    const tool = TOOLS[entry.toolId];
    if (!tool) continue;

    const currentPlan = tool.plans.find((p) => p.id === entry.planId);
    let recommendation: Recommendation;

    switch (entry.toolId) {
      case "cursor":
        recommendation = auditCursor(entry, input.useCase, input.teamSize);
        break;
      case "github_copilot":
        recommendation = auditGitHubCopilot(entry, input.useCase);
        break;
      case "claude":
        recommendation = auditClaude(entry, input.useCase, input.teamSize);
        break;
      case "chatgpt":
        recommendation = auditChatGPT(entry, input.useCase, input.teamSize);
        break;
      case "anthropic_api":
      case "openai_api":
        recommendation = auditAPI(entry);
        break;
      case "gemini":
        recommendation = auditGemini(entry, input.useCase);
        break;
      case "windsurf":
        recommendation = auditWindsurf(entry, input.useCase, input.teamSize);
        break;
      default:
        recommendation = {
          type: "optimal",
          action: "No change needed",
          reason: "Plan appears appropriate.",
          estimatedMonthlyCost: entry.monthlySpend,
        };
    }

    const monthlySavings = Math.max(0, entry.monthlySpend - recommendation.estimatedMonthlyCost);

    toolResults.push({
      toolId: entry.toolId,
      toolName: tool.name,
      currentPlanLabel: currentPlan?.label ?? entry.planId,
      currentMonthlyCost: entry.monthlySpend,
      recommendation,
      monthlySavings,
      annualSavings: monthlySavings * 12,
    });
  }

  const totalCurrentSpend = toolResults.reduce((s, r) => s + r.currentMonthlyCost, 0);
  const optimizedSpend = toolResults.reduce((s, r) => s + r.recommendation.estimatedMonthlyCost, 0);
  const totalMonthlySavings = Math.max(0, totalCurrentSpend - optimizedSpend);
  const totalAnnualSavings = totalMonthlySavings * 12;

  const savingsRatio = totalCurrentSpend > 0 ? totalMonthlySavings / totalCurrentSpend : 0;
  const overallVerdict =
    savingsRatio > 0.2 ? "overspending" : savingsRatio > 0.05 ? "moderate" : "optimal";

  return {
    toolResults,
    totalMonthlySavings,
    totalAnnualSavings,
    totalCurrentSpend,
    optimizedSpend,
    overallVerdict,
    credexRelevant: totalMonthlySavings > 100,
  };
}
