# RCA Defect Clustering Report (FINAL)
**Generated:** 2026-11-30T11:11:51.171Z
**Failed Tests:** 5 | **Clusters:** 4 (heal: 3, escalate: 1, skip: 0)

## RCA-003: shared-locator-regression [P1] -> `heal`
- **Signature:** `Test timeout of <MS> exceeded. :: Error: expect(locator).toBeVisible() failed`
- **Blast Radius:** 2 test(s), 2 spec(s), 9 AC(s)
- **Specs:** gen_error-handling.spec.ts, gen_home-page-events-listing.spec.ts
- **ACs:** AC-ERR-001, AC-ERR-002, AC-ERR-003, AC-ERR-004, AC-HOME-001, AC-HOME-002, AC-HOME-003, AC-HOME-004, AC-HOME-005
  - **AC-ERR-002: Network error handling** (`gen_error-handling.spec.ts`): Test timeout of 30000ms exceeded. | Test timeout of 30000ms exceeded. | Test timeout of 30000ms exceeded. | Error: expect(locator).toBeVisible() failed
    - Trace: `npx playwright show-trace "test-results/eventhub-ui-gen_error-hand-39a8f--002-Network-error-handling-chromium/trace.zip"`
    - DOM Snapshot: `test-results/eventhub-ui-gen_error-hand-39a8f--002-Network-error-handling-chromium/error-context.md`
    - Screenshot: `test-results/eventhub-ui-gen_error-hand-39a8f--002-Network-error-handling-chromium/test-failed-1.png`
  - **AC-HOME-005: Pagination works correctly** (`gen_home-page-events-listing.spec.ts`): Test timeout of 30000ms exceeded. | Test timeout of 30000ms exceeded. | Test timeout of 30000ms exceeded. | Error: expect(locator).toBeVisible() failed
    - Trace: `npx playwright show-trace "test-results/eventhub-ui-gen_home-page--5b42f--Pagination-works-correctly-chromium/trace.zip"`
    - DOM Snapshot: `test-results/eventhub-ui-gen_home-page--5b42f--Pagination-works-correctly-chromium/error-context.md`
    - Screenshot: `test-results/eventhub-ui-gen_home-page--5b42f--Pagination-works-correctly-chromium/test-failed-1.png`

## RCA-001: product-defect [P2] -> `escalate`
- **Signature:** `Error: expect(received).toBeGreaterThanOrEqual(expected)`
- **Blast Radius:** 1 test(s), 1 spec(s), 4 AC(s)
- **Specs:** gen_accessibility.spec.ts
- **ACs:** AC-ACC-001, AC-ACC-002, AC-ACC-003, AC-ACC-004
  - **AC-ACC-001: Color contrast meets WCAG AA** (`gen_accessibility.spec.ts`): Error: expect(received).toBeGreaterThanOrEqual(expected) |  | Expected: >= 4.5 | Received:    1.0450258243709754
    - Trace: `npx playwright show-trace "test-results/eventhub-ui-gen_accessibil-9daf2-olor-contrast-meets-WCAG-AA-chromium/trace.zip"`
    - DOM Snapshot: `test-results/eventhub-ui-gen_accessibil-9daf2-olor-contrast-meets-WCAG-AA-chromium/error-context.md`
    - Screenshot: `test-results/eventhub-ui-gen_accessibil-9daf2-olor-contrast-meets-WCAG-AA-chromium/test-failed-1.png`

## RCA-002: test-script-bug [P2] -> `heal`
- **Signature:** `TimeoutError: page.waitForResponse: Timeout <MS> exceeded while waiting for event "response" :: TimeoutError: page.waitForResponse: Timeout <MS> exceeded while waiting for event "response"`
- **Blast Radius:** 1 test(s), 1 spec(s), 5 AC(s)
- **Specs:** gen_booking-flow.spec.ts
- **ACs:** AC-BOOK-001, AC-BOOK-002, AC-BOOK-003, AC-BOOK-004, AC-BOOK-005
  - **AC-BOOK-003: Price calculation is correct** (`gen_booking-flow.spec.ts`): TimeoutError: page.waitForResponse: Timeout 10000ms exceeded while waiting for event "response" | TimeoutError: page.waitForResponse: Timeout 10000ms exceeded while waiting for event "response" |     at EventsPage.waitForResults (C:\Users\Sandeep\OneDrive - R Systems International Ltd\Data\Projects\QE_AI_Excellence\Capstone\playwright-automation\src\eventhub\ui\pages\EventsPage.ts:29:32) |     at EventsPage.search (C:\Users\Sandeep\OneDrive - R Systems International Ltd\Data\Projects\QE_AI_Excellence\Capstone\playwright-automation\src\eventhub\ui\pages\EventsPage.ts:37:16)
    - Trace: `npx playwright show-trace "test-results/eventhub-ui-gen_booking-fl-0cdc5-rice-calculation-is-correct-chromium/trace.zip"`
    - DOM Snapshot: `test-results/eventhub-ui-gen_booking-fl-0cdc5-rice-calculation-is-correct-chromium/error-context.md`
    - Screenshot: `test-results/eventhub-ui-gen_booking-fl-0cdc5-rice-calculation-is-correct-chromium/test-failed-1.png`

## RCA-004: test-script-bug [P2] -> `heal`
- **Signature:** `TimeoutError: page.goto: Timeout <MS> exceeded. :: TimeoutError: page.goto: Timeout <MS> exceeded.`
- **Blast Radius:** 1 test(s), 1 spec(s), 3 AC(s)
- **Specs:** gen_performance.spec.ts
- **ACs:** AC-PERF-001, AC-PERF-002, AC-PERF-003
  - **AC-PERF-001: Page load time under 3s** (`gen_performance.spec.ts`): TimeoutError: page.goto: Timeout 10000ms exceeded. | Call log: |   - navigating to "https://eventhub.rahulshettyacademy.com/", waiting until "load" |
    - Trace: `npx playwright show-trace "test-results/eventhub-ui-gen_performanc-a6839-001-Page-load-time-under-3s-chromium/trace.zip"`
    - DOM Snapshot: `test-results/eventhub-ui-gen_performanc-a6839-001-Page-load-time-under-3s-chromium/error-context.md`
    - Screenshot: `test-results/eventhub-ui-gen_performanc-a6839-001-Page-load-time-under-3s-chromium/test-failed-1.png`
