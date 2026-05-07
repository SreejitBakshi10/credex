# Pricing Data

Verified on 2026-05-06. All vendor plan prices used in `src/lib/audit.ts` trace to official pricing or billing pages below. Custom and enterprise plans are treated as "contact sales" and are audited against the nearest public team plan when the user's team size is below 25.

## Cursor
- Hobby: $0/month - https://cursor.com/en-US/pricing - verified 2026-05-06
- Pro: $20/month - https://cursor.com/en-US/pricing - verified 2026-05-06
- Business / Teams: $40/user/month - https://cursor.com/en-US/pricing - verified 2026-05-06
- Enterprise: custom - https://cursor.com/en-US/pricing - verified 2026-05-06

## GitHub Copilot
- Individual / Pro: $10/month - https://docs.github.com/en/copilot/get-started/plans - verified 2026-05-06
- Business: $19/user/month - https://docs.github.com/copilot/concepts/billing/billing-for-enterprises - verified 2026-05-06
- Enterprise: $39/user/month - https://docs.github.com/copilot/concepts/billing/billing-for-enterprises - verified 2026-05-06
- Additional premium requests: $0.04/request - https://docs.github.com/copilot/concepts/billing/billing-for-enterprises - verified 2026-05-06
- Note: GitHub's official plans page says sign-ups and billing are changing around April-June 2026. The app uses the current monthly subscription prices and should refresh before launch.

## Claude
- Free: $0/month - https://claude.com/pricing - verified 2026-05-06
- Pro: $20/month, or $17/month with annual billing - https://claude.com/pricing - verified 2026-05-06
- Max 5x: $100/person/month - https://claude.com/pricing/max - verified 2026-05-06
- Max 20x: $200/person/month - https://claude.com/pricing/max - verified 2026-05-06
- Team standard seat: $30/person/month, minimum 5 members - https://www.claude.com/pricing - verified 2026-05-06
- Enterprise: custom - https://claude.com/pricing - verified 2026-05-06

## Anthropic API Direct
- Claude Opus 4.1: $15/MTok input, $75/MTok output - https://docs.anthropic.com/en/docs/about-claude/pricing - verified 2026-05-06
- Claude Opus 4: $15/MTok input, $75/MTok output - https://docs.anthropic.com/en/docs/about-claude/pricing - verified 2026-05-06
- Claude Sonnet 4: $3/MTok input, $15/MTok output - https://docs.anthropic.com/en/docs/about-claude/pricing - verified 2026-05-06
- Claude Sonnet 3.7: $3/MTok input, $15/MTok output - https://docs.anthropic.com/en/docs/about-claude/pricing - verified 2026-05-06
- Claude Haiku 3.5: $0.80/MTok input, $4/MTok output - https://docs.anthropic.com/en/docs/about-claude/pricing - verified 2026-05-06
- Batch processing discount: 50% on input and output tokens - https://docs.anthropic.com/en/docs/about-claude/pricing - verified 2026-05-06

## ChatGPT
- Free: $0/month - https://openai.com/chatgpt/pricing/ - verified 2026-05-06
- Plus: $20/month - https://openai.com/chatgpt/pricing/ - verified 2026-05-06
- Pro: $200/month - https://openai.com/chatgpt/pricing/ - verified 2026-05-06
- Team / Business: $30/user/month monthly, $25/user/month annually - https://openai.com/chatgpt/pricing/ - verified 2026-05-06
- Enterprise: custom - https://openai.com/chatgpt/pricing/ - verified 2026-05-06
- Note: OpenAI's current public copy uses "Business"; the assignment called it "Team", so the UI labels it "Team / Business".

## OpenAI API Direct
- GPT-5.5: $5/MTok input, $0.50/MTok cached input, $30/MTok output - https://openai.com/api/pricing/ - verified 2026-05-06
- GPT-5.4: $2.50/MTok input, $0.25/MTok cached input, $15/MTok output - https://openai.com/api/pricing/ - verified 2026-05-06
- GPT-5.4 mini: $0.75/MTok input, $0.075/MTok cached input, $4.50/MTok output - https://openai.com/api/pricing/ - verified 2026-05-06
- Batch processing: 50% discount where supported - https://openai.com/api/pricing/ - verified 2026-05-06

## Gemini
- Free: $0/month - https://gemini.google/subscriptions/?hl=en-US - verified 2026-05-06
- Google AI Pro: $19.99/month - https://gemini.google/subscriptions/?hl=en-US - verified 2026-05-06
- Google AI Ultra: $249.99/month - https://gemini.google/subscriptions/?hl=en-US - verified 2026-05-06

## Gemini API Direct
- Gemini 3 Pro Preview: $2/MTok input and $12/MTok output for prompts <= 200k tokens; $4/MTok input and $18/MTok output above 200k - https://ai.google.dev/pricing - verified 2026-05-06
- Gemini 3 Flash Preview: $0.50/MTok input and $3/MTok output - https://ai.google.dev/pricing - verified 2026-05-06
- Gemini 2.5 Pro: $1.25/MTok input and $10/MTok output for prompts <= 200k tokens; $2.50/MTok input and $15/MTok output above 200k - https://ai.google.dev/pricing - verified 2026-05-06
- Gemini 2.5 Flash: $0.30/MTok text/image/video input and $2.50/MTok output - https://ai.google.dev/pricing - verified 2026-05-06
- Gemini 2.5 Flash-Lite: $0.10/MTok text/image/video input and $0.40/MTok output - https://ai.google.dev/pricing - verified 2026-05-06

## Windsurf
- Free: $0/month - https://windsurf.com/pricing - verified 2026-05-06
- Pro: $20/month - https://windsurf.com/pricing - verified 2026-05-06
- Max: $200/month - https://windsurf.com/pricing - verified 2026-05-06
- Teams: $40/user/month - https://windsurf.com/pricing - verified 2026-05-06
- Enterprise: custom - https://windsurf.com/pricing - verified 2026-05-06

## Credex Discount Assumption
- The audit engine uses a conservative 20% savings estimate when a user's eligible retail spend is at least $500/month. This is not a vendor list price. It is a product assumption derived from the assignment premise that Credex sells "real and substantial" discounted AI infrastructure credits.
- Source in code: `CREDEX_CREDIT_DISCOUNT_RATE` in `src/lib/audit.ts`.
