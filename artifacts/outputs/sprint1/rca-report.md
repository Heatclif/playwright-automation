# RCA Defect Clustering Report (FINAL)
**Generated:** 2026-11-30T12:43:50.811Z
**Failed Tests:** 3 | **Clusters:** 2 (heal: 1, escalate: 1, skip: 0)

## RCA-002: shared-locator-regression [P2] (known-recurring) -> `heal`
- **Signature:** `Error: expect(locator).toBeVisible() failed`
- **Blast Radius:** 2 test(s), 2 spec(s), 2 AC(s)
- **Specs:** gen_error-handling.spec.ts, gen_home-page-events-listing.spec.ts
- **ACs:** AC-ERR-002, AC-HOME-005
- **Prior Memory (2026-11-30T12:33:54.725Z):** decision=`heal` — Recurring shared-locator-regression already seen in prior memory (2026-11-30T12:26:20.972Z); avoid repeating failed fix.
- **Prior Notes:** RCA triage action=heal; inspect test-results error-context.md for gen_error-handling.spec.ts.
  - **AC-ERR-002: Network error handling** (`gen_error-handling.spec.ts`): Error: expect(locator).toBeVisible() failed |  | Locator: getByText(/error|failed|unable|no events/i).first() | Expected: visible
    - Trace: `npx playwright show-trace "test-results/eventhub-ui-gen_error-hand-39a8f--002-Network-error-handling-chromium/trace.zip"`
    - DOM Snapshot: `test-results/eventhub-ui-gen_error-hand-39a8f--002-Network-error-handling-chromium/error-context.md`
    - Screenshot: `test-results/eventhub-ui-gen_error-hand-39a8f--002-Network-error-handling-chromium/test-failed-1.png`
  - **AC-HOME-005: Pagination works correctly** (`gen_home-page-events-listing.spec.ts`): Error: expect(locator).toBeVisible() failed |  | Locator: getByRole('button', { name: /next/i }) | Expected: visible
    - Trace: `npx playwright show-trace "test-results/eventhub-ui-gen_home-page--5b42f--Pagination-works-correctly-chromium/trace.zip"`
    - DOM Snapshot: `test-results/eventhub-ui-gen_home-page--5b42f--Pagination-works-correctly-chromium/error-context.md`
    - Screenshot: `test-results/eventhub-ui-gen_home-page--5b42f--Pagination-works-correctly-chromium/test-failed-1.png`

## RCA-001: product-defect [P2] (known-recurring) -> `escalate`
- **Signature:** `Error: expect(received).toBeGreaterThanOrEqual(expected)`
- **Blast Radius:** 1 test(s), 1 spec(s), 1 AC(s)
- **Specs:** gen_accessibility.spec.ts
- **ACs:** AC-ACC-001
- **Prior Memory (2026-11-30T12:28:06.767Z):** decision=`escalate` — RCA-001 (known-recurring): 1 test(s) across 1 spec(s).
- **Prior Notes:** ACs: AC-ACC-001
  - **AC-ACC-001: Color contrast meets WCAG AA** (`gen_accessibility.spec.ts`): Error: expect(received).toBeGreaterThanOrEqual(expected) |  | Expected: >= 4.5 | Received:    1.0450258243709754
    - Trace: `npx playwright show-trace "test-results/eventhub-ui-gen_accessibil-9daf2-olor-contrast-meets-WCAG-AA-chromium/trace.zip"`
    - DOM Snapshot: `test-results/eventhub-ui-gen_accessibil-9daf2-olor-contrast-meets-WCAG-AA-chromium/error-context.md`
    - Screenshot: `test-results/eventhub-ui-gen_accessibil-9daf2-olor-contrast-meets-WCAG-AA-chromium/test-failed-1.png`
