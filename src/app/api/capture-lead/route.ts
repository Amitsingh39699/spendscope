// src/app/api/capture-lead/route.ts

import { NextResponse } from "next/server";
import { saveLead } from "@/lib/storage";
import { getAudit } from "@/lib/storage";

async function sendConfirmationEmail(email: string, auditId: string, monthlySavings: number) {
  if (!process.env.RESEND_API_KEY) return;
  try {
    const { Resend } = await import("resend");
    const resend = new Resend(process.env.RESEND_API_KEY);
    const isHighSavings = monthlySavings > 500;

    await resend.emails.send({
      from: "audit@credex.rocks",
      to: email,
      subject: `Your AI Spend Audit — $${monthlySavings}/mo identified`,
      html: `
        <h2>Your AI Spend Audit is ready</h2>
        <p>We identified <strong>$${monthlySavings}/month</strong> ($${monthlySavings * 12}/year) in potential savings.</p>
        <p><a href="https://credex-audit.vercel.app/audit/${auditId}">View your full report →</a></p>
        ${isHighSavings ? `<p><strong>Because your savings opportunity is significant ($${monthlySavings}/mo+), a Credex advisor will reach out to discuss how we can help you capture these savings through discounted AI credits.</strong></p>` : ""}
        <hr/>
        <p>Credex sells discounted AI infrastructure credits sourced from companies that overforecast or pivoted. <a href="https://credex.rocks">Learn more</a></p>
      `,
    });
  } catch (err) {
    console.error("[email failed]", err);
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { auditId, email, companyName, role } = body as {
    auditId: string;
    email: string;
    companyName?: string;
    role?: string;
  };

  if (!auditId || !email || !email.includes("@")) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const audit = await getAudit(auditId);
  if (!audit) {
    return NextResponse.json({ error: "Audit not found" }, { status: 404 });
  }

  await saveLead({ auditId, email, companyName, role });
  await sendConfirmationEmail(email, auditId, audit.result.totalMonthlySavings);

  return NextResponse.json({ ok: true });
}
