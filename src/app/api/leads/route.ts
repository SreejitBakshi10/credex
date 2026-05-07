import { NextResponse } from "next/server";
import { checkRateLimit, requestIp } from "@/lib/rate-limit";
import { sendAuditEmail } from "@/lib/email";
import { getAudit, saveLead } from "@/lib/storage";

export const runtime = "nodejs";

interface LeadRequestBody {
  auditId: string;
  email: string;
  companyName?: string;
  role?: string;
  teamSize?: number;
  shareUrl: string;
  website?: string;
}

export async function POST(request: Request) {
  const ip = requestIp(request.headers);
  const rateLimit = checkRateLimit(`lead:${ip}`);
  if (!rateLimit.allowed) {
    return NextResponse.json({ error: "Too many requests. Try again shortly." }, { status: 429 });
  }

  const body = (await request.json()) as LeadRequestBody;

  if (body.website) {
    return NextResponse.json({ ok: true, trapped: true });
  }

  if (!body.email || !body.email.includes("@")) {
    return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
  }

  const auditRecord = await getAudit(body.auditId);
  if (!auditRecord) {
    return NextResponse.json({ error: "Audit not found." }, { status: 404 });
  }

  const highSavings = auditRecord.audit.totals.monthlySavings > 500;
  const createdAt = new Date().toISOString();
  await saveLead({
    auditId: body.auditId,
    email: body.email,
    companyName: body.companyName,
    role: body.role,
    teamSize: body.teamSize,
    monthlySavings: auditRecord.audit.totals.monthlySavings,
    highSavings,
    createdAt
  });

  const email = await sendAuditEmail({
    email: body.email,
    auditId: body.auditId,
    audit: auditRecord.audit,
    shareUrl: body.shareUrl,
    highSavings
  });

  return NextResponse.json({ ok: true, email });
}
