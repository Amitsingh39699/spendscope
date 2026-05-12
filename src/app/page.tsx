"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { TOOLS, type ToolId, type UseCase } from "@/lib/pricing";

const TOOL_IDS = Object.keys(TOOLS) as ToolId[];

interface ToolRow {
  toolId: ToolId;
  planId: string;
  seats: number;
  monthlySpend: number;
}

const STORAGE_KEY = "spendscope_form_v1";

function defaultRow(toolId: ToolId): ToolRow {
  const tool = TOOLS[toolId];
  const plan = tool.plans[0];
  return { toolId, planId: plan.id, seats: 1, monthlySpend: plan.pricePerSeat };
}

export default function HomePage() {
  const router = useRouter();
  const [rows, setRows] = useState<ToolRow[]>([defaultRow("cursor")]);
  const [teamSize, setTeamSize] = useState(5);
  const [useCase, setUseCase] = useState<UseCase>("coding");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);

  // Persist form state
  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const { rows: r, teamSize: t, useCase: u } = JSON.parse(saved);
        if (r) setRows(r);
        if (t) setTeamSize(t);
        if (u) setUseCase(u);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ rows, teamSize, useCase }));
    } catch {}
  }, [rows, teamSize, useCase, mounted]);

  function addTool() {
    const used = new Set(rows.map((r) => r.toolId));
    const next = TOOL_IDS.find((id) => !used.has(id));
    if (next) setRows([...rows, defaultRow(next)]);
  }

  function removeRow(i: number) {
    setRows(rows.filter((_, idx) => idx !== i));
  }

  function updateRow(i: number, patch: Partial<ToolRow>) {
    setRows(rows.map((r, idx) => {
      if (idx !== i) return r;
      const updated = { ...r, ...patch };
      // Auto-calc spend when plan or seats change
      if (patch.planId !== undefined || patch.seats !== undefined) {
        const plan = TOOLS[updated.toolId].plans.find((p) => p.id === updated.planId);
        if (plan && plan.pricePerSeat > 0) {
          updated.monthlySpend = plan.pricePerSeat * updated.seats;
        }
      }
      return updated;
    }));
  }

  function swapTool(i: number, newToolId: ToolId) {
    const newRow = defaultRow(newToolId);
    setRows(rows.map((r, idx) => (idx === i ? newRow : r)));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rows.length === 0) { setError("Add at least one tool."); return; }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tools: rows.map((r) => ({
            toolId: r.toolId,
            planId: r.planId,
            seats: r.seats,
            monthlySpend: r.monthlySpend,
          })),
          teamSize,
          useCase,
          website: "", // honeypot — must stay empty
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Audit failed");
      router.push(`/audit/${data.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
      setLoading(false);
    }
  }

  const totalSpend = rows.reduce((s, r) => s + r.monthlySpend, 0);

  return (
    <main>
      {/* ── NAV ── */}
      <nav style={{ borderBottom: "1px solid var(--border)", padding: "16px 0" }}>
        <div className="container" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <rect width="28" height="28" rx="6" fill="var(--accent)" />
              <path d="M7 14h14M14 7v14" stroke="#0a0a0f" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
            <span style={{ fontWeight: 800, fontSize: 18, letterSpacing: "-0.03em" }}>SpendScope</span>
            <span className="chip chip-muted" style={{ marginLeft: 4 }}>by Credex</span>
          </div>
          <a href="https://credex.rocks" target="_blank" rel="noopener noreferrer"
            className="btn btn-ghost" style={{ padding: "8px 16px", fontSize: 13 }}>
            Buy credits →
          </a>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section style={{ padding: "80px 0 60px", textAlign: "center" }}>
        <div className="container">
          <div className="chip chip-green" style={{ margin: "0 auto 20px", display: "inline-flex" }}>
            <span>●</span> Free — no login required
          </div>
          <h1 style={{ fontSize: "clamp(38px, 6vw, 72px)", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.05, marginBottom: 20 }}>
            Stop guessing what<br />
            <span style={{ color: "var(--accent)" }}>AI tools cost your team.</span>
          </h1>
          <p style={{ fontSize: 20, color: "var(--text-muted)", maxWidth: 560, margin: "0 auto 40px", lineHeight: 1.6 }}>
            Input your stack. Get an instant audit — where you&apos;re overspending,
            what to switch, and how much you&apos;ll save. Built by Credex.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <div className="chip chip-muted">↓ 60-second audit below</div>
            <div className="chip chip-muted">Cursor · Copilot · Claude · ChatGPT · Gemini</div>
          </div>
        </div>
      </section>

      {/* ── FORM ── */}
      <section style={{ paddingBottom: 100 }}>
        <div className="container" style={{ maxWidth: 780 }}>
          <form onSubmit={handleSubmit}>
            {/* Team context */}
            <div className="card" style={{ marginBottom: 20 }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                Team context
              </h2>
              <div className="grid-2">
                <div>
                  <label>Team size</label>
                  <input
                    type="number" min={1} max={10000}
                    value={teamSize}
                    onChange={(e) => setTeamSize(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label>Primary use case</label>
                  <select value={useCase} onChange={(e) => setUseCase(e.target.value as UseCase)}>
                    <option value="coding">Coding / Engineering</option>
                    <option value="writing">Writing / Content</option>
                    <option value="data">Data / Analysis</option>
                    <option value="research">Research</option>
                    <option value="mixed">Mixed</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Tool rows */}
            <div className="card" style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Your AI tools
                </h2>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--text-muted)" }}>
                  Total: <span style={{ color: "var(--text)", fontWeight: 600 }}>${totalSpend.toLocaleString()}/mo</span>
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {rows.map((row, i) => {
                  const tool = TOOLS[row.toolId];
                  const usedIds = new Set(rows.map((r, ri) => ri !== i ? r.toolId : null));
                  return (
                    <div key={i} style={{
                      display: "grid", gridTemplateColumns: "2fr 1.5fr 80px 100px 36px",
                      gap: 10, alignItems: "end",
                      padding: "16px", background: "var(--surface-2)",
                      borderRadius: "var(--radius)", border: "1px solid var(--border)"
                    }}>
                      <div>
                        <label>Tool</label>
                        <select value={row.toolId} onChange={(e) => swapTool(i, e.target.value as ToolId)}>
                          {TOOL_IDS.map((id) => (
                            <option key={id} value={id} disabled={usedIds.has(id)}>
                              {TOOLS[id].name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label>Plan</label>
                        <select value={row.planId} onChange={(e) => updateRow(i, { planId: e.target.value })}>
                          {tool.plans.map((p) => (
                            <option key={p.id} value={p.id}>{p.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label>Seats</label>
                        <input
                          type="number" min={1} max={10000}
                          value={row.seats}
                          onChange={(e) => updateRow(i, { seats: Number(e.target.value) })}
                        />
                      </div>
                      <div>
                        <label>$/month</label>
                        <input
                          type="number" min={0}
                          value={row.monthlySpend}
                          onChange={(e) => updateRow(i, { monthlySpend: Number(e.target.value) })}
                        />
                      </div>
                      <div style={{ display: "flex", alignItems: "flex-end" }}>
                        <button type="button" onClick={() => removeRow(i)}
                          disabled={rows.length === 1}
                          style={{
                            background: "none", border: "1px solid var(--border)", borderRadius: 6,
                            color: "var(--text-muted)", cursor: "pointer", width: 36, height: 40,
                            fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center",
                            opacity: rows.length === 1 ? 0.3 : 1,
                          }}>×</button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={addTool}
                disabled={rows.length >= TOOL_IDS.length}
                style={{
                  marginTop: 12, width: "100%", padding: "10px",
                  background: "none", border: "1px dashed var(--border-light)",
                  borderRadius: "var(--radius)", color: "var(--text-muted)",
                  cursor: "pointer", fontFamily: "var(--font-display)", fontSize: 14,
                  transition: "all 0.2s",
                }}
                onMouseOver={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--accent)";
                  (e.currentTarget as HTMLButtonElement).style.color = "var(--accent)";
                }}
                onMouseOut={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.borderColor = "var(--border-light)";
                  (e.currentTarget as HTMLButtonElement).style.color = "var(--text-muted)";
                }}
              >
                + Add another tool
              </button>
            </div>

            {/* Honeypot */}
            <input name="website" type="text" style={{ display: "none" }} tabIndex={-1} autoComplete="off" />

            {error && (
              <div style={{ marginBottom: 16, padding: "12px 16px", background: "var(--warn-dim)", border: "1px solid rgba(255,107,53,0.3)", borderRadius: "var(--radius)", color: "var(--warn)", fontSize: 14 }}>
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary" disabled={loading}
              style={{ width: "100%", justifyContent: "center", padding: "16px", fontSize: 16, animation: "pulse-glow 3s ease-in-out infinite" }}>
              {loading ? (
                <>
                  <span style={{ display: "inline-block", animation: "spin 1s linear infinite", borderRadius: "50%", border: "2px solid currentColor", borderTopColor: "transparent", width: 16, height: 16 }} />
                  Running audit…
                </>
              ) : "Run my free audit →"}
            </button>
            <p style={{ textAlign: "center", fontSize: 12, color: "var(--text-muted)", marginTop: 10 }}>
              No account needed. Email captured only after you see results.
            </p>
          </form>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: "1px solid var(--border)", padding: "32px 0", textAlign: "center" }}>
        <div className="container">
          <p style={{ color: "var(--text-muted)", fontSize: 13 }}>
            Built by <a href="https://credex.rocks" style={{ color: "var(--accent)", textDecoration: "none" }}>Credex</a> ·
            Discounted AI infrastructure credits for startups ·{" "}
            <span style={{ fontFamily: "var(--font-mono)" }}>credex.rocks</span>
          </p>
        </div>
      </footer>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </main>
  );
}
