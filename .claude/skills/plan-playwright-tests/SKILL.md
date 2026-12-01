---
name: plan-playwright-tests
description: Create a compact, prioritized Markdown test plan from an OpenAPI specification for API tests and/or a UI design document for UI tests. Group cases by functionality and cover supported positive, negative, edge and boundary scenarios. Use when asked to plan test cases from an API spec or UI design before generating Playwright tests.
---

# Plan Playwright tests

Create a concise Markdown test plan that can be passed directly to `.claude/skills/add-playwright-test/SKILL.md`. Follow `.ai_documentation/skill-shared-rules.md`, sections 3 and 4.

## 1. Identify the source

- API cases come from the supplied OpenAPI spec (`openapi.spec` or an equivalent OpenAPI file).
- UI cases come from the supplied UI design document.
- Accept either source or both. If a requested source is missing or unreadable, ask for it; do not fill gaps by guessing.
- If both are supplied, combine them in one plan and group related API/UI cases under the same functional group where appropriate.

## 2. Derive and prioritize scenarios

- Read the source and identify functionality, operations/screens, documented rules, and observable outcomes.
- Include distinct applicable happy-path, negative, edge, and boundary scenarios. Cover documented required/optional inputs, formats, enums, limits, authorization, error states, empty states, and alternate flows when present.
- For boundary cases, use only limits stated or clearly implied by the source. Do not invent validation rules, status codes, UI behavior, or test data.
- Avoid duplicate cases and unbounded input combinations. Include each materially different behavior once; mark unresolved requirements as a coverage gap instead of asserting an assumption.
- Assign each case a priority and severity:
  - Priority: `P0` release-blocking/core access; `P1` major user journey or important contract; `P2` standard behavior; `P3` low-impact/secondary behavior.
  - Severity: `S1` blocker/data or broad service impact; `S2` major functionality broken; `S3` limited functionality/validation issue; `S4` cosmetic or minor impact.
  - Judge severity by impact if the behavior fails, not by likelihood or priority. Use the same labels consistently.

## 3. Write the output

Create one Markdown file. Use the path the user requested; otherwise use `test-plan.md` at the workspace root. If that file already exists, ask before overwriting it.

- Use sequential functional groups (`Group-01`, `Group-02`, ...), named by feature (for example, `Authentication`, `Event creation`).
- Keep titles and assertions short but specific enough for the generator to implement without rediscovering the intended behavior.
- Do not include request or response bodies, payload examples, credentials, tokens, or real personal data. State API expectations as concise status/field-level assertions only.
- Do not add code, selectors, fixtures, or implementation details.
- Add a brief `Coverage gaps` section only when the source leaves material behavior undefined. Do not add a narrative summary or duplicate the source.

Use this compact structure, omitting API or UI sections when that source was not provided:

```md
# Test Plan
Sources: `<api spec path>`; `<UI design path>`

## Group-01 — Authentication

### API

#### POST `/auth/register`

| # | Test Name | Category | Priority | Severity | Assertions |
|---|---|---|---|---|---|
| 1 | registers a new user successfully | ✅ Happy | P1 | S2 | Status 201; success is true; token is non-empty; user id is an integer; returned email matches input |
| 2 | rejects duplicate email registration | ❌ Negative | P2 | S3 | Status 400; success is false; error identifies duplicate registration |

### UI

| # | Test Name | Category | Priority | Severity | Assertions |
|---|---|---|---|---|---|
| 1 | signs in with valid credentials | ✅ Happy | P1 | S2 | User reaches the authenticated landing page |
```

For API cases, use one endpoint heading per operation and restart row numbering within each endpoint. Use these category labels consistently: `✅ Happy`, `❌ Negative`, `🔲 Boundary`, and `⚠️ Edge`. Assertions may name status codes and response field paths/expected properties, but must never reproduce a request or response body.

## 4. Handoff

Return the created file path and a short count of functional groups and API/UI cases. Tell the user to provide that plan to `add-playwright-test`; do not generate or modify automated tests in this skill.
