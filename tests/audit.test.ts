import assert from "node:assert/strict";
import { runAudit, type AuditInput } from "../src/lib/audit.ts";

const cases: Array<{ name: string; run: () => void }> = [];

function test(name: string, run: () => void) {
  cases.push({ name, run });
}

test("downgrades two-seat ChatGPT Team workspace to individual Plus", () => {
  const audit = runAudit({
    teamSize: 2,
    useCase: "writing",
    tools: [{ id: "chatgpt-team", toolId: "chatgpt", planId: "team", monthlySpend: 60, seats: 2 }]
  });

  assert.equal(audit.tools[0].actionType, "downgrade");
  assert.equal(audit.tools[0].monthlySavings, 20);
  assert.match(audit.tools[0].reason, /2-person team/);
});

test("flags excess paid seats against team size", () => {
  const audit = runAudit({
    teamSize: 8,
    useCase: "coding",
    tools: [{ id: "copilot", toolId: "github-copilot", planId: "business", monthlySpend: 228, seats: 12 }]
  });

  assert.equal(audit.tools[0].actionType, "right-size-seats");
  assert.equal(audit.tools[0].monthlySavings, 76);
});

test("recommends cheaper coding alternative when Cursor team seats are not agent-heavy by default", () => {
  const audit = runAudit({
    teamSize: 8,
    useCase: "coding",
    tools: [{ id: "cursor", toolId: "cursor", planId: "business", monthlySpend: 320, seats: 8 }]
  });

  assert.equal(audit.tools[0].actionType, "switch-vendor");
  assert.equal(audit.tools[0].monthlySavings, 168);
  assert.match(audit.tools[0].supportingMath, /Copilot Business/);
});

test("uses API optimization before credit sourcing when the optimization is larger", () => {
  const audit = runAudit({
    teamSize: 10,
    useCase: "data",
    tools: [{ id: "openai", toolId: "openai-api", planId: "gpt-5-4", monthlySpend: 2000, seats: 1 }]
  });

  assert.equal(audit.tools[0].actionType, "optimize-api");
  assert.equal(audit.tools[0].monthlySavings, 700);
  assert.equal(audit.verdict, "high-savings");
});

test("does not manufacture savings for already efficient solo usage", () => {
  const audit = runAudit({
    teamSize: 1,
    useCase: "coding",
    tools: [{ id: "copilot", toolId: "github-copilot", planId: "individual", monthlySpend: 10, seats: 1 }]
  });

  assert.equal(audit.tools[0].actionType, "keep");
  assert.equal(audit.totals.monthlySavings, 0);
  assert.equal(audit.verdict, "optimized");
});

test("downgrades Gemini Ultra when the use case does not require maximum media capacity", () => {
  const input: AuditInput = {
    teamSize: 3,
    useCase: "research",
    tools: [{ id: "gemini", toolId: "gemini", planId: "ultra", monthlySpend: 749.97, seats: 3 }]
  };

  const audit = runAudit(input);

  assert.equal(audit.tools[0].actionType, "downgrade");
  assert.equal(audit.tools[0].monthlySavings, 690);
  assert.match(audit.tools[0].recommendedAction, /Google AI Pro/);
});

let failures = 0;
for (const testCase of cases) {
  try {
    testCase.run();
    console.log(`ok - ${testCase.name}`);
  } catch (error) {
    failures += 1;
    console.error(`not ok - ${testCase.name}`);
    console.error(error);
  }
}

if (failures > 0) {
  process.exit(1);
}
