// src/lib/storage.ts
// Uses Supabase when env vars are present; falls back to in-memory for demo/dev.

import type { StoredAudit } from "./types";

// In-memory store for demo deployments without Supabase
const memoryStore: Map<string, StoredAudit> = new Map();

async function getSupabase() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) return null;
  const { createClient } = await import("@supabase/supabase-js");
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY);
}

export async function saveAudit(audit: StoredAudit): Promise<void> {
  const supabase = await getSupabase();
  if (supabase) {
    const { error } = await supabase.from("audits").insert({
      id: audit.id,
      input: audit.input,
      result: audit.result,
      ai_summary: audit.aiSummary,
      created_at: audit.createdAt,
    });
    if (error) throw new Error(`Supabase insert failed: ${error.message}`);
  } else {
    memoryStore.set(audit.id, audit);
  }
}

export async function getAudit(id: string): Promise<StoredAudit | null> {
  const supabase = await getSupabase();
  if (supabase) {
    const { data, error } = await supabase
      .from("audits")
      .select("*")
      .eq("id", id)
      .single();
    if (error || !data) return null;
    return {
      id: data.id,
      input: data.input,
      result: data.result,
      aiSummary: data.ai_summary,
      createdAt: data.created_at,
    };
  }
  return memoryStore.get(id) ?? null;
}

export async function saveLead(payload: {
  auditId: string;
  email: string;
  companyName?: string;
  role?: string;
}): Promise<void> {
  const supabase = await getSupabase();
  if (supabase) {
    const { error } = await supabase.from("leads").insert(payload);
    if (error) throw new Error(`Supabase lead insert failed: ${error.message}`);
  }
  // In memory mode: just log (no PII stored without Supabase)
  console.log("[lead captured]", payload.email, payload.auditId);
}
