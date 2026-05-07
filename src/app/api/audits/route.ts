import { NextResponse } from "next/server";
import { runAudit, type AuditInput } from "@/lib/audit";
import { generatePersonalizedSummary } from "@/lib/summary";
import { saveAudit } from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const input = (await request.json()) as AuditInput;
    const id = crypto.randomUUID().slice(0, 12);
    const createdAt = new Date().toISOString();
    const audit = runAudit(input);
    const summary = await generatePersonalizedSummary(audit.input, audit);
    const completedAudit = {
      ...audit,
      id,
      createdAt,
      summary: summary.summary,
      summarySource: summary.source
    };

    await saveAudit({ id, createdAt, audit: completedAudit });

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
    return NextResponse.json({
      audit: completedAudit,
      shareUrl: `${baseUrl.replace(/\/$/, "")}/a/${id}`,
      consultationUrl: process.env.NEXT_PUBLIC_CREDEX_CALENDAR_URL || "https://cal.com/credex/ai-spend-audit"
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to run audit" },
      { status: 400 }
    );
  }
}
