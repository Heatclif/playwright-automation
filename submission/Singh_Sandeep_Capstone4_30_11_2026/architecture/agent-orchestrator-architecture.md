# Agent Orchestrator Architecture — Autonomous Multi-Agent QA

**Participant:** Singh Sandeep  
**Date:** 30 November 2026  
**Project:** Capstone Project 4 — Autonomous Multi-Agent QA Orchestration (EventHub Playwright Framework)

---

## 1. Chosen Architecture: Central Orchestrator + Specialized Sub-Agents + Deterministic CLI

The system implements a **hybrid Orchestrator → Sub-Agent** architecture where:
- A central **Orchestrator** (`@orchestrator` / `scripts/orchestrate.ts`) owns state transitions, RTM persistence (`artifacts/rtm/rtm.json`), execution memory (`artifacts/memory.jsonl`), and hard latency/token guardrails.
- Specialist **Sub-Agents** (`.claude/agents/*.md`) own domain reasoning, test authoring, adversarial review, healing, and cross-suite RCA:
  - `@planner` — parses `requirements.md` and `openapi.json` into UI/API scenarios and RTM entries.
  - `@generator` — authors manual cases and domain-grouped Playwright specs (`tests/eventhub/{ui,api}/gen_<domain>.spec.ts`) via `@add-playwright-test`.
  - `@reviewer` — adversarially audits specs (14 framework rules + OpenAPI schema alignment) and manual cases via `@review-framework-code`.
  - `@rca` — clusters failures across `playwright-results.json` and attachments (`trace.zip`, screenshots, `error-context.md`) in `triage` (pre-Healer) and `final` (post-Healer) phases.
  - `@healer` — executes live Playwright, consults `artifacts/memory.jsonl`, reproduces/fixes repairable script bugs via `@script-healer`, and escalates `product-defect` clusters.
  - `@vidura` — standalone TypeScript KISS/YAGNI/DRY/SOLID reviewer (outside the automated pipeline).

---

## 2. End-to-End Pipeline Flow

```mermaid
flowchart TD
    IN["Inputs: requirements.md + openapi.json"] --> G1["Guardrail Check (Duration & Token Budget)"]
    G1 -->|Within Budget| PL["Phase 1: Planner (@planner)"]
    G1 -->|Exceeded| ABORT["Exit: aborted-guardrail"]
    PL --> GEN["Phase 2: Generator (@generator, domain-grouped UI & API)"]
    GEN --> GAP["Phase 3: Bounded Gap Analysis Loop"]
    GAP --> REV["Phase 4: Reviewer (@reviewer, 14 rules + OpenAPI)"]
    REV --> PW["Phase 5a: Live Playwright Execution (Chromium)"]
    PW --> TRIAGE["Phase 5b: RCA Triage (@rca, phase=triage)"]
    TRIAGE --> HEAL["Phase 5c: Healer (@healer + memory.jsonl)"]
    HEAL --> FINAL["Phase 6: RCA Final Clustering (@rca, phase=final)"]
    FINAL --> OUT["Outputs: orchestrator-state.json, rtm.json, memory.jsonl, rca-report.md"]
```

---

## 3. Alternative Patterns Considered

| Pattern | Why Considered | Verdict & Reason |
|---|---|---|
| **A. Monolithic Single Agent** | Simplest prompt setup; zero handoff logic. | **Rejected** — no adversarial separation between author and reviewer; high token bloat from loading all tools/MCPs at once. |
| **B. Uncoordinated Sequential Scripts** | Simple file-based handoff. | **Rejected** — lacks central guardrail enforcement (`--max-duration-ms`, `--max-tokens`), gap-loop bounds, and triage-to-healer routing. |
| **C. Peer-to-Peer Agent Mesh** | Flexible agent-to-agent messaging. | **Rejected** — non-deterministic routing, harder to bound loops or guarantee RTM single-source-of-truth integrity. |

---

## 4. Least-Privilege Tool Scoping & Token Efficiency

Every canonical agent in `.claude/agents/*.md` declares an explicit `tools:` list in its YAML front-matter so unused MCP schemas never consume prompt tokens:

| Agent | Declared `tools:` | MCPs Loaded |
|---|---|---|
| `@orchestrator` | `Read, Write, Edit, Bash, Glob, Grep, Agent` | None |
| `@planner` | `Read, Write, Glob, Grep` | None |
| `@generator` | `Read, Write, Edit, Bash, Glob, Grep, mcp__playwright__*` | Playwright MCP only |
| `@reviewer` | `Read, Glob, Grep` | None (read-only) |
| `@healer` | `Read, Write, Edit, Bash, Glob, Grep, mcp__allure-report__*, mcp__playwright__*` | Allure + Playwright MCP |
| `@rca` | `Read, Write, Bash, Glob, Grep` | None (uses `cluster-failures.mjs` + `error-context.md`) |
| `@vidura` | `Read, Glob, Grep` | None (read-only) |

**RCA Data Source Design:** `@rca` reads compact `rca-report.json` (generated in Node by `cluster-failures.mjs` from `playwright-results.json`) and on-demand `error-context.md` DOM snapshots—incurring **0 MCP schema tokens** per turn while preserving `trace.zip` and screenshot evidence links. `allure-report` MCP is reserved for `@healer` when triaging 5-run CI history from `allure-report_combined`.

---

## 5. Guardrails & Execution Memory

1. **Hard Latency Budget (`--max-duration-ms`, default `300,000 ms`):** Checked before each stage (`checkGuardrails`); records per-stage `durationMs` and `pipelineDurationMs`, aborting cleanly (`aborted-guardrail`) if exceeded.
2. **Hard Token Budget (`--max-tokens`, default `100,000`):** Checked before each stage; verified via `--max-tokens 1000 --tokens-used 1500` abort test.
3. **Bounded Loops:** Gap analysis (`--max-gap-iterations`) stops when `gapsDetected == 0` or gaps stop decreasing; pipeline iterations (`--maxIterations`) and heal retries (`maxAttempts = 2`) prevent infinite repair loops.
4. **Persistent Execution Memory (`artifacts/memory.jsonl`):** Appends per-stage/per-run telemetry (`loadMemory` / `appendMemory`) and flags recurring `needs-human` failures (`seenInMemory`) so agents do not repeat failed fixes.
5. **No Test Weakening (`.ai_documentation/skill-shared-rules.md`):** Product defects (e.g., `RCA-001` WCAG contrast failure) are escalated rather than masked by relaxing assertions.
