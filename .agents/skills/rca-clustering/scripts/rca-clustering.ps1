# rca-clustering.ps1 — OpenCode wrapper for rca-clustering skill
#
# Canonical implementation: .claude/skills/rca-clustering/
#
param(
  [Parameter(Mandatory=$false)]
  [ValidateSet("cluster")]
  [string]$Command = "cluster",

  [Parameter(Mandatory=$false)]
  [string]$Results = "artifacts/outputs/sprint1/playwright-results.json",

  [Parameter(Mandatory=$false)]
  [string]$Rtm = "artifacts/rtm/rtm.json",

  [Parameter(Mandatory=$false)]
  [string]$Healer = "artifacts/outputs/sprint1/healer-analysis.json",

  [Parameter(Mandatory=$false)]
  [ValidateSet("triage", "final")]
  [string]$Phase = "final",

  [Parameter(Mandatory=$false)]
  [string]$OutJson = "artifacts/outputs/sprint1/rca-report.json",

  [Parameter(Mandatory=$false)]
  [string]$OutMd = "artifacts/outputs/sprint1/rca-report.md"
)

$ErrorActionPreference = "Stop"
$scriptDir = Split-Path -Parent $PSCommandPath
$projectRoot = Resolve-Path (Join-Path $scriptDir "..\..\..\..") -ErrorAction Stop
$scriptPath = Join-Path $projectRoot ".claude\skills\rca-clustering\scripts\cluster-failures.mjs"

if (-Not (Test-Path $scriptPath)) {
  Write-Error "Canonical script not found at $scriptPath"
  exit 1
}

Push-Location $projectRoot
try {
  & node $scriptPath --results $Results --rtm $Rtm --healer $Healer --phase $Phase --out-json $OutJson --out-md $OutMd
  exit $LASTEXITCODE
} finally {
  Pop-Location
}
