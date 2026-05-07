# Tests

Run all tests:

```bash
npm test
```

The test command runs in one Node process with Node 22 type stripping:

```bash
node --experimental-strip-types tests/audit.test.ts
```

## Automated Tests

- `tests/audit.test.ts` - downgrades a two-seat ChatGPT Team / Business workspace to individual Plus and verifies the savings math.
- `tests/audit.test.ts` - detects excess GitHub Copilot paid seats against team size.
- `tests/audit.test.ts` - recommends a cheaper GitHub Copilot Business pilot for small Cursor Business teams that primarily need coding assistance.
- `tests/audit.test.ts` - chooses API optimization over credit sourcing when the API routing savings are larger.
- `tests/audit.test.ts` - keeps efficient solo GitHub Copilot usage without manufacturing savings.
- `tests/audit.test.ts` - downgrades Gemini Ultra to Google AI Pro when the use case does not justify maximum media capacity.

## Lint

Run project lint checks:

```bash
npm run lint
```

The lint script verifies required markdown deliverables, required pricing source domains, and that `.env.example` does not contain obvious secret-like tokens.
