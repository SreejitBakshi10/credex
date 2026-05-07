import type { AuditResult } from "./audit";

interface AuditEmailInput {
  email: string;
  auditId: string;
  audit: AuditResult;
  shareUrl: string;
  highSavings: boolean;
}

export async function sendAuditEmail(input: AuditEmailInput): Promise<{ sent: boolean; provider: "resend" | "none" }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;

  if (!apiKey || !from) {
    return { sent: false, provider: "none" };
  }

  const subject =
    input.audit.totals.monthlySavings > 0
      ? `Your AI spend audit found ${money(input.audit.totals.monthlySavings)}/mo in savings`
      : "Your AI spend audit is ready";

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      from,
      to: [input.email],
      subject,
      html: renderEmail(input)
    })
  });

  if (!response.ok) {
    throw new Error(`Resend failed: ${response.status}`);
  }

  return { sent: true, provider: "resend" };
}

function renderEmail(input: AuditEmailInput): string {
  const consultation = input.highSavings
    ? "<p>Your savings opportunity is large enough that Credex should be able to help evaluate discounted credits and procurement options.</p>"
    : "<p>Your stack is close to efficient. We'll notify you when pricing or credit opportunities change enough to matter.</p>";

  return `<div style="font-family:Inter,Arial,sans-serif;line-height:1.5;color:#12201d">
    <h1>Your AI Spend Audit</h1>
    <p>Total current spend: <strong>${money(input.audit.totals.currentMonthlySpend)}/mo</strong></p>
    <p>Potential savings: <strong>${money(input.audit.totals.monthlySavings)}/mo</strong> (${money(input.audit.totals.annualSavings)}/yr)</p>
    <p>${escapeHtml(input.audit.summary)}</p>
    ${consultation}
    <p><a href="${input.shareUrl}">Open your shareable report</a></p>
  </div>`;
}

function money(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
