@echo off
REM RationChain - Start All Services
REM Run this batch file to start all services

echo ========================================
echo   RationChain - Start All Services
echo ========================================
echo.

REM Check if Docker is running
docker ps >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is not running!
    echo Please start Docker Desktop and try again.
    pause
    exit /b 1
)

echo [1/3] Starting Hyperledger Fabric Network...
echo.
cd ..\fabric-samples\test-network
call network.sh up createChannel -c rationchain -ca
if %errorlevel% neq 0 (
    echo [ERROR] Failed to start Fabric network!
    pause
    exit /b 1
)

echo.
echo [2/3] Starting Backend Server...
echo.
start "RationChain Backend" cmd /k "cd ..\..\backend && npm start"

REM Wait a bit for backend to start
timeout /t 5 /nobreak >nul

echo.
echo [3/3] Starting Frontend Dashboard...
echo.
start "RationChain Frontend" cmd /k "cd ..\..\frontend && npm start"

echo.
echo ========================================
echo   All services started!
echo ========================================
echo.
echo Backend:  http://localhost:3000
echo Frontend: http://localhost:3001
echo.
echo Press any key to exit...
pause >nul

