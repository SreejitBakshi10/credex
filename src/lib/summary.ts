import { buildFallbackSummary, type AuditInput, type AuditResult } from "./audit";

export const SUMMARY_SYSTEM_PROMPT = `You write concise finance-literate audit summaries for Credex's AI Spend Audit product.
Use only the provided audit numbers. Do not invent vendors, savings, discounts, or private user details.
Be direct, specific, and useful to a startup founder or engineering manager.
Keep the output around 100 words in one paragraph.`;

export function buildSummaryUserPrompt(input: AuditInput, audit: AuditResult): string {
  const toolLines = audit.tools
    .map(
      (tool) =>
        `${tool.toolName} ${tool.planName}: current $${tool.currentSpend}/mo, recommended ${tool.recommendedAction}, savings $${tool.monthlySavings}/mo, reason ${tool.reason}`
    )
    .join("\n");

  return `Team size: ${input.teamSize}
Primary use case: ${input.useCase}
Total current monthly spend: $${audit.totals.currentMonthlySpend}
Total monthly savings: $${audit.totals.monthlySavings}
Annual savings: $${audit.totals.annualSavings}
Verdict: ${audit.verdict}
Benchmark: ${audit.benchmark.message}

Tool findings:
${toolLines}`;
}

export async function generatePersonalizedSummary(input: AuditInput, audit: AuditResult): Promise<{
  summary: string;
  source: AuditResult["summarySource"];
}> {
  const fallback = buildFallbackSummary(input, {
    ...audit.totals,
    verdict: audit.verdict
  });

  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  if (anthropicKey) {
    try {
      const summary = await callAnthropic(anthropicKey, input, audit);
      return { summary, source: "anthropic" };
    } catch {
      // Fall through to OpenAI or templated summary.
    }
  }

  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    try {
      const summary = await callOpenAI(openAiKey, input, audit);
      return { summary, source: "openai" };
    } catch {
      // Fall through to templated summary.
    }
  }

  return { summary: fallback, source: "fallback" };
}

async function callAnthropic(apiKey: string, input: AuditInput, audit: AuditResult): Promise<string> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || "claude-sonnet-4-20250514",
      max_tokens: 180,
      temperature: 0.2,
      system: SUMMARY_SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildSummaryUserPrompt(input, audit) }]
    })
  });

  if (!response.ok) {
    throw new Error(`Anthropic summary failed: ${response.status}`);
  }

  const payload = (await response.json()) as { content?: Array<{ type: string; text?: string }> };
  const text = payload.content?.find((part) => part.type === "text")?.text?.trim();
  if (!text) {
    throw new Error("Anthropic summary returned no text");
  }
  return text;
}

async function callOpenAI(apiKey: string, input: AuditInput, audit: AuditResult): Promise<string> {
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: process.env.OPENAI_SUMMARY_MODEL || "gpt-5.4-mini",
      input: [
        { role: "system", content: SUMMARY_SYSTEM_PROMPT },
        { role: "user", content: buildSummaryUserPrompt(input, audit) }
      ],
      max_output_tokens: 180
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI summary failed: ${response.status}`);
  }

  const payload = (await response.json()) as { output_text?: string };
  const text = payload.output_text?.trim();
  if (!text) {
    throw new Error("OpenAI summary returned no text");
  }
  return text;
}
