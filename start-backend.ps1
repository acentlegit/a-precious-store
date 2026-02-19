# Start Aurora Prism backend (required for Living Spaces / signup / login)
Set-Location $PSScriptRoot\backend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
Write-Host "Starting backend... (Keep this window open)" -ForegroundColor Cyan
npm run dev
