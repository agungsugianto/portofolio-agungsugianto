# Bagikan website dari laptop lewat Cloudflare Quick Tunnel (tanpa akun/domain). Tautan berubah tiap dijalankan.
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)   # folder utama project
$port = '5500'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Host 'Pasang Node.js dulu: winget install OpenJS.NodeJS.LTS' -ForegroundColor Red; exit 1 }
$cf = (Get-Command cloudflared -ErrorAction SilentlyContinue).Source
if (-not $cf -and (Test-Path .\bin\cloudflared.exe)) { $cf = (Resolve-Path .\bin\cloudflared.exe).Path }
if (-not $cf) {
  Write-Host 'Mengunduh cloudflared...'; New-Item -ItemType Directory -Force bin | Out-Null
  [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
  Invoke-WebRequest 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' -OutFile .\bin\cloudflared.exe
  $cf = (Resolve-Path .\bin\cloudflared.exe).Path
}
$env:PORT = $port; $log = Join-Path $env:TEMP 'portfolio-cf.log'; Remove-Item $log -ErrorAction SilentlyContinue
$srv = $null; $tun = $null
try {
  $srv = Start-Process node -ArgumentList 'server/index.js' -NoNewWindow -PassThru
  $ok = $false
  for ($i = 0; $i -lt 20 -and -not $ok; $i++) { try { Invoke-WebRequest "http://localhost:$port" -UseBasicParsing -TimeoutSec 2 | Out-Null; $ok = $true } catch { Start-Sleep 1 } }
  if (-not $ok) { throw 'Server lokal gagal start.' }
  $tun = Start-Process $cf -ArgumentList @('tunnel', '--no-autoupdate', '--url', "http://localhost:$port") -NoNewWindow -PassThru -RedirectStandardError $log
  $url = $null
  for ($i = 0; $i -lt 45 -and -not $url; $i++) {
    if ($tun.HasExited) { throw 'cloudflared berhenti. Cek koneksi internet.' }
    $txt = if (Test-Path $log) { [string](Get-Content $log -Raw -ErrorAction SilentlyContinue) } else { '' }
    $m = [regex]::Match($txt, 'https://[a-z0-9-]+\.trycloudflare\.com'); if ($m.Success) { $url = $m.Value } else { Start-Sleep 1 }
  }
  if (-not $url) { throw 'Tautan belum muncul.' }
  try { Set-Clipboard $url } catch {}
  Write-Host "`n  Website bisa dibuka dari mana saja (tautan sudah disalin):`n`n      $url`n" -ForegroundColor Cyan
  Write-Host '  Biarkan jendela ini terbuka. Ctrl+C untuk menutup akses.'
  Wait-Process -Id $tun.Id
} finally { foreach ($p in @($tun, $srv)) { if ($p -and -not $p.HasExited) { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue } } }
