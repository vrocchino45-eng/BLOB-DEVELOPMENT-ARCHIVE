$ErrorActionPreference = 'Stop'
$expected = '26e8cda5e8237252a822cba271849076252da1da'
$repo = (git rev-parse --show-toplevel).Trim()
if ($LASTEXITCODE -ne 0) { throw 'Run inside BLOB repository' }
Set-Location $repo
if ((git status --porcelain).Length -ne 0) { throw 'Working tree is not clean; stash or commit first' }
git fetch origin feature/w1-core-engine
if ($LASTEXITCODE -ne 0) { throw 'Fetch failed' }
git switch feature/w1-core-engine
if ($LASTEXITCODE -ne 0) { throw 'Switch failed' }
$head = (git rev-parse HEAD).Trim()
if ($head -ne $expected) { throw "Feature branch moved from expected baseline: $head" }
$source = Split-Path -Parent $MyInvocation.MyCommand.Path
Copy-Item (Join-Path $source 'scripts/verifyWave1CoreProfiles.mjs') (Join-Path $repo 'scripts/verifyWave1CoreProfiles.mjs') -Force
New-Item -ItemType Directory -Force -Path (Join-Path $repo 'docs/wave1') | Out-Null
Copy-Item (Join-Path $source 'docs/WAVE1_IMPLEMENTATION.md') (Join-Path $repo 'docs/wave1/WAVE1_IMPLEMENTATION.md') -Force
node scripts/verifyWave1CoreProfiles.mjs
if ($LASTEXITCODE -ne 0) { throw 'Core profile test failed; files remain uncommitted for inspection' }
git add scripts/verifyWave1CoreProfiles.mjs docs/wave1/WAVE1_IMPLEMENTATION.md
git commit -m 'W1 Core: add runtime-derived radial profile regression gate'
if ($LASTEXITCODE -ne 0) { throw 'Commit failed' }
git push -u origin feature/w1-core-engine
if ($LASTEXITCODE -ne 0) { throw 'Push failed' }
Write-Host 'Wave 1 Core gate committed and pushed; integration branch unchanged.'
