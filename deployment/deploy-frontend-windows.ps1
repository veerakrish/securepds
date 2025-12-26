# Frontend Deployment Script for Windows
# Run this script from the deployment folder

Write-Host "🚀 RationChain - Frontend Deployment" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

$projectRoot = Split-Path -Parent $PSScriptRoot
$frontendPath = Join-Path $projectRoot "frontend"

# Check if frontend directory exists
if (-not (Test-Path $frontendPath)) {
    Write-Host "❌ Frontend directory not found!" -ForegroundColor Red
    exit 1
}

Set-Location $frontendPath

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
Write-Host "This may take 5-10 minutes..." -ForegroundColor Yellow

npm install

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Dependencies installed successfully!" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to install dependencies!" -ForegroundColor Red
    exit 1
}

# Ask user for deployment option
Write-Host ""
Write-Host "Select deployment option:" -ForegroundColor Cyan
Write-Host "1. Development server (npm start)" -ForegroundColor Yellow
Write-Host "2. Production build (npm run build)" -ForegroundColor Yellow
Write-Host "3. Build and serve with 'serve' package" -ForegroundColor Yellow
Write-Host ""
$choice = Read-Host "Enter choice (1-3)"

switch ($choice) {
    "1" {
        Write-Host ""
        Write-Host "🚀 Starting development server..." -ForegroundColor Cyan
        Write-Host "   Frontend will open at: http://localhost:3001" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
        Write-Host ""
        npm start
    }
    "2" {
        Write-Host ""
        Write-Host "🔨 Building production bundle..." -ForegroundColor Cyan
        Write-Host "This may take a few minutes..." -ForegroundColor Yellow
        
        npm run build
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host ""
            Write-Host "✅ Build completed successfully!" -ForegroundColor Green
            Write-Host "   Build output: frontend\build" -ForegroundColor Yellow
            Write-Host ""
            Write-Host "To serve the build:" -ForegroundColor Cyan
            Write-Host "   npm install -g serve" -ForegroundColor White
            Write-Host "   serve -s build -l 3001" -ForegroundColor White
        } else {
            Write-Host "❌ Build failed!" -ForegroundColor Red
            exit 1
        }
    }
    "3" {
        Write-Host ""
        Write-Host "📦 Installing 'serve' package..." -ForegroundColor Yellow
        npm install -g serve
        
        Write-Host "🔨 Building production bundle..." -ForegroundColor Cyan
        npm run build
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host ""
            Write-Host "🚀 Starting production server..." -ForegroundColor Cyan
            Write-Host "   Frontend will be available at: http://localhost:3001" -ForegroundColor Yellow
            Write-Host ""
            Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
            Write-Host ""
            serve -s build -l 3001
        } else {
            Write-Host "❌ Build failed!" -ForegroundColor Red
            exit 1
        }
    }
    default {
        Write-Host "❌ Invalid choice!" -ForegroundColor Red
        exit 1
    }
}

