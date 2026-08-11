$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Resolve-Path (Join-Path $scriptDir "..")

# Prefer the lightweight local verification page if it exists.
# This keeps 0.1 runnable even when npm/Vite dependencies are not installed yet.
$fallbackSite = Join-Path $repoRoot "0.1版\verification-site"

if (Test-Path $fallbackSite) {
    Set-Location $fallbackSite
    conda run -n campus-site python -m http.server 5173 --bind 127.0.0.1
    exit
}

$frontendDir = Join-Path $repoRoot "campus-agent-ui"
Set-Location $frontendDir
npm run dev -- --host 127.0.0.1 --port 5173
