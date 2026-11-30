# RTM & Scenario Contract (Source of Truth)

Shared contract for `@planner`, `@generator`, `@reviewer`, `@healer`, and `workflow-router`.

## Canonical Path

- **RTM file:** `artifacts/rtm/rtm.json`

## Entry Schema

```json
{
  "acId": "<stable AC-ID or OpenAPI operationId / METHOD-path>",
  "acText": "<acceptance criterion or operation summary>",
  "story": "<user story or endpoint group>",
  "technique": "positive | negative | boundary | equivalence | functional | error guessing",
  "priority": "P1 | P2",
  "tags": ["@regression", "@ui | @api", "@smoke"],
  "manualCaseId": "<matching id in sprint manual-cases.json>",
  "specFile": "<spec filename>",
  "status": "planned | manual-reviewed | automated-generated | done | needs-human | superseded | removed",
  "lastGenerated": "<ISO-8601 timestamp>"
}
```

## Status Lifecycle

1. `planned` — Added by `@planner` (or normalized from missing `status`).
2. `manual-reviewed` — Promoted by `@reviewer` (`source: "manual"`) when manual cases pass review.
3. `automated-generated` — Promoted by `@generator` when `.spec.ts` files are generated.
4. `done` / `needs-human` — Updated by `@healer` after live test execution (`done` on pass, `needs-human` if unresolved after `maxAttempts`).
5. `superseded` / `removed` — Marked by `@planner` / `@generator` when an AC is modified or deleted in `artifacts/inputs/requirements.md`.

## Shared Planning & Generation Rules

- **Deduplication:** Always read `artifacts/rtm/rtm.json` before generating; skip ACs already covered unless `superseded`.
- **Priority inference:** `P1` for login/auth/critical/health/smoke; `P2` for error, boundary, negative, and secondary flows.
- **Tag inference:** Infer `@ui` or `@api`, `@regression`, `@smoke` (for `P1`), and feature tags (`@auth`, `@events`, `@bookings`, `@admin`) from the AC.
- **Clustering:** Related ACs/scenarios in the same story may be grouped into a single `.spec.ts` file.
