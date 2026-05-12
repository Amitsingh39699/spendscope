// src/app/api/audit-summary/[id]/route.ts

import { NextResponse } from "next/server";
import { getAudit } from "@/lib/storage";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const audit = await getAudit(params.id);
  if (!audit) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Strip PII for public endpoint
  const publicAudit = {
    id: audit.id,
    input: {
      tools: audit.input.tools,
      teamSize: audit.input.teamSize,
      useCase: audit.input.useCase,
    },
    result: audit.result,
    aiSummary: audit.aiSummary,
    createdAt: audit.createdAt,
  };

  return NextResponse.json(publicAudit);
}
