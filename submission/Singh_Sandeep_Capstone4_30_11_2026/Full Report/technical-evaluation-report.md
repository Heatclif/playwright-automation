# Capstone Project 4 — Technical Evaluation Report

**Participant:** Singh Sandeep  
**Date:** 30 November 2026  
**System:** Autonomous Multi-Agent QA Orchestration (EventHub Playwright Framework)  
**Latest Verified Run:** `orchestrator-2026-11-30T11-10-06-806Z` (`workflow: full`, `sprint: 1`, commit `64a335b`)  
**Evidence Sources:** `orchestrator-state.json`, `playwright-results.json`, `rca-report.json`, `rca-report.md`, `healer-analysis.json`, `review-findings.json`, `artifacts/rtm/rtm.json`, `artifacts/memory.jsonl`

---

## 1. Accuracy & Performance Metrics (Observed)

### Pipeline & Live Execution Metrics (`orchestrator-state.json`)
| Stage | Outcome | Latency (`durationMs`) | Notes |
|---|---|---|---|
| **Planner** | `57` scenarios (`41` UI, `16` API) | `6 ms` | 1:1 parity with `rtm.json` and `manual-cases.json` |
| **Generator** | `15` grouped spec files (`10` UI, `5` API) | `8 ms` | Domain-grouped (`29` → `15`); `0` coverage gaps remaining |
| **Reviewer** | `24 / 24` specs passed (`100.0%`) | `5 ms` | `0` findings across `tests/eventhub/{ui,api}/` (static + OpenAPI rules) |
| **Live Playwright + Healer** | `52 / 57` tests passed live; `36` RTM `done` (`63.2%`), `21` `needs-human` | `104,197 ms` | `16 / 16` API (`100%`) and `36 / 41` UI tests passed live against EventHub |
| **RCA (`final`)** | `5` failed tests → `4` clusters | `165 ms` | `3` healable (`RCA-002`, `RCA-003`, `RCA-004`), `1` `product-defect` escalated (`RCA-001`) |
| **Total Pipeline** | `overallStatus: "partial"` | **`104,383 ms` (~1.74 min)** | Exited cleanly (`0`); ~17% faster than pre-grouping (`125,508 ms`) |

### Technique & Priority Coverage (`rtm.json`, 57 Total ACs)
| Dimension | Breakdown |
|---|---|
| **Test Techniques** | `functional`: **24** (42.1%), `positive`: **23** (40.4%), `negative`: **6** (10.5%), `boundary`: **4** (7.0%) |
| **Priorities** | `P1`: **7** (12.3%), `P2`: **50** (87.7%) |
| **Skill Eval Suites** | `@add-playwright-test` (`3` cases) + `@rca-clustering` (`3` cases) |

---

## 2. Domain-Grouped Spec & Traceability Summary (57 ACs → 15 Specs)

| Layer | Grouped Spec File | ACs / Endpoints Covered | Live Result |
|---|---|---|---|
| **API** | `tests/eventhub/api/gen_auth.spec.ts` | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` (3) | **3 / 3 passed** |
| **API** | `tests/eventhub/api/gen_bookings.spec.ts` | `GET /bookings`, `POST /bookings`, `GET /bookings/ref/{ref}`, `GET /bookings/{id}`, `DELETE /bookings/{id}` (5) | **5 / 5 passed** |
| **API** | `tests/eventhub/api/gen_events.spec.ts` | `GET /events`, `POST /events`, `GET /events/{id}`, `PUT /events/{id}`, `DELETE /events/{id}` (5) | **5 / 5 passed** |
| **API** | `tests/eventhub/api/gen_health.spec.ts` | `GET /health`, `GET /config` (2) | **2 / 2 passed** |
| **API** | `tests/eventhub/api/gen_performance.spec.ts` | `AC-PERF-003` (1) | **1 / 1 passed** |
| **UI** | `tests/eventhub/ui/gen_auth.spec.ts` | `AC-LOGIN-001` – `AC-LOGIN-004` (4) | **4 / 4 passed** |
| **UI** | `tests/eventhub/ui/gen_home-page-events-listing.spec.ts` | `AC-HOME-001` – `AC-HOME-005` (5) | **4 / 5 passed** (`RCA-003`) |
| **UI** | `tests/eventhub/ui/gen_event-details-page.spec.ts` | `AC-EVENT-001` – `AC-EVENT-005` (5) | **5 / 5 passed** |
| **UI** | `tests/eventhub/ui/gen_booking-flow.spec.ts` | `AC-BOOK-001` – `AC-BOOK-005` (5) | **4 / 5 passed** (`RCA-002`) |
| **UI** | `tests/eventhub/ui/gen_user-profile-my-bookings.spec.ts` | `AC-PROFILE-001` – `AC-PROFILE-004` (4) | **4 / 4 passed** |
| **UI** | `tests/eventhub/ui/gen_admin-functions.spec.ts` | `AC-ADMIN-001` – `AC-ADMIN-004` (4) | **4 / 4 passed** |
| **UI** | `tests/eventhub/ui/gen_responsive-design.spec.ts` | `AC-RESP-001` – `AC-RESP-004` (4) | **4 / 4 passed** |
| **UI** | `tests/eventhub/ui/gen_accessibility.spec.ts` | `AC-ACC-001` – `AC-ACC-004` (4) | **3 / 4 passed** (`RCA-001`) |
| **UI** | `tests/eventhub/ui/gen_error-handling.spec.ts` | `AC-ERR-001` – `AC-ERR-004` (4) | **3 / 4 passed** (`RCA-003`) |
| **UI** | `tests/eventhub/ui/gen_performance.spec.ts` | `AC-PERF-001` – `AC-PERF-002` (2) | **1 / 2 passed** (`RCA-004`) |

---

## 3. Observed Failure Modes

### A. Live Application / Test Failures (`rca-report.json`)
1. **`RCA-001` (`product-defect` → `escalate`):** `gen_accessibility.spec.ts` (`AC-ACC-001`) failed live WCAG AA contrast check (`toBeGreaterThanOrEqual`). Escalated rather than weakened.
2. **`RCA-003` (`shared-locator-regression` → `heal`, 2 tests):** `expect(locator).toBeVisible()` timed out in `gen_error-handling.spec.ts` and `gen_home-page-events-listing.spec.ts`.
3. **`RCA-002` (`test-script-bug` → `heal`):** `page.waitForResponse` timed out in `gen_booking-flow.spec.ts`.
4. **`RCA-004` (`test-script-bug` → `heal`):** `page.goto` timed out in `gen_performance.spec.ts`.

### B. Engineering Failure Modes Identified & Fixed During Build
1. **Stubbed CLI vs. real specs:** Initial `scripts/orchestrate.ts` ignored `requirements.md` and emitted `TODO` placeholders; resolved with real Markdown/OpenAPI parsing, EventHub page-object/API-fixture specs, and JSON reporter ingestion.
2. **False timeout clustering & substring classification:** `cluster-failures.mjs` initially matched `502` inside a floating-point contrast ratio and merged unrelated timeouts; fixed with word-boundary regexes and stack/assertion signature normalization.
3. **Spec fragmentation & unused MCP token bloat:** Consolidated 29 fragmented specs into 15 domain-grouped specs (`~17%` faster live run) and added explicit `tools:` front-matter to all 7 sub-agents so unused MCP schemas are not loaded.

---

## 4. Guardrails & Execution Memory Verification

| Guardrail | Mechanism | Observed Trigger / Proof |
|---|---|---|
| **Token Budget Cap** | `--max-tokens` / `--tokens-used` pre-phase check | Verified with `--max-tokens 1000 --tokens-used 1500`: halted before `planner` with `budgetExceeded: true` and `overallStatus: "aborted-guardrail"`. |
| **Latency Budget Cap** | `--max-duration-ms` (default `300,000 ms`) | Tracked per stage (`pipelineDurationMs: 104,383 < 300,000`, `durationExceeded: false`). |
| **Persistent Execution Memory** | `artifacts/memory.jsonl` (`loadMemory` / `appendMemory`) | `69` entries read / `22` entries written; tags recurring `needs-human` failures (`seenInMemory`). |
| **Least-Privilege Agent Tools** | `tools:` in `.claude/agents/*.md` front-matter | `allure-report` MCP scoped to `healer.md`; `playwright` MCP to `generator.md` + `healer.md`; read-only on `reviewer.md` + `vidura.md`. |
| **No Test Weakening / Loop Bounds** | `.ai_documentation/skill-shared-rules.md` + `--maxIterations` | `RCA-001` escalated instead of loosened; gap loop stops at `0` gaps. |

---

## 5. Quantified Efficiency vs. Traditional Manual Authoring

| Activity (57 ACs across 15 UI & API Specs) | Traditional Manual Baseline (Estimated) | Autonomous Multi-Agent Pipeline (Observed) | Improvement |
|---|---|---|---|
| **Requirements → Plan, RTM & Manual Cases** | ~4–6 hours (manual parsing + spreadsheet RTM) | **`6 ms`** (deterministic CLI) / ~2 min (LLM subagent) | **>98% faster** |
| **Spec Authoring (`15` grouped UI/API specs)** | ~2–3 days (~16–24 hours) | ~10–15 min (parallel UI + API `@generator` subagents) | **~95%+ faster** |
| **Code Review (`24` specs + OpenAPI check)** | ~2–4 hours peer review | **`5 ms`** (static/OpenAPI gate) + ~2 min (`@reviewer` subagent) | **>95% faster** |
| **Live Execution + Failure Triage & RCA** | ~1–2 hours manual log inspection | **`104.4 s`** end-to-end (live Playwright + `triage`/`final` RCA) | **~97% faster** |
