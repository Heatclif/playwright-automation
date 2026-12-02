# API layer conventions

API tests live in `tests/eventhub/api/` and need no browser: `api/api-fixtures.ts` never requests one, so there is no separate Playwright project.
Run one tag locally: `npx playwright test --project=chromium --grep @api_auth`. In CI they run in the `api-regression` job.

## Structure (`src/eventhub/api/`)

| Path | Role |
| --- | --- |
| `api-client.ts` | `ApiClient`: wraps Playwright `APIRequestContext` (get/post/put/patch/delete), bearer token, typed `ApiResponse`, request/response logging. |
| `auth-api.ts`, `events-api.ts`, `bookings-api.ts`, `health-api.ts` | One class per endpoint group. Methods only call the client; **no assertions**. |
| `builders/` | Fluent payload/query builders (`AuthBuilder`, `EventBuilder`, `BookingBuilder`, `*FilterBuilder`). |
| `data/api-test-data.ts` | Data layer: static values and generators (`generateNewUser`, `generateUniqueEvent`). |
| `types.ts` | Request/response types. |

## Fixtures (`src/eventhub/api/api-fixtures.ts`)

(Specs that also drive the UI use `hybrid/hybrid-fixtures.ts` instead, see `spec-writing-conventions.md`; it reuses `buildApiServices` from here.)

API specs import `test`/`expect` from `src/eventhub/api/api-fixtures` (UI specs use `ui/ui-fixtures.ts`) and take services from fixtures; they do not
build or dispose an `ApiClient` themselves.

| Fixture | Gives |
| --- | --- |
| `api` | `{ client, authApi, eventsApi, bookingsApi, healthApi }`, unauthenticated. Use for register/login/health and negative auth tests. |
| `authedApi` | Same shape, already logged in as `USER` (status 200 and token asserted in the fixture). Use for events/bookings. |

```ts
test('creates an event', async ({ authedApi: { eventsApi } }) => { ... });
```

A new endpoint group = new `*Api` class + add it to `ApiServices` and `buildApiServices` in `api/api-fixtures.ts`.

Flow in a spec: data layer -> builder -> `*Api` method -> assertions in the spec (assertions stay in specs, as for UI).

## Rules

- **Paths have no required leading slash.** `ApiClient` forces the base URL to end in `/` and strips leading slashes from paths.
  A leading `/` in `new URL(path, baseURL)` would drop the `/api` segment and cause a 404.
- **Credentials**: every test except registration uses `apiTestData.auth.credentials`, which is `USER` from `config.ts`
  (`EVENTHUB_EMAIL` / `EVENTHUB_PASSWORD`, same account as the UI, no defaults). Registration uses `generateNewUser()`.
- **Login is asserted in the `authedApi` fixture** (status 200 and a token), so a bad login fails there and not as a later 401.
- **Prices are strings** in API responses (`"999"`, `"1998"`): `EventItem.price` and `BookingItem.totalPrice` are typed `string`; compare with `Number(...)` or against `.toString()`. Request payloads (`CreateEventInput.price`) stay `number`.
- **ID parameters** on `get_event_by_id`, `update_event`, `delete_event`, `get_booking_by_id` and `cancel_booking` accept `number | string`, so specs can send a malformed ID (`apiTestData.events.invalidId`) in negative tests.
- **Cancelling deletes**: `DELETE /bookings/:id` removes the booking (a second cancel or a GET returns 404), so `status=cancelled` listings are normally empty.
- **Booking refs** are `<letter>-<6 alphanumerics>` with a varying prefix; match `/^[A-Z]-[A-Z0-9]{6}$/`.
- **Logging**: each call is printed to the console and attached to the test (so it appears in Allure). `password`, `token` and
  `authorization` values are masked as `***` by `redact()` in `api-client.ts`. Add any new secret field name to `SENSITIVE_KEYS`.
- API URL: `API_BASE_URL` in `config.ts` (`EVENTHUB_API_URL`, default `https://api.eventhub.rahulshettyacademy.com/api`) is the only place the default lives; `ApiClient` imports it.
- **No browser for API tests**: `api/api-fixtures.ts` extends plain `@playwright/test` and has no UI login, so API specs never launch a browser. Don't import `ui/ui-fixtures.ts` in API specs (its `storageState` logs in through the UI for every test).
- **Parallel workers**: CI runs with `workers: 1`. Locally, many workers creating events at once can make the backend return
  404 `Record not found` on `POST /events`; if that happens run with `--workers=1`.
- Prefer unique data per test (`generateUniqueEvent`) since the backend is shared. Event dates in `api-test-data.ts` are generated with the exported `futureDate()` helper (N days from now, UTC; import it in specs that build events inline), so they never go stale; do not hardcode dates.

## Tags

| Tag | Spec |
| --- | --- |
| `@api_auth` | `api-auth.spec.ts` |
| `@api_events` | `api-events.spec.ts` |
| `@api_bookings` | `api-bookings.spec.ts` |
| `@api_health` | `api-health.spec.ts` |

All are in the `api-regression` matrix in `regression.yml` (see `github-actions-tags.md`).
