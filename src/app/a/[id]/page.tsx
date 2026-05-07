import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuditReport } from "@/components/AuditReport";
import { formatMoney } from "@/lib/audit";
import { getAudit } from "@/lib/storage";

interface SharePageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: SharePageProps): Promise<Metadata> {
  const { id } = await params;
  const record = await getAudit(id);
  if (!record) {
    return { title: "Audit not found | Credex AI Spend Audit" };
  }

  const savings = formatMoney(record.audit.totals.monthlySavings);
  const title =
    record.audit.totals.monthlySavings > 0
      ? `${savings}/mo AI spend savings found`
      : "AI spend audit: already efficient";
  const description = `${formatMoney(record.audit.totals.currentMonthlySpend)}/mo current spend, ${formatMoney(record.audit.totals.annualSavings)}/yr annual savings opportunity.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article"
    },
    twitter: {
      card: "summary_large_image",
      title,
      description
    }
  };
}

export default async function SharePage({ params }: SharePageProps) {
  const { id } = await params;
  const record = await getAudit(id);
  if (!record) {
    notFound();
  }

  return (
    <main className="share-shell">
      <header className="share-header">
        <div>
          <p className="eyebrow">Public AI spend report</p>
          <h1>{formatMoney(record.audit.totals.monthlySavings)}/mo savings opportunity</h1>
        </div>
        <Link className="button secondary" href="/">
          Run your audit
        </Link>
      </header>
      <AuditReport audit={record.audit} />
    </main>
  );
}
