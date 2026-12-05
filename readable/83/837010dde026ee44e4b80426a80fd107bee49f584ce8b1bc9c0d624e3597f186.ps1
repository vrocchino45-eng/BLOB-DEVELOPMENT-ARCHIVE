# BLOB: HOST CORE — Integration Wave 1
# Run in PowerShell from your local BLOB-HOST-CORE Git repository.
# Does not switch branches or modify working files.
$ErrorActionPreference = 'Stop'
$baseline = '26e8cda5e8237252a822cba271849076252da1da'
$branches = @(
  'integration/wave-1',
  'feature/w1-core-engine',
  'feature/w1-verb-interaction',
  'feature/w1-host-response',
  'feature/w1-feedback-state'
)
if (-not (git rev-parse --is-inside-work-tree 2>$null)) { throw 'Run this inside the BLOB Git repository.' }
git fetch origin CONNECTION-61
if ($LASTEXITCODE -ne 0) { throw 'Could not fetch CONNECTION-61.' }
$remoteHead = (git rev-parse 'refs/remotes/origin/CONNECTION-61').Trim()
if ($remoteHead -ne $baseline) { throw "CONNECTION-61 changed: $remoteHead. Review before branching." }
foreach ($branch in $branches) {
  git show-ref --verify --quiet "refs/heads/$branch"
  if ($LASTEXITCODE -eq 0) { throw "Local branch already exists: $branch" }
  git ls-remote --exit-code --heads origin "refs/heads/$branch" | Out-Null
  if ($LASTEXITCODE -eq 0) { throw "Remote branch already exists: $branch" }
}
foreach ($branch in $branches) {
  git branch $branch $baseline
  if ($LASTEXITCODE -ne 0) { throw "Failed to create $branch" }
  git push --set-upstream origin $branch
  if ($LASTEXITCODE -ne 0) { throw "Failed to push $branch" }
  Write-Host "Created: $branch"
}
Write-Host 'Wave 1 branches ready. CONNECTION-61 unchanged.'
