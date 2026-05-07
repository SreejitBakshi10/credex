# Reflection

## The hardest bug you hit this week, and how you debugged it

The hardest issue was not a single stack trace at first; it was making the audit engine honest enough that I would trust it if I were a finance person reading the output. My first mental model was to add every possible savings candidate together: seat cleanup, downgrade, vendor switch, API optimization, and Credex credits. That produced bigger totals, but it double-counted the same dollar of spend. I formed the hypothesis that the right unit is "one recommended action per tool line," because a user can understand and act on that. I then changed the engine to generate candidates and choose the largest defensible one per tool. The tests reflect that: for OpenAI API spend, data-routing optimization beats Credex credit sourcing when it is numerically larger, while efficient Copilot usage stays at zero savings. The debugging method was mostly adversarial examples: tiny teams on team plans, too many seats, ultra-premium individual plans, and high API bills. The result is less flashy, but it avoids the worst failure mode of a savings calculator: making money appear twice.

## A decision you reversed mid-week, and what made you reverse it

I reversed the decision to treat the assignment's entrepreneurial files as easy fill-in documents. It would have been simple to write three fake interviews, a fake deployed URL, and a fake week of devlog entries, but the requirements explicitly say those are checked and that fabricated interviews are an instant reject. More importantly, those artifacts exist to test judgment, not prose volume. So the project now contains real GTM, economics, metrics, and landing copy, but marks interviews, deployment, screenshots, and multi-day history as incomplete rather than invented. That makes the repo less "submission complete" today, yet much more trustworthy. The same reversal showed up in code: the app tells low-savings users they are spending well instead of creating urgency. In a lead-gen product, that honesty is not a weakness. It is what makes the high-savings recommendation believable. A week-two version should replace the pending files with real conversations and production URLs, not overwrite the honesty.

## What you would build in week 2 if you had it

Week 2 should move from calculator to distribution engine. First I would add versioned pricing data stored in the database, so every audit records the exact price table and verification date used. Second I would add PDF export and a cleaner embeddable widget for blog posts about AI spend benchmarks. Third I would instrument events: source, tool count, completed audit, savings bucket, email capture, share copied, public report viewed, and consultation clicked. Fourth I would add a benchmark mode based on real completed audits, starting with anonymized spend per developer by team size and use case. Fifth I would add a lightweight admin review queue for high-savings leads so Credex can separate "plan cleanup only" from "credit procurement opportunity." Finally, I would use the first three real interviews to tune the form. The current form asks for spend, plan, and seats because those are enough for an MVP, but real users may think in invoices, finance exports, or screenshots rather than clean line items.

## How you used AI tools

I used AI assistance for requirement extraction, implementation planning, code generation, and adversarial review of the product logic. The parts I did not trust AI with were current pricing, user interviews, deployment status, and git-history claims. Pricing had to be checked against official vendor pages because the assignment explicitly requires current numbers and because AI pricing changes quickly. One specific place AI can be wrong is with vendor plan names: OpenAI's "Team" plan has been renamed or presented as "Business" in current public copy, while the assignment still calls it Team. I handled that by labeling the UI "Team / Business" and documenting the source. Another example is Windsurf pricing, where older official pages and redirects showed $15/$30 while the current official pricing result showed $20/$40. The safe move was to use the current pricing page and note the verification date. AI was useful for making the code and docs coherent, but the product's trust depends on checking external facts and refusing to invent human research.

## Self-rating

**Discipline: 7/10** - I covered the large MVP surface in one pass and kept the incomplete real-world requirements honest, but the project still needs multi-day work and deployment.

**Code quality: 8/10** - The audit engine is typed, tested, and separated from UI and side effects; the main remaining risk is validating the full Next build after dependency installation.

**Design sense: 8/10** - The UI is a focused tool rather than a generic landing page, with clear savings hierarchy, benchmark context, and shareable report layout.

**Problem-solving: 8/10** - The strongest choice was making recommendations conservative and non-overlapping, which keeps the finance logic defensible.

**Entrepreneurial thinking: 7/10** - The GTM, economics, and metrics are specific, but the missing real interviews mean the customer understanding is not yet proven.
