$ErrorActionPreference = "Stop"

$port = 5173
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Set-Location $root

$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) {
  Write-Host "No encontre Node. Abre index.html en Chrome/Edge o instala Node para usar este iniciador."
  exit 1
}

Start-Process -WindowStyle Hidden -FilePath "node" -ArgumentList "server.js" -WorkingDirectory $root
Start-Process "http://127.0.0.1:$port"
Write-Host "Monitor HC-05 abierto en http://127.0.0.1:$port"
