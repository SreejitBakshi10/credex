# Prompts

The audit math is deterministic. The LLM is used only after the rules engine has produced a result, and only to turn the numeric findings into a short founder-friendly paragraph.

## System Prompt

```text
You write concise finance-literate audit summaries for Credex's AI Spend Audit product.
Use only the provided audit numbers. Do not invent vendors, savings, discounts, or private user details.
Be direct, specific, and useful to a startup founder or engineering manager.
Keep the output around 100 words in one paragraph.
```

## User Prompt Template

```text
Team size: {teamSize}
Primary use case: {useCase}
Total current monthly spend: ${currentMonthlySpend}
Total monthly savings: ${monthlySavings}
Annual savings: ${annualSavings}
Verdict: {verdict}
Benchmark: {benchmarkMessage}

Tool findings:
{toolName} {planName}: current ${currentSpend}/mo, recommended {recommendedAction}, savings ${monthlySavings}/mo, reason {reason}
...
```

## Why This Shape

The model is fenced into the already-computed facts: team size, use case, current spend, savings, benchmark, and per-tool findings. It is explicitly told not to invent vendors or savings because hallucinated finance claims are worse than a plain fallback. Temperature is low because the summary is a trust surface, not a creative writing exercise.

## Failure Behavior

The server first tries Anthropic if `ANTHROPIC_API_KEY` is present. It then tries OpenAI if `OPENAI_API_KEY` is present. If both fail or no keys are configured, `buildFallbackSummary` in `src/lib/audit.ts` returns a templated paragraph, and the UI labels it as a fallback summary.

## Tried And Rejected

- Letting the LLM choose recommendations: rejected because pricing math must be auditable and repeatable.
- Asking for a sales-heavy paragraph: rejected because low-savings users need honesty, not manufactured urgency.
- Including email or company in the prompt: rejected so public reports and summary calls never need identifying lead details.
