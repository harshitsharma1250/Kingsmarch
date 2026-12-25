# Start the backend and frontend together. Run the one-time installs from the README first.
$root = Split-Path -Parent $PSScriptRoot
$python = Join-Path $root "backend\.venv\Scripts\python.exe"
if (-not (Test-Path $python)) {
    Write-Error "Create the backend virtualenv first (see README)."
    exit 1
}

$backend = Start-Process -FilePath $python -ArgumentList "run.py" `
    -WorkingDirectory (Join-Path $root "backend") -PassThru -WindowStyle Hidden
try {
    Set-Location (Join-Path $root "frontend")
    npm run dev
}
finally {
    Stop-Process -Id $backend.Id -ErrorAction SilentlyContinue
}
