# Test Plan
Sources: existing specs `tests/eventhub/api/*.spec.ts` and `tests/eventhub/ui/*.spec.ts` (no OpenAPI/UI design document supplied)

## Group-01 — Hybrid: Registration and login

### Hybrid (API + UI)

| # | Test Name | Category | Priority | Severity | Assertions |
|---|---|---|---|---|---|
| 1 | registers a new user through the UI and logs in with it | ✅ Happy | P0 | S1 | Registration via UI succeeds; logging in with the new credentials reaches the authenticated landing page; nav shows the new user's email |
| 2 | user registered through the UI can authenticate against the API | ✅ Happy | P1 | S2 | UI registration succeeds; API login with same credentials returns status 200; token is non-empty; user email matches the registered email |

## Group-02 — Hybrid: Event creation and booking

### Hybrid (API + UI)

| # | Test Name | Category | Priority | Severity | Assertions |
|---|---|---|---|---|---|
| 1 | event created via API can be found and booked in the UI | ✅ Happy | P0 | S1 | API create returns 201; event is found by title in UI search; booking confirmation shows a booking reference; confirmation Total equals event price × tickets |
| 2 | UI booking reduces available seats reported by the API | ✅ Happy | P1 | S2 | After UI booking of N tickets, API GET event availableSeats equals totalSeats minus N |
| 3 | booking cancelled in the UI restores seats and shows cancelled status in the API | ⚠️ Edge | P2 | S2 | UI cancel shows success message; API booking status is cancelled; API event availableSeats returns to totalSeats |

## Coverage gaps
- No UI registration page object exists in the framework (only `LoginPage`), and the registration screen's fields/validation are undocumented; Group-01 needs the registration flow discovered from the live app.
