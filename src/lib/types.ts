// src/lib/types.ts

import type { AuditInput, AuditResult } from "./audit-engine";

export interface StoredAudit {
  id: string;
  input: AuditInput;
  result: AuditResult;
  aiSummary: string;
  createdAt: string;
  // private fields (never in public URL)
  email?: string;
  companyName?: string;
  role?: string;
}

export interface LeadCapturePayload {
  auditId: string;
  email: string;
  companyName?: string;
  role?: string;
  teamSize?: number;
}
