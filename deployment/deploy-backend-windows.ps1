# Backend Deployment Script for Windows
# Run this script from the deployment folder

Write-Host "🚀 RationChain - Backend Deployment" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

$projectRoot = Split-Path -Parent $PSScriptRoot
$backendPath = Join-Path $projectRoot "backend"

# Check if backend directory exists
if (-not (Test-Path $backendPath)) {
    Write-Host "❌ Backend directory not found!" -ForegroundColor Red
    exit 1
}

Set-Location $backendPath

# Check Node.js
Write-Host "📦 Checking Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found! Please install Node.js first." -ForegroundColor Red
    exit 1
}

# Check npm
Write-Host "📦 Checking npm..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Host "✅ npm found: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm not found!" -ForegroundColor Red
    exit 1
}

# Install dependencies
Write-Host "📥 Installing dependencies..." -ForegroundColor Yellow
Write-Host "This may take a few minutes..." -ForegroundColor Yellow

npm install

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Dependencies installed successfully!" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to install dependencies!" -ForegroundColor Red
    exit 1
}

# Check for connection profile
$connectionProfile = Join-Path $backendPath "connection-org1.json"
$fabricSamplesPath = Join-Path $projectRoot "fabric-samples"
$connectionProfileSource = Join-Path $fabricSamplesPath "test-network\organizations\peerOrganizations\org1.example.com\connection-org1.json"

if (-not (Test-Path $connectionProfile)) {
    Write-Host "📋 Copying connection profile..." -ForegroundColor Yellow
    
    if (Test-Path $connectionProfileSource) {
        Copy-Item -Path $connectionProfileSource -Destination $connectionProfile -Force
        Write-Host "✅ Connection profile copied" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Connection profile not found at expected location!" -ForegroundColor Yellow
        Write-Host "   Expected: $connectionProfileSource" -ForegroundColor Yellow
        Write-Host "   Please ensure Fabric network is running and copy connection profile manually." -ForegroundColor Yellow
    }
} else {
    Write-Host "✅ Connection profile already exists" -ForegroundColor Green
}

# Create wallet directory
$walletPath = Join-Path $backendPath "wallet"
if (-not (Test-Path $walletPath)) {
    New-Item -ItemType Directory -Path $walletPath -Force | Out-Null
    Write-Host "✅ Wallet directory created" -ForegroundColor Green
}

# Check if Fabric network is running
Write-Host "🔍 Checking Fabric network..." -ForegroundColor Yellow
$containers = docker ps --format "{{.Names}}"
if ($containers -match "peer0.org1.example.com") {
    Write-Host "✅ Fabric network is running" -ForegroundColor Green
} else {
    Write-Host "⚠️  Fabric network may not be running!" -ForegroundColor Yellow
    Write-Host "   Please ensure Fabric network is started before running backend." -ForegroundColor Yellow
}

# Start backend
Write-Host ""
Write-Host "🚀 Starting backend server..." -ForegroundColor Cyan
Write-Host "   Backend will run on: http://localhost:3000" -ForegroundColor Yellow
Write-Host "   WebSocket will run on: ws://localhost:8080" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

npm start

