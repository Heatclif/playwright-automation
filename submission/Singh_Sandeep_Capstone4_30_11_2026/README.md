# Capstone Project 4 Submission — Autonomous Multi-Agent QA Orchestration

**Participant:** Singh Sandeep  
**Date:** 30 November 2026  
**Capstone:** Project 4 — Autonomous Multi-Agent QA Orchestration  
**Submission:** `Singh_Sandeep_Capstone4_30_11_2026`  
**Target System:** EventHub (UI + API Playwright Automation Framework, branch `feat_orchestrator`, commit `64a335b`)

---

## 1. Submission Structure

| Folder | Contents | Status |
|---|---|---|
| `Summary/` | Exit checkpoint summary with key live run metrics, agent roles, and governance compliance | Complete |
| `Full Report/` | Technical evaluation report with 57-AC traceability, failure modes, guardrails, memory proof, and ROI % | Complete |
| `architecture/` | System architecture document: pattern justification, alternatives, Mermaid workflow diagram, `tools:` scoping, guardrails | Complete |
| `evidence/` | Self-contained, secret-free artifacts: inputs, RTM, `memory.jsonl`, Sprint 1 outputs, `.claude/` agents & skills, `.ai_documentation/`, and EventHub framework | Complete |

*(Note: `demo/` is omitted from this package per submission instructions.)*

---

## 2. Folder Hierarchy

```text
Singh_Sandeep_Capstone4_30_11_2026/
├── README.md                                  # Submission overview and quick-start commands
├── Summary/
│   └── exit-checkpoint-summary.md             # Key results, live run stats, governance compliance
├── Full Report/
│   └── technical-evaluation-report.md         # Accuracy, 57-AC traceability, failure modes, guardrails, ROI
├── architecture/
│   └── agent-orchestrator-architecture.md     # Orchestrator->Sub-Agent architecture, diagram, guardrails
└── evidence/
    ├── input/
    │   ├── requirements.md                    # 41 UI acceptance criteria across 10 feature areas
    │   └── openapi.json                       # 16 API operations across Auth, Bookings, Events, Health/Config
    ├── rtm/
    │   └── rtm.json                           # Cross-sprint Requirements Traceability Matrix (57 ACs)
    ├── memory.jsonl                           # Append-only execution memory & guardrail telemetry
    ├── outputs/sprint1/                       # Latest verified full pipeline outputs (orchestrator-2026-11-30T11-10-06-806Z)
    ├── .claude/                               # Canonical sub-agent definitions (with scoped tools:) & skills + evals
    ├── .ai_documentation/                     # Framework conventions and shared agent rules
    └── eventhub-framework/                    # EventHub Playwright framework & scripts/orchestrate.ts (no node_modules/.env)
```

---

## 3. Running the Pipeline

From `evidence/eventhub-framework/` (after `npm install`, `npx playwright install chromium`, and configuring `.env` from `.env.example`):

```powershell
# Full autonomous pipeline with live Playwright execution (generated domain-grouped specs)
npx tsx scripts/orchestrate.ts full --run-playwright true --playwright-scope generated

# Verify token budget guardrail enforcement
npx tsx scripts/orchestrate.ts full --max-tokens 1000 --tokens-used 1500
```
