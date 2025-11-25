# Expo SDK 54 Upgrade Script
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Upgrading to Expo SDK 54" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Stop any running processes
Write-Host "Step 1: Stopping any running Node processes..." -ForegroundColor Yellow
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Step 2: Clean up
Write-Host "Step 2: Cleaning up old files..." -ForegroundColor Yellow

if (Test-Path "node_modules") {
    Write-Host "  Removing node_modules..." -ForegroundColor Gray
    Remove-Item -Path "node_modules" -Recurse -Force -ErrorAction SilentlyContinue
}

if (Test-Path "package-lock.json") {
    Write-Host "  Removing package-lock.json..." -ForegroundColor Gray
    Remove-Item -Path "package-lock.json" -Force -ErrorAction SilentlyContinue
}

if (Test-Path ".expo") {
    Write-Host "  Removing .expo cache..." -ForegroundColor Gray
    Remove-Item -Path ".expo" -Recurse -Force -ErrorAction SilentlyContinue
}

# Step 3: Clear npm cache
Write-Host "Step 3: Clearing npm cache..." -ForegroundColor Yellow
npm cache clean --force 2>&1 | Out-Null

# Step 4: Install dependencies
Write-Host "Step 4: Installing dependencies (this may take a few minutes)..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "Installation failed! Try these steps:" -ForegroundColor Red
    Write-Host "1. Close VS Code and all terminals" -ForegroundColor Yellow
    Write-Host "2. Restart your computer" -ForegroundColor Yellow
    Write-Host "3. Run this script again" -ForegroundColor Yellow
    Write-Host ""
    pause
    exit 1
}

# Step 5: Fix Expo dependencies
Write-Host "Step 5: Fixing Expo dependencies..." -ForegroundColor Yellow
npx expo install --fix

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "Upgrade complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "To start the app, run: npm start" -ForegroundColor Cyan
Write-Host ""
pause
