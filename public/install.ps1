# ==============================================================================
# ⚡ ZothNet Sovereign Darknet Mesh Universal Windows Installer
# Engineered by 1nc0gn30 (@1nc0gn30) • NullAI Platform
# ==============================================================================

Write-Host "==================================================" -ForegroundColor DarkYellow
Write-Host "  ZOTHNET SOVEREIGN DARKNET MESH INSTALLER (v1.3.0)" -ForegroundColor Yellow
Write-Host "==================================================" -ForegroundColor DarkYellow

$TargetDir = "$env:USERPROFILE\.zothnet\bin"
if (!(Test-Path $TargetDir)) {
    New-Item -ItemType Directory -Path $TargetDir -Force | Out-Null
}

$ExeUrl = "https://zothnet.nullai.tech/downloads/zothnet-windows-amd64.exe"
$TargetPath = "$TargetDir\zothnet.exe"

Write-Host "[*] Downloading zothnet-windows-amd64.exe to $TargetPath..." -ForegroundColor Cyan
Invoke-WebRequest -Uri $ExeUrl -OutFile $TargetPath

# Add to user PATH if not present
$UserPath = [Environment]::GetEnvironmentVariable("Path", "User")
if ($UserPath -notlike "*$TargetDir*") {
    [Environment]::SetEnvironmentVariable("Path", "$UserPath;$TargetDir", "User")
    Write-Host "[+] Added $TargetDir to User PATH." -ForegroundColor Green
}

Write-Host "`n[✓] ZothNet installed successfully!" -ForegroundColor Green
Write-Host "Run the following command to start the sovereign mesh daemon + SOCKS5 proxy:" -ForegroundColor Yellow
Write-Host "    zothnet.exe run --socks5 127.0.0.1:19281" -ForegroundColor White
Write-Host "Or launch the 15-tool MCP server / live terminal monitor:" -ForegroundColor Yellow
Write-Host "    zothnet.exe mcp  |  zothnet.exe monitor" -ForegroundColor White
Write-Host "`nLocal Web Workstation: http://127.0.0.1:9900" -ForegroundColor Cyan
