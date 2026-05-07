export type ToolId =
  | "cursor"
  | "github-copilot"
  | "claude"
  | "chatgpt"
  | "anthropic-api"
  | "openai-api"
  | "gemini"
  | "windsurf";

export type UseCase = "coding" | "writing" | "data" | "research" | "mixed";

export type ActionType =
  | "keep"
  | "downgrade"
  | "right-size-seats"
  | "switch-vendor"
  | "optimize-api"
  | "use-credits"
  | "verify-billing";

export interface PlanDefinition {
  id: string;
  name: string;
  monthlyPerSeat: number | null;
  minSeats?: number;
  custom?: boolean;
  adminTier?: boolean;
  apiPlan?: boolean;
  heavyUsage?: boolean;
  retailCreditEligible?: boolean;
  notes: string;
}

export interface ToolDefinition {
  id: ToolId;
  name: string;
  category: "coding" | "chat" | "api";
  sourceUrl: string;
  plans: PlanDefinition[];
}

export interface SpendLineInput {
  id: string;
  toolId: ToolId;
  planId: string;
  monthlySpend: number;
  seats: number;
}

export interface AuditInput {
  teamSize: number;
  useCase: UseCase;
  tools: SpendLineInput[];
}

export interface ToolAuditResult {
  id: string;
  toolId: ToolId;
  toolName: string;
  planName: string;
  currentSpend: number;
  seats: number;
  recommendedAction: string;
  actionType: ActionType;
  monthlySavings: number;
  annualSavings: number;
  reason: string;
  supportingMath: string;
  confidence: "high" | "medium" | "low";
}

export interface AuditResult {
  id?: string;
  createdAt?: string;
  input: AuditInput;
  tools: ToolAuditResult[];
  totals: {
    currentMonthlySpend: number;
    monthlySavings: number;
    annualSavings: number;
    savingsRate: number;
  };
  benchmark: {
    spendPerDeveloper: number;
    peerMedian: number;
    status: "lean" | "normal" | "high";
    message: string;
  };
  verdict: "high-savings" | "some-savings" | "optimized";
  summary: string;
  summarySource: "anthropic" | "openai" | "fallback";
}

interface Candidate {
  action: string;
  actionType: ActionType;
  savings: number;
  reason: string;
  math: string;
  confidence: ToolAuditResult["confidence"];
}

export const CREDEX_CREDIT_DISCOUNT_RATE = 0.2;

export const TOOL_CATALOG: Record<ToolId, ToolDefinition> = {
  cursor: {
    id: "cursor",
    name: "Cursor",
    category: "coding",
    sourceUrl: "https://cursor.com/en-US/pricing",
    plans: [
      plan("hobby", "Hobby", 0, "Free individual plan with limited Agent and Tab usage."),
      plan("pro", "Pro", 20, "Individual plan for regular coding use.", { retailCreditEligible: true }),
      plan("business", "Business / Teams", 40, "Team controls, centralized billing, usage analytics, and SSO.", {
        adminTier: true,
        retailCreditEligible: true
      }),
      plan("enterprise", "Enterprise", null, "Custom enterprise contract with SCIM, audit logs, and pooled usage.", {
        custom: true,
        adminTier: true,
        retailCreditEligible: true
      })
    ]
  },
  "github-copilot": {
    id: "github-copilot",
    name: "GitHub Copilot",
    category: "coding",
    sourceUrl: "https://docs.github.com/en/copilot/get-started/plans",
    plans: [
      plan("individual", "Individual / Pro", 10, "Individual developer plan."),
      plan("business", "Business", 19, "Organization plan with policy controls and monthly seats.", { adminTier: true }),
      plan("enterprise", "Enterprise", 39, "Enterprise Cloud plan with larger premium request allowance.", {
        adminTier: true
      })
    ]
  },
  claude: {
    id: "claude",
    name: "Claude",
    category: "chat",
    sourceUrl: "https://claude.com/pricing",
    plans: [
      plan("free", "Free", 0, "Limited individual access."),
      plan("pro", "Pro", 20, "Monthly individual productivity plan.", { retailCreditEligible: true }),
      plan("max-5x", "Max 5x", 100, "Power-user individual plan with 5x Pro capacity.", {
        heavyUsage: true,
        retailCreditEligible: true
      }),
      plan("max-20x", "Max 20x", 200, "Power-user individual plan with 20x Pro capacity.", {
        heavyUsage: true,
        retailCreditEligible: true
      }),
      plan("team", "Team", 30, "Team collaboration plan, minimum 5 members.", {
        minSeats: 5,
        adminTier: true,
        retailCreditEligible: true
      }),
      plan("enterprise", "Enterprise", null, "Custom enterprise contract.", {
        custom: true,
        adminTier: true,
        retailCreditEligible: true
      }),
      plan("api-direct", "API direct", null, "Usage-based API plan.", { apiPlan: true, retailCreditEligible: true })
    ]
  },
  chatgpt: {
    id: "chatgpt",
    name: "ChatGPT",
    category: "chat",
    sourceUrl: "https://openai.com/chatgpt/pricing/",
    plans: [
      plan("free", "Free", 0, "Free individual plan."),
      plan("plus", "Plus", 20, "Individual paid plan."),
      plan("pro", "Pro", 200, "Power-user individual plan.", { heavyUsage: true, retailCreditEligible: true }),
      plan("team", "Team / Business", 30, "Workspace plan billed monthly; official current name is Business.", {
        minSeats: 2,
        adminTier: true,
        retailCreditEligible: true
      }),
      plan("enterprise", "Enterprise", null, "Custom enterprise contract.", {
        custom: true,
        adminTier: true,
        retailCreditEligible: true
      }),
      plan("api-direct", "API direct", null, "Usage-based API plan.", { apiPlan: true, retailCreditEligible: true })
    ]
  },
  "anthropic-api": {
    id: "anthropic-api",
    name: "Anthropic API direct",
    category: "api",
    sourceUrl: "https://docs.anthropic.com/en/docs/about-claude/pricing",
    plans: [
      plan("sonnet-4", "Claude Sonnet API", null, "Sonnet API usage, currently $3 input / $15 output per MTok.", {
        apiPlan: true,
        retailCreditEligible: true
      }),
      plan("haiku-3-5", "Claude Haiku API", null, "Haiku API usage, currently lower-cost high-volume routing.", {
        apiPlan: true,
        retailCreditEligible: true
      }),
      plan("opus-4", "Claude Opus API", null, "Opus API usage for highest-reasoning workloads.", {
        apiPlan: true,
        heavyUsage: true,
        retailCreditEligible: true
      })
    ]
  },
  "openai-api": {
    id: "openai-api",
    name: "OpenAI API direct",
    category: "api",
    sourceUrl: "https://openai.com/api/pricing/",
    plans: [
      plan("gpt-5-4-mini", "GPT-5.4 mini", null, "Mini API usage, currently $0.75 input / $4.50 output per MTok.", {
        apiPlan: true,
        retailCreditEligible: true
      }),
      plan("gpt-5-4", "GPT-5.4", null, "Flagship API usage, currently $2.50 input / $15 output per MTok.", {
        apiPlan: true,
        retailCreditEligible: true
      }),
      plan("gpt-5-5", "GPT-5.5", null, "Highest-tier API usage, currently $5 input / $30 output per MTok.", {
        apiPlan: true,
        heavyUsage: true,
        retailCreditEligible: true
      })
    ]
  },
  gemini: {
    id: "gemini",
    name: "Gemini",
    category: "chat",
    sourceUrl: "https://gemini.google/subscriptions/?hl=en-US",
    plans: [
      plan("free", "Free", 0, "Free Gemini app access."),
      plan("pro", "Google AI Pro", 19.99, "Paid individual plan with higher Gemini access."),
      plan("ultra", "Google AI Ultra", 249.99, "Highest-access individual plan.", {
        heavyUsage: true,
        retailCreditEligible: true
      }),
      plan("api-direct", "Gemini API", null, "Usage-based Gemini Developer API plan.", {
        apiPlan: true,
        retailCreditEligible: true
      })
    ]
  },
  windsurf: {
    id: "windsurf",
    name: "Windsurf",
    category: "coding",
    sourceUrl: "https://windsurf.com/pricing",
    plans: [
      plan("free", "Free", 0, "Free plan with light usage allowance."),
      plan("pro", "Pro", 20, "Individual plan with standard usage allowance.", { retailCreditEligible: true }),
      plan("max", "Max", 200, "Heavy individual plan.", {
        heavyUsage: true,
        retailCreditEligible: true
      }),
      plan("teams", "Teams", 40, "Team plan with centralized billing and admin analytics.", {
        adminTier: true,
        retailCreditEligible: true
      }),
      plan("enterprise", "Enterprise", null, "Custom enterprise plan.", {
        custom: true,
        adminTier: true,
        retailCreditEligible: true
      })
    ]
  }
};

export const DEFAULT_AUDIT_INPUT: AuditInput = {
  teamSize: 8,
  useCase: "coding",
  tools: [
    { id: "tool-1", toolId: "cursor", planId: "business", monthlySpend: 320, seats: 8 },
    { id: "tool-2", toolId: "chatgpt", planId: "team", monthlySpend: 240, seats: 8 }
  ]
};

export function runAudit(input: AuditInput): AuditResult {
  const normalized = normalizeInput(input);
  const toolResults = normalized.tools.map((line) => auditTool(line, normalized));
  const currentMonthlySpend = roundCurrency(sum(toolResults.map((tool) => tool.currentSpend)));
  const monthlySavings = roundCurrency(sum(toolResults.map((tool) => tool.monthlySavings)));
  const annualSavings = roundCurrency(monthlySavings * 12);
  const savingsRate = currentMonthlySpend > 0 ? roundRatio(monthlySavings / currentMonthlySpend) : 0;
  const benchmark = calculateBenchmark(normalized, currentMonthlySpend);
  const verdict =
    monthlySavings > 500 ? "high-savings" : monthlySavings >= 100 ? "some-savings" : "optimized";

  return {
    input: normalized,
    tools: toolResults,
    totals: {
      currentMonthlySpend,
      monthlySavings,
      annualSavings,
      savingsRate
    },
    benchmark,
    verdict,
    summary: buildFallbackSummary(normalized, {
      currentMonthlySpend,
      monthlySavings,
      annualSavings,
      savingsRate,
      verdict
    }),
    summarySource: "fallback"
  };
}

export function buildFallbackSummary(
  input: AuditInput,
  totals: {
    currentMonthlySpend: number;
    monthlySavings: number;
    annualSavings: number;
    savingsRate: number;
    verdict: AuditResult["verdict"];
  }
): string {
  if (totals.verdict === "optimized") {
    return `Your ${input.teamSize}-person team is already spending carefully on AI tools. The audit found ${formatMoney(totals.monthlySavings)} in credible monthly savings, which is below the threshold where a forced vendor switch would be worth the disruption. Keep reviewing seats quarterly, and watch API usage for sudden jumps.`;
  }

  const savingsPhrase = `${formatMoney(totals.monthlySavings)} per month (${formatMoney(totals.annualSavings)} per year)`;
  const emphasis =
    totals.verdict === "high-savings"
      ? "That is large enough to justify a procurement conversation and discounted credit sourcing."
      : "That is meaningful, but still small enough to capture through plan cleanup before a larger procurement motion.";

  return `Your ${input.teamSize}-person ${input.useCase} team has a credible savings opportunity of ${savingsPhrase}. Most of the upside comes from right-sizing seats, downgrading overpowered plans, or routing retail/API spend through cheaper capacity. ${emphasis}`;
}

export function getTool(toolId: ToolId): ToolDefinition {
  return TOOL_CATALOG[toolId];
}

export function getPlan(toolId: ToolId, planId: string): PlanDefinition {
  const tool = getTool(toolId);
  return tool.plans.find((candidate) => candidate.id === planId) ?? tool.plans[0];
}

export function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2
  }).format(value);
}

export function normalizeInput(input: AuditInput): AuditInput {
  const teamSize = Math.max(1, Math.round(Number(input.teamSize) || 1));
  const useCase = input.useCase ?? "mixed";
  const tools = input.tools
    .filter((line) => TOOL_CATALOG[line.toolId])
    .map((line, index) => {
      const tool = TOOL_CATALOG[line.toolId];
      const plan = tool.plans.some((candidate) => candidate.id === line.planId) ? line.planId : tool.plans[0].id;
      return {
        id: line.id || `tool-${index + 1}`,
        toolId: line.toolId,
        planId: plan,
        monthlySpend: Math.max(0, roundCurrency(Number(line.monthlySpend) || 0)),
        seats: Math.max(1, Math.round(Number(line.seats) || 1))
      };
    });

  return { teamSize, useCase, tools };
}

function auditTool(line: SpendLineInput, input: AuditInput): ToolAuditResult {
  const tool = getTool(line.toolId);
  const planDefinition = getPlan(line.toolId, line.planId);
  const candidates: Candidate[] = [];
  const listSpend = planDefinition.monthlyPerSeat === null ? null : planDefinition.monthlyPerSeat * line.seats;
  const spendPerSeat = line.monthlySpend / Math.max(line.seats, 1);

  if (listSpend !== null && line.monthlySpend > listSpend * 1.12 && line.monthlySpend - listSpend >= 25) {
    candidates.push({
      action: `Verify ${tool.name} billing against public list price`,
      actionType: "verify-billing",
      savings: line.monthlySpend - listSpend,
      reason: `Entered spend is more than 12% above the public ${planDefinition.name} list price for ${line.seats} seats.`,
      math: `${formatMoney(line.monthlySpend)} current - ${formatMoney(listSpend)} list-price baseline`,
      confidence: "high"
    });
  }

  if (planDefinition.monthlyPerSeat !== null && line.seats > input.teamSize) {
    const removedSeats = line.seats - input.teamSize;
    const savings = Math.min(line.monthlySpend, removedSeats * Math.max(planDefinition.monthlyPerSeat, spendPerSeat));
    candidates.push({
      action: `Reduce ${tool.name} to ${input.teamSize} active seats`,
      actionType: "right-size-seats",
      savings,
      reason: `The audit shows ${removedSeats} more paid seats than people on the team.`,
      math: `${removedSeats} excess seats x about ${formatMoney(Math.max(planDefinition.monthlyPerSeat, spendPerSeat))}/seat`,
      confidence: "high"
    });
  }

  candidates.push(...planFitCandidates(line, input, tool, planDefinition, spendPerSeat));
  candidates.push(...alternativeCandidates(line, input, tool, planDefinition, spendPerSeat));
  candidates.push(...apiOptimizationCandidates(line, input, tool, planDefinition));
  candidates.push(...creditCandidates(line, tool, planDefinition));

  const best = candidates
    .filter((candidate) => candidate.savings > 0)
    .sort((a, b) => b.savings - a.savings)[0] ?? {
    action: `Keep ${tool.name} ${planDefinition.name}`,
    actionType: "keep" as const,
    savings: 0,
    reason: "Spend is close to the public benchmark and the selected plan fits the team size and use case.",
    math: "No defensible savings above the audit threshold.",
    confidence: "medium" as const
  };

  const monthlySavings = roundCurrency(Math.min(line.monthlySpend, best.savings));
  return {
    id: line.id,
    toolId: line.toolId,
    toolName: tool.name,
    planName: planDefinition.name,
    currentSpend: line.monthlySpend,
    seats: line.seats,
    recommendedAction: best.action,
    actionType: best.actionType,
    monthlySavings,
    annualSavings: roundCurrency(monthlySavings * 12),
    reason: best.reason,
    supportingMath: best.math,
    confidence: best.confidence
  };
}

function planFitCandidates(
  line: SpendLineInput,
  input: AuditInput,
  tool: ToolDefinition,
  currentPlan: PlanDefinition,
  spendPerSeat: number
): Candidate[] {
  const candidates: Candidate[] = [];

  if (currentPlan.adminTier && input.teamSize <= 2) {
    const individualPlan = cheapestIndividualPlan(tool);
    if (individualPlan?.monthlyPerSeat !== null && individualPlan && currentPlan.id !== individualPlan.id) {
      const targetSpend = individualPlan.monthlyPerSeat * line.seats;
      candidates.push({
        action: `Downgrade to ${tool.name} ${individualPlan.name}`,
        actionType: "downgrade",
        savings: line.monthlySpend - targetSpend,
        reason: `${currentPlan.name} adds admin controls that are rarely worth paying for on a ${input.teamSize}-person team.`,
        math: `${formatMoney(line.monthlySpend)} current - ${line.seats} x ${formatMoney(individualPlan.monthlyPerSeat)}`,
        confidence: "high"
      });
    }
  }

  if (currentPlan.minSeats && line.seats < currentPlan.minSeats) {
    const individualPlan = cheapestIndividualPlan(tool);
    if (individualPlan?.monthlyPerSeat !== null && individualPlan) {
      const targetSpend = individualPlan.monthlyPerSeat * line.seats;
      candidates.push({
        action: `Move sub-${currentPlan.minSeats}-seat usage to ${tool.name} ${individualPlan.name}`,
        actionType: "downgrade",
        savings: line.monthlySpend - targetSpend,
        reason: `${currentPlan.name} has a ${currentPlan.minSeats}-seat floor, so a smaller team pays for capacity it cannot use.`,
        math: `${formatMoney(line.monthlySpend)} current - ${formatMoney(targetSpend)} individual-seat baseline`,
        confidence: "high"
      });
    }
  }

  if (currentPlan.heavyUsage && !["coding", "data", "research"].includes(input.useCase)) {
    const standardPlan = standardPaidPlan(tool);
    if (standardPlan?.monthlyPerSeat !== null && standardPlan && currentPlan.id !== standardPlan.id) {
      const targetSpend = standardPlan.monthlyPerSeat * line.seats;
      candidates.push({
        action: `Downgrade heavy ${tool.name} seats to ${standardPlan.name}`,
        actionType: "downgrade",
        savings: line.monthlySpend - targetSpend,
        reason: `${currentPlan.name} is priced for power users, but the selected ${input.useCase} use case does not justify premium capacity for every seat.`,
        math: `${formatMoney(line.monthlySpend)} current - ${line.seats} x ${formatMoney(standardPlan.monthlyPerSeat)}`,
        confidence: "medium"
      });
    }
  }

  if (currentPlan.custom && input.teamSize < 25) {
    const teamPlan = teamPlanFor(tool);
    if (teamPlan?.monthlyPerSeat !== null && teamPlan) {
      const targetSpend = teamPlan.monthlyPerSeat * line.seats;
      candidates.push({
        action: `Replace custom ${tool.name} contract with ${teamPlan.name}`,
        actionType: "downgrade",
        savings: line.monthlySpend - targetSpend,
        reason: `Custom enterprise terms usually pay off with compliance, procurement, or scale needs; ${input.teamSize} people is below that threshold.`,
        math: `${formatMoney(line.monthlySpend)} current - ${line.seats} x ${formatMoney(teamPlan.monthlyPerSeat)}`,
        confidence: "medium"
      });
    }
  }

  if (spendPerSeat > 0 && currentPlan.monthlyPerSeat !== null && spendPerSeat > currentPlan.monthlyPerSeat * 1.5) {
    candidates.push({
      action: `Audit add-ons and overages on ${tool.name}`,
      actionType: "verify-billing",
      savings: line.monthlySpend - currentPlan.monthlyPerSeat * line.seats,
      reason: `Per-seat spend is far above the public base price, which usually means duplicate seats, add-ons, overages, or annual/monthly mismatch.`,
      math: `${formatMoney(spendPerSeat)}/seat entered vs ${formatMoney(currentPlan.monthlyPerSeat)}/seat list price`,
      confidence: "high"
    });
  }

  return candidates;
}

function alternativeCandidates(
  line: SpendLineInput,
  input: AuditInput,
  tool: ToolDefinition,
  currentPlan: PlanDefinition,
  spendPerSeat: number
): Candidate[] {
  const candidates: Candidate[] = [];

  if (input.useCase === "coding" && tool.id === "cursor" && currentPlan.adminTier && input.teamSize <= 10) {
    const targetSpend = 19 * line.seats;
    candidates.push({
      action: "Pilot GitHub Copilot Business for non-agent-heavy developers",
      actionType: "switch-vendor",
      savings: line.monthlySpend - targetSpend,
      reason: "For teams that mainly need IDE completions and chat, Copilot Business is materially cheaper than a full Cursor team seat.",
      math: `${formatMoney(line.monthlySpend)} current - ${line.seats} x ${formatMoney(19)} Copilot Business`,
      confidence: "medium"
    });
  }

  if (input.useCase === "coding" && tool.id === "github-copilot" && currentPlan.id === "enterprise" && input.teamSize < 25) {
    const targetSpend = 19 * line.seats;
    candidates.push({
      action: "Use GitHub Copilot Business instead of Enterprise",
      actionType: "downgrade",
      savings: line.monthlySpend - targetSpend,
      reason: "Small teams rarely need Enterprise-only allowances and controls across every developer seat.",
      math: `${formatMoney(line.monthlySpend)} current - ${line.seats} x ${formatMoney(19)} Business`,
      confidence: "high"
    });
  }

  if (tool.id === "gemini" && currentPlan.id === "ultra" && input.useCase !== "data") {
    const targetSpend = 19.99 * line.seats;
    candidates.push({
      action: "Downgrade Google AI Ultra seats to Google AI Pro",
      actionType: "downgrade",
      savings: line.monthlySpend - targetSpend,
      reason: "Ultra is designed for maximum video/agent limits; Pro covers most writing, research, and coding workflows at a fraction of the price.",
      math: `${formatMoney(line.monthlySpend)} current - ${line.seats} x ${formatMoney(19.99)} Pro`,
      confidence: "high"
    });
  }

  if (tool.id === "windsurf" && currentPlan.id === "max" && spendPerSeat > 100) {
    const targetSpend = 20 * line.seats;
    candidates.push({
      action: "Keep Max only for power users; move the rest to Pro",
      actionType: "downgrade",
      savings: Math.max(0, line.monthlySpend - targetSpend),
      reason: "Max is a heavy-usage plan; most teams should reserve it for the few developers who actually exhaust Pro.",
      math: `${formatMoney(line.monthlySpend)} current - ${line.seats} x ${formatMoney(20)} Pro`,
      confidence: "medium"
    });
  }

  if (tool.id === "claude" && currentPlan.id.startsWith("max") && input.useCase === "writing") {
    const targetSpend = 20 * line.seats;
    candidates.push({
      action: "Move writing-only Claude Max users to Claude Pro",
      actionType: "downgrade",
      savings: line.monthlySpend - targetSpend,
      reason: "Max is easiest to justify for heavy coding, analysis, or research loops; writing-only seats usually fit Pro.",
      math: `${formatMoney(line.monthlySpend)} current - ${line.seats} x ${formatMoney(20)} Pro`,
      confidence: "medium"
    });
  }

  return candidates;
}

function apiOptimizationCandidates(
  line: SpendLineInput,
  input: AuditInput,
  tool: ToolDefinition,
  currentPlan: PlanDefinition
): Candidate[] {
  if (!currentPlan.apiPlan && tool.category !== "api") {
    return [];
  }

  const candidates: Candidate[] = [];
  if (line.monthlySpend >= 500) {
    const optimizationRate = input.useCase === "data" ? 0.35 : input.useCase === "coding" ? 0.25 : 0.2;
    const vendorSpecific =
      tool.id === "anthropic-api"
        ? "route short prompts to Haiku, use prompt caching, and send batchable jobs through Batch API"
        : tool.id === "openai-api"
          ? "route simple tasks to mini/nano-class models, cache stable context, and batch asynchronous jobs"
          : tool.id === "gemini"
            ? "route high-volume work to Flash or Flash-Lite and reserve Pro for complex reasoning"
            : "separate interactive usage from batchable API work";

    candidates.push({
      action: `Optimize ${tool.name} usage mix`,
      actionType: "optimize-api",
      savings: line.monthlySpend * optimizationRate,
      reason: `At ${formatMoney(line.monthlySpend)}/mo, API routing discipline matters more than switching vendors; ${vendorSpecific}.`,
      math: `${Math.round(optimizationRate * 100)}% conservative optimization estimate x ${formatMoney(line.monthlySpend)}`,
      confidence: "medium"
    });
  }

  return candidates;
}

function creditCandidates(line: SpendLineInput, tool: ToolDefinition, currentPlan: PlanDefinition): Candidate[] {
  if (!currentPlan.retailCreditEligible || line.monthlySpend < 500) {
    return [];
  }

  return [
    {
      action: "Route eligible retail spend through Credex credits",
      actionType: "use-credits",
      savings: line.monthlySpend * CREDEX_CREDIT_DISCOUNT_RATE,
      reason: `${tool.name} spend is high enough that discounted credits can capture savings without changing the user workflow.`,
      math: `${formatMoney(line.monthlySpend)} x ${Math.round(CREDEX_CREDIT_DISCOUNT_RATE * 100)}% Credex discount assumption`,
      confidence: "medium"
    }
  ];
}

function calculateBenchmark(input: AuditInput, currentMonthlySpend: number): AuditResult["benchmark"] {
  const peerMedianByUseCase: Record<UseCase, number> = {
    coding: 55,
    writing: 35,
    data: 75,
    research: 70,
    mixed: 60
  };
  const spendPerDeveloper = roundCurrency(currentMonthlySpend / Math.max(input.teamSize, 1));
  const peerMedian = peerMedianByUseCase[input.useCase];
  const status = spendPerDeveloper > peerMedian * 1.35 ? "high" : spendPerDeveloper < peerMedian * 0.65 ? "lean" : "normal";
  const message =
    status === "high"
      ? `Spend is above the ${formatMoney(peerMedian)}/developer internal benchmark for ${input.useCase} teams.`
      : status === "lean"
        ? `Spend is below the ${formatMoney(peerMedian)}/developer internal benchmark; avoid over-optimizing.`
        : `Spend is near the ${formatMoney(peerMedian)}/developer internal benchmark for ${input.useCase} teams.`;

  return { spendPerDeveloper, peerMedian, status, message };
}

function cheapestIndividualPlan(tool: ToolDefinition): PlanDefinition | undefined {
  return tool.plans
    .filter((planDefinition) => planDefinition.monthlyPerSeat !== null && !planDefinition.adminTier && planDefinition.monthlyPerSeat > 0)
    .sort((a, b) => Number(a.monthlyPerSeat) - Number(b.monthlyPerSeat))[0];
}

function standardPaidPlan(tool: ToolDefinition): PlanDefinition | undefined {
  return tool.plans.find(
    (planDefinition) =>
      planDefinition.monthlyPerSeat !== null &&
      planDefinition.monthlyPerSeat > 0 &&
      !planDefinition.adminTier &&
      !planDefinition.heavyUsage
  );
}

function teamPlanFor(tool: ToolDefinition): PlanDefinition | undefined {
  return tool.plans.find((planDefinition) => planDefinition.adminTier && !planDefinition.custom && planDefinition.monthlyPerSeat !== null);
}

function plan(
  id: string,
  name: string,
  monthlyPerSeat: number | null,
  notes: string,
  options: Partial<Omit<PlanDefinition, "id" | "name" | "monthlyPerSeat" | "notes">> = {}
): PlanDefinition {
  return { id, name, monthlyPerSeat, notes, ...options };
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

function roundCurrency(value: number): number {
  return Math.round((Number.isFinite(value) ? value : 0) * 100) / 100;
}

function roundRatio(value: number): number {
  return Math.round(value * 1000) / 1000;
}
