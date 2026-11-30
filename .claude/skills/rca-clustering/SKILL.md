---
name: rca-clustering
description: Cross-suite root-cause analysis and defect clustering from Playwright JSON results, attachments (trace/screenshot/error-context), RTM, and healer analysis. Supports triage (pre-Healer) and final (post-Healer) phases.
---

# RCA Clustering

Group multi-spec Playwright failures into root-cause defect clusters ranked by blast radius, separating `product-defect` and `infra-flake` from healable `shared-locator-regression` and `test-script-bug` clusters.

## Hard Rules

Follow `.ai_documentation/skill-shared-rules.md` (sections 1–4):
- Never read raw Allure MCP report JSON; consume `playwright-results.json` and attachment paths only.
- Never misclassify a `product-defect` as a `test-script-bug` to force a green run (section 3).
- Never modify `.spec.ts`, page objects, or `artifacts/rtm/rtm.json`.
- Never commit or push unless explicitly asked (section 4).

## Deterministic Script

```bash
node .claude/skills/rca-clustering/scripts/cluster-failures.mjs \
  --results artifacts/outputs/sprint1/playwright-results.json \
  --rtm artifacts/rtm/rtm.json \
  --healer artifacts/outputs/sprint1/healer-analysis.json \
  --phase final \
  --out-json artifacts/outputs/sprint1/rca-report.json \
  --out-md artifacts/outputs/sprint1/rca-report.md
```

## Classification Rubric

| Category | Signals | `healerAction` |
|---|---|---|
| `infra-flake` | `502`, `503`, `504`, `429`, `ECONNRESET`, `ETIMEDOUT` | `skip` |
| `product-defect` | HTTP `500`, `toBeGreaterThanOrEqual` (e.g. WCAG contrast `< 4.5`), missing expected app UI (`404` page, error banner, pagination) | `escalate` |
| `test-data-gap` | `401`/`403`/credentials/missing seed data | `escalate` |
| `shared-locator-regression` | Locator/strict-mode/timeout failing across `>= 2` specs on the same signature | `heal` |
| `test-script-bug` | Isolated assertion/syntax/timeout in a single spec | `heal` |

## Evidence & Traces

- Strip ANSI color codes before normalizing error signatures.
- Attach `tracePath`, `screenshotPath`, and `errorContextPath` from `results[].attachments[]` (never unzip or inline binary `trace.zip` into JSON).
- When running as an AI subagent, read `errorContextPath` (`error-context.md`) on demand for DOM/ARIA state evidence.
