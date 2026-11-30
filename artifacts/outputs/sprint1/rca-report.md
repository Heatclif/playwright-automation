# RCA Defect Clustering Report (FINAL)
**Generated:** 2026-11-30T07:38:53.792Z
**Failed Tests:** 4 | **Clusters:** 3 (heal: 2, escalate: 1, skip: 0)

## RCA-001: shared-locator-regression [P2] -> `heal`
- **Signature:** `Test timeout of <MS> exceeded. :: Error: expect(locator).toBeVisible() failed`
- **Blast Radius:** 2 test(s), 2 spec(s), 5 AC(s)
- **Specs:** gen_18_home-page-events-listing.spec.ts, gen_27_error-handling.spec.ts
- **ACs:** AC-HOME-005, AC-ERR-001, AC-ERR-002, AC-ERR-003, AC-ERR-004
  - **AC-HOME-005: Pagination works correctly** (`gen_18_home-page-events-listing.spec.ts`): Test timeout of 30000ms exceeded. | Test timeout of 30000ms exceeded. | Test timeout of 30000ms exceeded. | Error: expect(locator).toBeVisible() failed
    - Trace: `npx playwright show-trace "test-results/eventhub-ui-gen_18_home-pa-11b7d--Pagination-works-correctly-chromium/trace.zip"`
    - DOM Snapshot: `test-results/eventhub-ui-gen_18_home-pa-11b7d--Pagination-works-correctly-chromium/error-context.md`
    - Screenshot: `test-results/eventhub-ui-gen_18_home-pa-11b7d--Pagination-works-correctly-chromium/test-failed-1.png`
  - **AC-ERR-002: Network error handling** (`gen_27_error-handling.spec.ts`): Test timeout of 30000ms exceeded. | Test timeout of 30000ms exceeded. | Test timeout of 30000ms exceeded. | Error: expect(locator).toBeVisible() failed
    - Trace: `npx playwright show-trace "test-results/eventhub-ui-gen_27_error-h-d100a--002-Network-error-handling-chromium/trace.zip"`
    - DOM Snapshot: `test-results/eventhub-ui-gen_27_error-h-d100a--002-Network-error-handling-chromium/error-context.md`
    - Screenshot: `test-results/eventhub-ui-gen_27_error-h-d100a--002-Network-error-handling-chromium/test-failed-1.png`

## RCA-002: product-defect [P2] -> `escalate`
- **Signature:** `Error: expect(received).toBeGreaterThanOrEqual(expected)`
- **Blast Radius:** 1 test(s), 1 spec(s), 4 AC(s)
- **Specs:** gen_26_accessibility.spec.ts
- **ACs:** AC-ACC-001, AC-ACC-002, AC-ACC-003, AC-ACC-004
  - **AC-ACC-001: Color contrast meets WCAG AA** (`gen_26_accessibility.spec.ts`): Error: expect(received).toBeGreaterThanOrEqual(expected) |  | Expected: >= 4.5 | Received:    1.0450258243709754
    - Trace: `npx playwright show-trace "test-results/eventhub-ui-gen_26_accessi-27527-olor-contrast-meets-WCAG-AA-chromium/trace.zip"`
    - DOM Snapshot: `test-results/eventhub-ui-gen_26_accessi-27527-olor-contrast-meets-WCAG-AA-chromium/error-context.md`
    - Screenshot: `test-results/eventhub-ui-gen_26_accessi-27527-olor-contrast-meets-WCAG-AA-chromium/test-failed-1.png`

## RCA-003: test-script-bug [P2] -> `heal`
- **Signature:** `Error: expect(received).toBeLessThan(expected)`
- **Blast Radius:** 1 test(s), 1 spec(s), 2 AC(s)
- **Specs:** gen_28_performance.spec.ts
- **ACs:** AC-PERF-001, AC-PERF-002
  - **AC-PERF-001: Page load time under 3s** (`gen_28_performance.spec.ts`): Error: expect(received).toBeLessThan(expected) |  | Expected: < 3000 | Received:   3386
    - Trace: `npx playwright show-trace "test-results/eventhub-ui-gen_28_perform-47ff3-001-Page-load-time-under-3s-chromium/trace.zip"`
    - DOM Snapshot: `test-results/eventhub-ui-gen_28_perform-47ff3-001-Page-load-time-under-3s-chromium/error-context.md`
    - Screenshot: `test-results/eventhub-ui-gen_28_perform-47ff3-001-Page-load-time-under-3s-chromium/test-failed-1.png`
