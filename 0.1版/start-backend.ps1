$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Resolve-Path (Join-Path $scriptDir "..")
$backendDir = Join-Path $repoRoot "campus-backend"

if (-not (Get-Command conda -ErrorAction SilentlyContinue)) {
    throw "conda was not found. Install Miniconda/Anaconda first."
}

if (-not (Test-Path (Join-Path $backendDir ".env"))) {
    Copy-Item -Path (Join-Path $scriptDir ".env.example") -Destination (Join-Path $backendDir ".env")
    Write-Host "Created campus-backend/.env from 0.1版/.env.example. Please fill API keys if needed."
}

Set-Location $backendDir
$env:PYTHONPATH = "."
conda run -n campus-site python -m uvicorn main:app --host 127.0.0.1 --port 8000
