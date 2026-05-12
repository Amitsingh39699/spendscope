// src/app/api/audit/route.ts

import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { runAudit, type AuditInput } from "@/lib/audit-engine";
import { generateAISummary } from "@/lib/ai-summary";
import { saveAudit } from "@/lib/storage";

// Basic rate limiting (in-memory, resets on cold start)
const rateLimitMap = new Map<string, number[]>();
const RATE_LIMIT = 10;
const WINDOW_MS = 60 * 1000;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (rateLimitMap.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  rateLimitMap.set(ip, hits);
  return hits.length > RATE_LIMIT;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  // Basic validation
  const input = body as AuditInput;
  if (!input.tools || !Array.isArray(input.tools) || input.tools.length === 0) {
    return NextResponse.json({ error: "No tools provided" }, { status: 400 });
  }
  if (!input.teamSize || input.teamSize < 1) {
    return NextResponse.json({ error: "Invalid team size" }, { status: 400 });
  }

  // Honeypot check — field must be absent/empty
  const raw = body as Record<string, unknown>;
  if (raw.website && typeof raw.website === "string" && raw.website.length > 0) {
    // Silently succeed (bot trap)
    return NextResponse.json({ id: uuidv4() });
  }

  const result = runAudit(input);
  const aiSummary = await generateAISummary(input, result);
  const id = uuidv4();

  await saveAudit({
    id,
    input,
    result,
    aiSummary,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ id, result, aiSummary });
}
