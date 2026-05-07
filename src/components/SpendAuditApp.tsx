"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DEFAULT_AUDIT_INPUT,
  TOOL_CATALOG,
  formatMoney,
  getPlan,
  type AuditInput,
  type AuditResult,
  type ToolId,
  type UseCase
} from "@/lib/audit";
import { AuditReport } from "./AuditReport";

const STORAGE_KEY = "credex-ai-spend-audit:v1";

interface AuditResponse {
  audit: AuditResult;
  shareUrl: string;
  consultationUrl: string;
}

const useCases: Array<{ id: UseCase; label: string }> = [
  { id: "coding", label: "Coding" },
  { id: "writing", label: "Writing" },
  { id: "data", label: "Data" },
  { id: "research", label: "Research" },
  { id: "mixed", label: "Mixed" }
];

export function SpendAuditApp() {
  const [input, setInput] = useState<AuditInput>(DEFAULT_AUDIT_INPUT);
  const [response, setResponse] = useState<AuditResponse | null>(null);
  const [status, setStatus] = useState<"idle" | "running" | "saving" | "saved" | "error">("idle");
  const [message, setMessage] = useState("");
  const [lead, setLead] = useState({ email: "", companyName: "", role: "", website: "" });

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return;
    }
    try {
      setInput(JSON.parse(raw) as AuditInput);
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(input));
  }, [input]);

  const currentMonthlySpend = useMemo(
    () => input.tools.reduce((total, tool) => total + Number(tool.monthlySpend || 0), 0),
    [input.tools]
  );

  async function runAudit() {
    setStatus("running");
    setMessage("");
    try {
      const result = await fetch("/api/audits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input)
      });
      const payload = (await result.json()) as AuditResponse | { error: string };
      if (!result.ok || "error" in payload) {
        throw new Error("error" in payload ? payload.error : "Audit failed");
      }
      setResponse(payload);
      setStatus("idle");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Unable to run audit.");
    }
  }

  async function captureLead() {
    if (!response?.audit.id) {
      return;
    }

    setStatus("saving");
    setMessage("");
    try {
      const result = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          auditId: response.audit.id,
          shareUrl: response.shareUrl,
          email: lead.email,
          companyName: lead.companyName,
          role: lead.role,
          teamSize: input.teamSize,
          website: lead.website
        })
      });
      const payload = (await result.json()) as { error?: string };
      if (!result.ok) {
        throw new Error(payload.error || "Could not save lead");
      }
      setStatus("saved");
      setMessage("Report captured. Check your inbox if email sending is configured.");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Could not capture report.");
    }
  }

  function addTool(toolId: ToolId = "cursor") {
    const firstPlan = TOOL_CATALOG[toolId].plans[0];
    setInput((current) => ({
      ...current,
      tools: [
        ...current.tools,
        {
          id: window.crypto.randomUUID(),
          toolId,
          planId: firstPlan.id,
          seats: Math.max(1, current.teamSize),
          monthlySpend: defaultSpend(toolId, firstPlan.id, Math.max(1, current.teamSize))
        }
      ]
    }));
  }

  function removeTool(id: string) {
    setInput((current) => ({ ...current, tools: current.tools.filter((tool) => tool.id !== id) }));
  }

  return (
    <main className="app-shell">
      <section className="intro-band">
        <div>
          <p className="eyebrow">Credex AI Spend Audit</p>
          <h1>Find the AI bill hiding in plain sight.</h1>
        </div>
        <div className="live-total" aria-label="Current entered monthly spend">
          <span>Entered spend</span>
          <strong>{formatMoney(currentMonthlySpend)}/mo</strong>
        </div>
      </section>

      <section className="workspace">
        <form className="audit-form" onSubmit={(event) => event.preventDefault()}>
          <div className="form-row top-controls">
            <label>
              <span>Team size</span>
              <input
                min="1"
                type="number"
                value={input.teamSize}
                onChange={(event) => setInput((current) => ({ ...current, teamSize: Number(event.target.value) }))}
              />
            </label>
            <label>
              <span>Primary use case</span>
              <select
                value={input.useCase}
                onChange={(event) => setInput((current) => ({ ...current, useCase: event.target.value as UseCase }))}
              >
                {useCases.map((useCase) => (
                  <option key={useCase.id} value={useCase.id}>
                    {useCase.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="tool-list">
            {input.tools.map((line) => (
              <div className="tool-card" key={line.id}>
                <div className="tool-card-header">
                  <select
                    aria-label="AI tool"
                    value={line.toolId}
                    onChange={(event) => {
                      const toolId = event.target.value as ToolId;
                      const planId = TOOL_CATALOG[toolId].plans[0].id;
                      updateTool(line.id, {
                        toolId,
                        planId,
                        monthlySpend: defaultSpend(toolId, planId, line.seats)
                      });
                    }}
                  >
                    {Object.values(TOOL_CATALOG).map((tool) => (
                      <option key={tool.id} value={tool.id}>
                        {tool.name}
                      </option>
                    ))}
                  </select>
                  <button className="icon-button" type="button" aria-label="Remove tool" onClick={() => removeTool(line.id)}>
                    x
                  </button>
                </div>

                <div className="form-row tool-fields">
                  <label>
                    <span>Plan</span>
                    <select
                      value={line.planId}
                      onChange={(event) => {
                        const planId = event.target.value;
                        updateTool(line.id, {
                          planId,
                          monthlySpend: defaultSpend(line.toolId, planId, line.seats)
                        });
                      }}
                    >
                      {TOOL_CATALOG[line.toolId].plans.map((plan) => (
                        <option key={plan.id} value={plan.id}>
                          {plan.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Monthly spend</span>
                    <input
                      min="0"
                      step="1"
                      type="number"
                      value={line.monthlySpend}
                      onChange={(event) => updateTool(line.id, { monthlySpend: Number(event.target.value) })}
                    />
                  </label>
                  <label>
                    <span>Seats</span>
                    <input
                      min="1"
                      type="number"
                      value={line.seats}
                      onChange={(event) => {
                        const seats = Number(event.target.value);
                        updateTool(line.id, { seats });
                      }}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>

          <div className="form-actions">
            <button className="button secondary" type="button" onClick={() => addTool()}>
              Add tool
            </button>
            <button className="button primary" type="button" onClick={runAudit} disabled={status === "running" || input.tools.length === 0}>
              {status === "running" ? "Running..." : "Run audit"}
            </button>
          </div>
          {message ? <p className={status === "error" ? "status error" : "status"}>{message}</p> : null}
        </form>

        <aside className="side-panel">
          {response ? (
            <>
              <AuditReport audit={response.audit} shareUrl={response.shareUrl} compact />
              <div className="lead-panel">
                <div>
                  <p className="eyebrow">Capture report</p>
                  <h2>{response.audit.totals.monthlySavings > 500 ? "Book the savings conversation" : "Get notified on new optimizations"}</h2>
                </div>
                <label>
                  <span>Email</span>
                  <input
                    type="email"
                    value={lead.email}
                    onChange={(event) => setLead((current) => ({ ...current, email: event.target.value }))}
                    placeholder="you@company.com"
                  />
                </label>
                <div className="form-row">
                  <label>
                    <span>Company</span>
                    <input
                      value={lead.companyName}
                      onChange={(event) => setLead((current) => ({ ...current, companyName: event.target.value }))}
                    />
                  </label>
                  <label>
                    <span>Role</span>
                    <input value={lead.role} onChange={(event) => setLead((current) => ({ ...current, role: event.target.value }))} />
                  </label>
                </div>
                <label className="honeypot" aria-hidden="true">
                  <span>Website</span>
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    value={lead.website}
                    onChange={(event) => setLead((current) => ({ ...current, website: event.target.value }))}
                  />
                </label>
                <div className="form-actions">
                  <button className="button primary" type="button" onClick={captureLead} disabled={status === "saving" || !lead.email}>
                    {status === "saving" ? "Saving..." : "Email report"}
                  </button>
                  {response.audit.totals.monthlySavings > 500 ? (
                    <a className="button secondary" href={response.consultationUrl}>
                      Book Credex
                    </a>
                  ) : null}
                </div>
                <button
                  className="copy-link"
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(response.shareUrl);
                    setMessage("Share link copied.");
                  }}
                >
                  {response.shareUrl}
                </button>
              </div>
            </>
          ) : (
            <div className="empty-results">
              <p className="eyebrow">Instant audit</p>
              <h2>Results appear after value is shown, before any email gate.</h2>
              <p>Public report URLs strip email and company fields. Form state is stored locally in the browser.</p>
            </div>
          )}
        </aside>
      </section>
    </main>
  );

  function updateTool(id: string, patch: Partial<AuditInput["tools"][number]>) {
    setInput((current) => ({
      ...current,
      tools: current.tools.map((tool) => (tool.id === id ? { ...tool, ...patch } : tool))
    }));
  }
}

function defaultSpend(toolId: ToolId, planId: string, seats: number): number {
  const plan = getPlan(toolId, planId);
  if (plan.monthlyPerSeat !== null) {
    return Math.round(plan.monthlyPerSeat * Math.max(1, seats));
  }
  return 500;
}
