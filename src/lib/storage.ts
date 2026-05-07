import type { AuditResult } from "./audit";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

export interface PublicAuditRecord {
  id: string;
  createdAt: string;
  audit: AuditResult;
}

export interface LeadRecord {
  auditId: string;
  email: string;
  companyName?: string;
  role?: string;
  teamSize?: number;
  monthlySavings: number;
  highSavings: boolean;
  createdAt: string;
}

const memoryAudits = new Map<string, PublicAuditRecord>();
const memoryLeads: LeadRecord[] = [];

export async function saveAudit(record: PublicAuditRecord): Promise<void> {
  const supabase = supabaseConfig();
  if (!supabase) {
    const publicRecord = stripPrivateAudit(record);
    memoryAudits.set(record.id, publicRecord);
    await writeLocalAudits(memoryAudits);
    return;
  }

  const response = await fetch(`${supabase.url}/rest/v1/audits`, {
    method: "POST",
    headers: supabaseHeaders(supabase.key, { Prefer: "return=minimal" }),
    body: JSON.stringify({
      id: record.id,
      created_at: record.createdAt,
      public_snapshot: stripPrivateAudit(record)
    })
  });

  if (!response.ok) {
    throw new Error(`Supabase audit insert failed: ${response.status}`);
  }
}

export async function getAudit(id: string): Promise<PublicAuditRecord | null> {
  const supabase = supabaseConfig();
  if (!supabase) {
    const memoryRecord = memoryAudits.get(id);
    if (memoryRecord) {
      return memoryRecord;
    }
    const audits = await readLocalAudits();
    for (const record of audits.values()) {
      memoryAudits.set(record.id, record);
    }
    return audits.get(id) ?? null;
  }

  const response = await fetch(
    `${supabase.url}/rest/v1/audits?id=eq.${encodeURIComponent(id)}&select=id,created_at,public_snapshot&limit=1`,
    { headers: supabaseHeaders(supabase.key) }
  );

  if (!response.ok) {
    throw new Error(`Supabase audit lookup failed: ${response.status}`);
  }

  const rows = (await response.json()) as Array<{
    id: string;
    created_at: string;
    public_snapshot: PublicAuditRecord;
  }>;

  const row = rows[0];
  return row?.public_snapshot ?? null;
}

export async function saveLead(record: LeadRecord): Promise<void> {
  const supabase = supabaseConfig();
  if (!supabase) {
    memoryLeads.push(record);
    await writeLocalLeads(memoryLeads);
    return;
  }

  const response = await fetch(`${supabase.url}/rest/v1/leads`, {
    method: "POST",
    headers: supabaseHeaders(supabase.key, { Prefer: "return=minimal" }),
    body: JSON.stringify({
      audit_id: record.auditId,
      email: record.email,
      company_name: record.companyName || null,
      role: record.role || null,
      team_size: record.teamSize || null,
      monthly_savings: record.monthlySavings,
      high_savings: record.highSavings,
      created_at: record.createdAt
    })
  });

  if (!response.ok) {
    throw new Error(`Supabase lead insert failed: ${response.status}`);
  }
}

export function redactAuditForPublic(audit: AuditResult): AuditResult {
  return {
    ...audit,
    input: {
      ...audit.input,
      tools: audit.input.tools.map((line) => ({ ...line }))
    }
  };
}

function stripPrivateAudit(record: PublicAuditRecord): PublicAuditRecord {
  return {
    id: record.id,
    createdAt: record.createdAt,
    audit: redactAuditForPublic(record.audit)
  };
}

function supabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return null;
  }
  return { url: url.replace(/\/$/, ""), key };
}

function supabaseHeaders(key: string, extra: Record<string, string> = {}): HeadersInit {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    ...extra
  };
}

async function readLocalAudits(): Promise<Map<string, PublicAuditRecord>> {
  const rows = await readLocalJson<PublicAuditRecord[]>("audits.json", []);
  return new Map(rows.map((row) => [row.id, row]));
}

async function writeLocalAudits(records: Map<string, PublicAuditRecord>): Promise<void> {
  await writeLocalJson("audits.json", [...records.values()]);
}

async function writeLocalLeads(records: LeadRecord[]): Promise<void> {
  await writeLocalJson("leads.json", records);
}

async function readLocalJson<T>(fileName: string, fallback: T): Promise<T> {
  try {
    const raw = await readFile(localPath(fileName), "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeLocalJson<T>(fileName: string, value: T): Promise<void> {
  const directory = join(process.cwd(), ".local-data");
  await mkdir(directory, { recursive: true });
  await writeFile(localPath(fileName), `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function localPath(fileName: string): string {
  return join(process.cwd(), ".local-data", fileName);
}
