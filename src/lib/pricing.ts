// src/lib/pricing.ts
// Pricing verified as of 2026-05-08. Sources documented in PRICING_DATA.md

export type ToolId =
  | "cursor"
  | "github_copilot"
  | "claude"
  | "chatgpt"
  | "anthropic_api"
  | "openai_api"
  | "gemini"
  | "windsurf";

export type UseCase = "coding" | "writing" | "data" | "research" | "mixed";

export interface Plan {
  id: string;
  label: string;
  pricePerSeat: number; // USD/month
  minSeats?: number;
  maxSeats?: number; // undefined = unlimited
  notes?: string;
}

export interface ToolDefinition {
  id: ToolId;
  name: string;
  category: "coding" | "general" | "api";
  plans: Plan[];
  bestFor: UseCase[];
}

export const TOOLS: Record<ToolId, ToolDefinition> = {
  cursor: {
    id: "cursor",
    name: "Cursor",
    category: "coding",
    bestFor: ["coding"],
    plans: [
      { id: "hobby", label: "Hobby", pricePerSeat: 0 },
      { id: "pro", label: "Pro", pricePerSeat: 20 },
      { id: "business", label: "Business", pricePerSeat: 40 },
      { id: "enterprise", label: "Enterprise", pricePerSeat: 100, notes: "Estimate — contact sales" },
    ],
  },
  github_copilot: {
    id: "github_copilot",
    name: "GitHub Copilot",
    category: "coding",
    bestFor: ["coding"],
    plans: [
      { id: "individual", label: "Individual", pricePerSeat: 10 },
      { id: "business", label: "Business", pricePerSeat: 19 },
      { id: "enterprise", label: "Enterprise", pricePerSeat: 39 },
    ],
  },
  claude: {
    id: "claude",
    name: "Claude",
    category: "general",
    bestFor: ["writing", "research", "mixed", "coding"],
    plans: [
      { id: "free", label: "Free", pricePerSeat: 0 },
      { id: "pro", label: "Pro", pricePerSeat: 20 },
      { id: "max_5", label: "Max (5x)", pricePerSeat: 100 },
      { id: "max_20", label: "Max (20x)", pricePerSeat: 200 },
      { id: "team", label: "Team", pricePerSeat: 30, minSeats: 5 },
      { id: "enterprise", label: "Enterprise", pricePerSeat: 60, notes: "Estimate — contact sales" },
      { id: "api", label: "API Direct", pricePerSeat: 0, notes: "Usage-based" },
    ],
  },
  chatgpt: {
    id: "chatgpt",
    name: "ChatGPT",
    category: "general",
    bestFor: ["writing", "research", "mixed"],
    plans: [
      { id: "free", label: "Free", pricePerSeat: 0 },
      { id: "plus", label: "Plus", pricePerSeat: 20 },
      { id: "team", label: "Team", pricePerSeat: 30, minSeats: 2 },
      { id: "enterprise", label: "Enterprise", pricePerSeat: 60, notes: "Estimate — contact sales" },
      { id: "api", label: "API Direct", pricePerSeat: 0, notes: "Usage-based" },
    ],
  },
  anthropic_api: {
    id: "anthropic_api",
    name: "Anthropic API",
    category: "api",
    bestFor: ["coding", "mixed"],
    plans: [{ id: "usage", label: "Usage-based", pricePerSeat: 0, notes: "Pay per token" }],
  },
  openai_api: {
    id: "openai_api",
    name: "OpenAI API",
    category: "api",
    bestFor: ["coding", "mixed"],
    plans: [{ id: "usage", label: "Usage-based", pricePerSeat: 0, notes: "Pay per token" }],
  },
  gemini: {
    id: "gemini",
    name: "Gemini",
    category: "general",
    bestFor: ["research", "data", "mixed"],
    plans: [
      { id: "free", label: "Free", pricePerSeat: 0 },
      { id: "advanced", label: "Advanced (1.5 Pro)", pricePerSeat: 19.99 },
      { id: "business", label: "Business", pricePerSeat: 24 },
      { id: "api", label: "API Direct", pricePerSeat: 0, notes: "Usage-based" },
    ],
  },
  windsurf: {
    id: "windsurf",
    name: "Windsurf",
    category: "coding",
    bestFor: ["coding"],
    plans: [
      { id: "free", label: "Free", pricePerSeat: 0 },
      { id: "pro", label: "Pro", pricePerSeat: 15 },
      { id: "teams", label: "Teams", pricePerSeat: 35 },
    ],
  },
};
