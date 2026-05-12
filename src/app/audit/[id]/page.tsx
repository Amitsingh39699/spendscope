"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import type { AuditResult, ToolAuditResult } from "@/lib/audit-engine";
import type { StoredAudit } from "@/lib/types";

function SavingsBadge({ savings }: { savings: number }) {
  if (savings > 0) return <span className="chip chip-green">↓ ${savings}/mo saved</span>;
  return <span className="chip chip-muted">✓ Optimal</span>;
}

function RecommendationIcon({ type }: { type: string }) {
  const icons: Record<string, string> = {
    downgrade: "↓",
    switch: "⇄",
    credits: "◈",
    optimal: "✓",
  };
  return <>{icons[type] ?? "→"}</>;
}

function ToolCard({ tr }: { tr: ToolAuditResult }) {
  const borderColor =
    tr.monthlySavings > 200 ? "var(--warn)" :
    tr.monthlySavings > 0 ? "var(--gold)" :
    "var(--border)";

  return (
    <div className="card" style={{ borderLeft: `3px solid ${borderColor}`, marginBottom: 16, animation: "fadeUp 0.4s ease forwards" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12, marginBottom: 12 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>{tr.toolName}</h3>
            <SavingsBadge savings={tr.monthlySavings} />
          </div>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 4 }}>
            Current: <span style={{ fontFamily: "var(--font-mono)" }}>{tr.currentPlanLabel}</span> ·{" "}
            <span style={{ fontFamily: "var(--font-mono)" }}>${tr.currentMonthlyCost}/mo</span>
          </p>
        </div>
        {tr.monthlySavings > 0 && (
          <div style={{ textAlign: "right" }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 22, fontWeight: 700, color: "var(--accent)" }}>
              ${tr.monthlySavings}<span style={{ fontSize: 13, color: "var(--text-muted)" }}>/mo</span>
            </div>
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>${tr.annualSavings}/yr</div>
          </div>
        )}
      </div>

      <div style={{ background: "var(--surface-2)", borderRadius: "var(--radius)", padding: "12px 16px", border: "1px solid var(--border)" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
          <span style={{ fontSize: 20, flexShrink: 0, color: tr.monthlySavings > 0 ? "var(--accent)" : "var(--text-muted)" }}>
            <RecommendationIcon type={tr.recommendation.type} />
          </span>
          <div>
            <p style={{ fontWeight: 600, marginBottom: 4 }}>{tr.recommendation.action}</p>
            <p style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.6 }}>{tr.recommendation.reason}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function LeadCapture({ auditId, monthlySavings }: { auditId: string; monthlySavings: number }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) return;
    setLoading(true);
    try {
      await fetch("/api/capture-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ auditId, email, companyName: company, role }),
      });
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div style={{ textAlign: "center", padding: "32px", background: "var(--accent-dim)", border: "1px solid rgba(0,229,160,0.3)", borderRadius: "var(--radius-lg)" }}>
        <div style={{ fontSize: 36, marginBottom: 12 }}>✓</div>
        <h3 style={{ fontWeight: 700, marginBottom: 8 }}>Report sent!</h3>
        <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
          Check your inbox for a copy of this audit.
          {monthlySavings > 500 && " A Credex advisor will reach out to discuss your savings."}
        </p>
      </div>
    );
  }

  return (
    <div className="card" style={{ border: "1px solid var(--accent)", background: "var(--accent-dim)" }}>
      <h3 style={{ fontWeight: 700, marginBottom: 6, fontSize: 20 }}>
        {monthlySavings > 0 ? "Get your report by email" : "Stay informed"}
      </h3>
      <p style={{ color: "var(--text-muted)", fontSize: 14, marginBottom: 20 }}>
        {monthlySavings > 0
          ? `We'll send a copy of this audit and notify you when new optimizations apply to your stack.`
          : `We'll notify you when new savings opportunities appear for your stack.`}
      </p>
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <input
          type="email" placeholder="you@company.com" required
          value={email} onChange={(e) => setEmail(e.target.value)}
        />
        <div className="grid-2">
          <input placeholder="Company name (optional)" value={company} onChange={(e) => setCompany(e.target.value)} />
          <input placeholder="Your role (optional)" value={role} onChange={(e) => setRole(e.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}
          style={{ justifyContent: "center" }}>
          {loading ? "Sending…" : "Send my report →"}
        </button>
      </form>
    </div>
  );
}

function CredexCTA({ monthlySavings }: { monthlySavings: number }) {
  return (
    <div className="card" style={{
      border: "1px solid var(--warn)", background: "var(--warn-dim)",
      display: "flex", flexDirection: "column", gap: 12
    }}>
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        <div style={{ fontSize: 32 }}>◈</div>
        <div>
          <h3 style={{ fontWeight: 700, fontSize: 20, marginBottom: 6 }}>
            Capture the full ${monthlySavings}/mo with Credex
          </h3>
          <p style={{ color: "var(--text-muted)", fontSize: 14, lineHeight: 1.6 }}>
            We source discounted AI infrastructure credits — Cursor, Claude, ChatGPT Enterprise — from companies that overforecast or pivoted.
            Same license, 15–30% less. No catch.
          </p>
        </div>
      </div>
      <a href="https://credex.rocks" target="_blank" rel="noopener noreferrer"
        className="btn btn-warn" style={{ alignSelf: "flex-start" }}>
        Book a Credex consultation →
      </a>
    </div>
  );
}

export default function AuditPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [audit, setAudit] = useState<(StoredAudit & { result: AuditResult }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/audit-summary/${id}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.error) router.push("/");
        else setAudit(data);
      })
      .finally(() => setLoading(false));
  }, [id, router]);

  function copyLink() {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) return (
    <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ width: 40, height: 40, border: "3px solid var(--border)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 1s linear infinite", margin: "0 auto 16px" }} />
        <p style={{ color: "var(--text-muted)" }}>Loading your audit…</p>
      </div>
    </main>
  );

  if (!audit) return null;

  const { result, aiSummary } = audit;
  const showCredex = result.totalMonthlySavings > 500;

  return (
    <main>
      {/* NAV */}
      <nav style={{ borderBottom: "1px solid var(--border)", padding: "16px 0" }}>
        <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <a href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", color: "var(--text)" }}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <rect width="28" height="28" rx="6" fill="var(--accent)" />
              <path d="M7 14h14M14 7v14" stroke="#0a0a0f" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            <span style={{ fontWeight: 800, fontSize: 18, letterSpacing: "-0.03em" }}>SpendScope</span>
          </a>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={copyLink} className="btn btn-ghost" style={{ padding: "8px 16px", fontSize: 13 }}>
              {copied ? "✓ Copied!" : "Share report"}
            </button>
            <a href="/" className="btn btn-ghost" style={{ padding: "8px 16px", fontSize: 13 }}>New audit</a>
          </div>
        </div>
      </nav>

      <div className="container" style={{ maxWidth: 820, paddingTop: 48, paddingBottom: 100 }}>

        {/* HERO SAVINGS */}
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          {result.overallVerdict === "optimal" ? (
            <>
              <div className="chip chip-green" style={{ margin: "0 auto 16px", display: "inline-flex", fontSize: 14 }}>✓ You&apos;re spending well</div>
              <h1 style={{ fontSize: "clamp(32px, 5vw, 56px)", fontWeight: 800, letterSpacing: "-0.04em" }}>
                Your AI stack is<br /><span style={{ color: "var(--accent)" }}>optimized.</span>
              </h1>
            </>
          ) : (
            <>
              <div className={`chip ${result.overallVerdict === "overspending" ? "chip-orange" : "chip-gold"}`}
                style={{ margin: "0 auto 16px", display: "inline-flex", fontSize: 14 }}>
                {result.overallVerdict === "overspending" ? "⚠ Significant overspend found" : "Savings opportunity"}
              </div>
              <h1 style={{ fontSize: "clamp(32px, 5vw, 56px)", fontWeight: 800, letterSpacing: "-0.04em", marginBottom: 8 }}>
                You could save
              </h1>
              <div style={{ fontSize: "clamp(48px, 8vw, 96px)", fontWeight: 800, color: "var(--accent)", letterSpacing: "-0.05em", lineHeight: 1 }}>
                ${result.totalMonthlySavings.toLocaleString()}
              </div>
              <div style={{ fontSize: 18, color: "var(--text-muted)", marginTop: 8 }}>
                per month · <span style={{ color: "var(--text)", fontWeight: 600 }}>${result.totalAnnualSavings.toLocaleString()}/year</span>
              </div>
            </>
          )}
        </div>

        {/* SUMMARY STATS */}
        <div className="grid-3" style={{ marginBottom: 40 }}>
          {[
            { label: "Current spend", value: `$${result.totalCurrentSpend.toLocaleString()}/mo`, color: "var(--text)" },
            { label: "Optimized spend", value: `$${result.optimizedSpend.toLocaleString()}/mo`, color: "var(--accent)" },
            { label: "Tools audited", value: result.toolResults.length.toString(), color: "var(--text)" },
          ].map((s) => (
            <div key={s.label} className="card" style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: s.color, fontFamily: "var(--font-mono)" }}>{s.value}</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* AI SUMMARY */}
        <div className="card" style={{ marginBottom: 32, borderLeft: "3px solid var(--accent)" }}>
          <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
            <div style={{ background: "var(--accent)", borderRadius: 6, padding: "6px 10px", fontSize: 11, fontWeight: 700, color: "#0a0a0f", flexShrink: 0, textTransform: "uppercase", letterSpacing: "0.05em" }}>
              AI Analysis
            </div>
            <p style={{ color: "var(--text)", lineHeight: 1.7, fontSize: 15 }}>{aiSummary}</p>
          </div>
        </div>

        {/* CREDEX CTA (high savings) */}
        {showCredex && <div style={{ marginBottom: 32 }}><CredexCTA monthlySavings={result.totalMonthlySavings} /></div>}

        {/* TOOL BREAKDOWN */}
        <h2 style={{ fontWeight: 800, fontSize: 22, marginBottom: 20, letterSpacing: "-0.02em" }}>
          Per-tool breakdown
        </h2>
        {result.toolResults
          .sort((a, b) => b.monthlySavings - a.monthlySavings)
          .map((tr) => <ToolCard key={tr.toolId} tr={tr} />)}

        {/* CREDEX CTA (moderate savings) */}
        {!showCredex && result.totalMonthlySavings > 100 && (
          <div style={{ marginTop: 32, marginBottom: 32 }}>
            <CredexCTA monthlySavings={result.totalMonthlySavings} />
          </div>
        )}

        <div className="divider" />

        {/* LEAD CAPTURE */}
        <LeadCapture auditId={id} monthlySavings={result.totalMonthlySavings} />

        {/* SHARE */}
        <div style={{ marginTop: 32, padding: "20px 24px", background: "var(--surface-2)", borderRadius: "var(--radius-lg)", border: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div>
            <p style={{ fontWeight: 600, marginBottom: 4 }}>Share this audit</p>
            <p style={{ color: "var(--text-muted)", fontSize: 13 }}>
              Public link — company name and email are not shown.
            </p>
          </div>
          <button onClick={copyLink} className="btn btn-ghost">
            {copied ? "✓ Link copied!" : "Copy link"}
          </button>
        </div>

        <p style={{ textAlign: "center", marginTop: 32, fontSize: 13, color: "var(--text-muted)" }}>
          Pricing verified May 2026 · <a href="/" style={{ color: "var(--accent)" }}>Run a new audit</a>
        </p>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </main>
  );
}
