import { formatMoney, type AuditResult } from "@/lib/audit";

interface AuditReportProps {
  audit: AuditResult;
  shareUrl?: string;
  compact?: boolean;
}

export function AuditReport({ audit, shareUrl, compact = false }: AuditReportProps) {
  const highestSpend = Math.max(...audit.tools.map((tool) => tool.currentSpend), 1);
  const isHighSavings = audit.totals.monthlySavings > 500;
  const isOptimized = audit.totals.monthlySavings < 100;

  return (
    <section className={compact ? "report compact" : "report"} aria-live="polite">
      <div className="report-hero">
        <div>
          <p className="eyebrow">Audit result</p>
          <h2>{isOptimized ? "You're spending well" : `${formatMoney(audit.totals.monthlySavings)}/mo savings`}</h2>
          <p className="hero-copy">
            {isOptimized
              ? "No forced savings. The stack is close to efficient, so the next best move is monitoring pricing changes."
              : `${formatMoney(audit.totals.annualSavings)} annualized opportunity across ${audit.tools.length} line items.`}
          </p>
        </div>
        <div className="hero-metrics" aria-label="Audit totals">
          <div>
            <span>Current</span>
            <strong>{formatMoney(audit.totals.currentMonthlySpend)}</strong>
          </div>
          <div>
            <span>Savings rate</span>
            <strong>{Math.round(audit.totals.savingsRate * 100)}%</strong>
          </div>
        </div>
      </div>

      <div className="summary-panel">
        <p>{audit.summary}</p>
        <span>{audit.summarySource === "fallback" ? "Templated fallback summary" : `Generated with ${audit.summarySource}`}</span>
      </div>

      <div className={`credex-callout ${isHighSavings ? "prominent" : ""}`}>
        <div>
          <p className="eyebrow">{isHighSavings ? "Credex fit" : "Optimization watch"}</p>
          <h3>{isHighSavings ? "Discounted credits should be in the next conversation" : "Keep the audit warm"}</h3>
          <p>
            {isHighSavings
              ? "The savings signal is large enough to combine plan cleanup with Credex credit sourcing, especially for API and team-plan spend that stays retail after right-sizing."
              : "Capture the report and revisit when vendors change pricing, usage grows, or the team adds seats."}
          </p>
        </div>
        {shareUrl ? (
          <a className="button secondary" href={shareUrl}>
            Public report
          </a>
        ) : null}
      </div>

      <div className="benchmark">
        <div>
          <p className="eyebrow">Benchmark</p>
          <strong>{formatMoney(audit.benchmark.spendPerDeveloper)} per developer</strong>
          <p>{audit.benchmark.message}</p>
        </div>
        <div className="benchmark-bars" aria-hidden="true">
          <span style={{ width: `${Math.min(100, (audit.benchmark.spendPerDeveloper / Math.max(audit.benchmark.peerMedian * 1.8, 1)) * 100)}%` }} />
          <span style={{ width: `${Math.min(100, (audit.benchmark.peerMedian / Math.max(audit.benchmark.peerMedian * 1.8, 1)) * 100)}%` }} />
        </div>
      </div>

      <div className="breakdown">
        {audit.tools.map((tool) => (
          <article className="tool-result" key={tool.id}>
            <div className="tool-result-header">
              <div>
                <h3>{tool.toolName}</h3>
                <p>{tool.planName}</p>
              </div>
              <strong>{formatMoney(tool.monthlySavings)}/mo</strong>
            </div>
            <div className="spend-bar" aria-hidden="true">
              <span className="current" style={{ width: `${Math.max(8, (tool.currentSpend / highestSpend) * 100)}%` }} />
              <span className="savings" style={{ width: `${Math.max(0, (tool.monthlySavings / highestSpend) * 100)}%` }} />
            </div>
            <dl className="tool-math">
              <div>
                <dt>Current</dt>
                <dd>{formatMoney(tool.currentSpend)}</dd>
              </div>
              <div>
                <dt>Action</dt>
                <dd>{tool.recommendedAction}</dd>
              </div>
              <div>
                <dt>Reason</dt>
                <dd>{tool.reason}</dd>
              </div>
              <div>
                <dt>Math</dt>
                <dd>{tool.supportingMath}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}
