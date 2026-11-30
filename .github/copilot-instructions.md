# GitHub Copilot Instructions

**Canonical registry:** [AGENTS.md](../AGENTS.md)  
**Framework conventions:** [.ai_documentation/README.md](../.ai_documentation/README.md)

## Agents & Skills (Thin Pointer)

- **Canonical workflow agents:** `.claude/agents/<name>.md` (`orchestrator`, `planner`, `generator`, `reviewer`, `healer`, `rca`) — wrapped in `.agents/agents/` and `.github/agents/`. Standalone `@vidura` remains at `.agents/agents/vidura/vidura.md`.
- **Canonical skills:** `.claude/skills/<name>/SKILL.md` (`add-playwright-test`, `failure-analysis`, `git-commit`, `orchestrator`, `rca-clustering`, `review-framework-code`, `script-healer`, `workflow-router`) — wrapped in `.agents/skills/`.
- **Canonical paths:**
  - Inputs: `artifacts/inputs/requirements.md`, `artifacts/inputs/openapi.json`
  - Cross-sprint RTM: `artifacts/rtm/rtm.json`
  - Sprint outputs: `artifacts/outputs/sprint<N>/`
  - Playwright specs: `tests/eventhub/ui/` and `tests/eventhub/api/`
