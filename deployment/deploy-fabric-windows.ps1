# Hyperledger Fabric Deployment Script for Windows
# Run this script in PowerShell as Administrator

Write-Host "🚀 RationChain - Hyperledger Fabric Deployment" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $isAdmin) {
    Write-Host "❌ This script requires Administrator privileges!" -ForegroundColor Red
    Write-Host "Please run PowerShell as Administrator and try again." -ForegroundColor Yellow
    exit 1
}

# Check Docker
Write-Host "📦 Checking Docker..." -ForegroundColor Yellow
try {
    $dockerVersion = docker --version
    Write-Host "✅ Docker found: $dockerVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker not found! Please install Docker Desktop first." -ForegroundColor Red
    exit 1
}

# Check if Docker is running
$dockerRunning = docker ps 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Docker is not running! Please start Docker Desktop." -ForegroundColor Red
    exit 1
}

# Check Git
Write-Host "📦 Checking Git..." -ForegroundColor Yellow
try {
    $gitVersion = git --version
    Write-Host "✅ Git found: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Git not found! Please install Git for Windows." -ForegroundColor Red
    exit 1
}

# Check Go
Write-Host "📦 Checking Go..." -ForegroundColor Yellow
try {
    $goVersion = go version
    Write-Host "✅ Go found: $goVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Go not found! Please install Go first." -ForegroundColor Red
    exit 1
}

# Check Node.js
Write-Host "📦 Checking Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found! Please install Node.js first." -ForegroundColor Red
    exit 1
}

# Set project root
$projectRoot = Split-Path -Parent $PSScriptRoot
$fabricSamplesPath = Join-Path $projectRoot "fabric-samples"

# Check if fabric-samples exists
if (-not (Test-Path $fabricSamplesPath)) {
    Write-Host "📥 Cloning fabric-samples..." -ForegroundColor Yellow
    Set-Location $projectRoot
    git clone https://github.com/hyperledger/fabric-samples.git
    Set-Location fabric-samples
    git checkout v2.5.0
    Write-Host "✅ Fabric samples cloned" -ForegroundColor Green
} else {
    Write-Host "✅ Fabric samples already exists" -ForegroundColor Green
}

# Copy chaincode
Write-Host "📦 Copying chaincode..." -ForegroundColor Yellow
$chaincodeSource = Join-Path $projectRoot "chaincode\rationtoken"
$chaincodeDest = Join-Path $fabricSamplesPath "chaincode\rationtoken"

if (Test-Path $chaincodeDest) {
    Remove-Item $chaincodeDest -Recurse -Force
}
Copy-Item -Path $chaincodeSource -Destination $chaincodeDest -Recurse -Force
Write-Host "✅ Chaincode copied" -ForegroundColor Green

# Navigate to test-network
$testNetworkPath = Join-Path $fabricSamplesPath "test-network"
Set-Location $testNetworkPath

# Stop existing network
Write-Host "🛑 Stopping existing network..." -ForegroundColor Yellow
& bash -c "./network.sh down" 2>&1 | Out-Null

# Start network
Write-Host "🚀 Starting Fabric network..." -ForegroundColor Yellow
Write-Host "This may take a few minutes..." -ForegroundColor Yellow

$networkOutput = & bash -c "./network.sh up createChannel -c rationchain -ca" 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Network started successfully!" -ForegroundColor Green
} else {
    Write-Host "❌ Network startup failed!" -ForegroundColor Red
    Write-Host $networkOutput
    exit 1
}

# Verify network
Write-Host "🔍 Verifying network..." -ForegroundColor Yellow
$containers = docker ps --format "{{.Names}}"
$requiredContainers = @("orderer.example.com", "peer0.org1.example.com", "peer0.org2.example.com")

$allRunning = $true
foreach ($container in $requiredContainers) {
    if ($containers -match $container) {
        Write-Host "✅ $container is running" -ForegroundColor Green
    } else {
        Write-Host "❌ $container is NOT running" -ForegroundColor Red
        $allRunning = $false
    }
}

if ($allRunning) {
    Write-Host ""
    Write-Host "✅ Hyperledger Fabric network is ready!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Cyan
    Write-Host "1. Deploy chaincode using Git Bash:" -ForegroundColor Yellow
    Write-Host "   cd fabric-samples/test-network" -ForegroundColor White
    Write-Host "   bash deploy-chaincode.sh" -ForegroundColor White
    Write-Host ""
    Write-Host "2. Or manually deploy chaincode (see DEPLOYMENT_GUIDE_WINDOWS.md)" -ForegroundColor Yellow
} else {
    Write-Host ""
    Write-Host "❌ Some containers are not running. Please check Docker logs." -ForegroundColor Red
}

