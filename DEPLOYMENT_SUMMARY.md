# 📋 RationChain Deployment Summary

## Overview

This document provides a quick reference for deploying RationChain on Windows Server. Three separate deployment guides are available:

1. **DEPLOYMENT_GUIDE_WINDOWS.md** - Comprehensive step-by-step guide
2. **WINDOWS_DEPLOYMENT_STEPS.md** - Quick reference guide
3. **This document** - Summary and file locations

---

## 📁 Deployment Files Created

### PowerShell Scripts (in `deployment/` folder)

1. **deploy-fabric-windows.ps1**
   - Automates Fabric network setup
   - Checks prerequisites
   - Starts network
   - Copies chaincode

2. **deploy-backend-windows.ps1**
   - Installs backend dependencies
   - Copies connection profile
   - Starts backend server

3. **deploy-frontend-windows.ps1**
   - Installs frontend dependencies
   - Builds production bundle
   - Serves frontend

### Batch File

4. **START_ALL.bat**
   - Simple batch file to start all services
   - Opens separate windows for each service

---

## 🚀 Quick Start (3 Steps)

### Step 1: Hyperledger Fabric

**Using Script:**
```powershell
cd deployment
.\deploy-fabric-windows.ps1
```

**Manual:**
```bash
# Use Git Bash
cd fabric-samples/test-network
./network.sh up createChannel -c rationchain -ca
```

### Step 2: Backend

**Using Script:**
```powershell
cd deployment
.\deploy-backend-windows.ps1
```

**Manual:**
```powershell
cd backend
npm install
npm start
```

### Step 3: Frontend

**Using Script:**
```powershell
cd deployment
.\deploy-frontend-windows.ps1
```

**Manual:**
```powershell
cd frontend
npm install
npm start
```

---

## 📍 File Locations

### Project Root
```
C:\Users\veeru\Downloads\BCFP\
```

### Key Directories

1. **Fabric Network**
   - Location: `fabric-samples/test-network/`
   - Status: Cloned from GitHub
   - Scripts: `network.sh` (use Git Bash)

2. **Chaincode**
   - Location: `chaincode/rationtoken/go/`
   - Files: `main.go`, `go.mod`
   - Deployed to: `fabric-samples/chaincode/rationtoken/`

3. **Backend**
   - Location: `backend/`
   - Main file: `server.js`
   - Config: `connection-org1.json` (copied from fabric-samples)
   - Wallet: `backend/wallet/` (auto-created)

4. **Frontend**
   - Location: `frontend/`
   - Build output: `frontend/build/`
   - Components: `frontend/src/components/`

5. **Deployment Scripts**
   - Location: `deployment/`
   - Scripts: `.ps1` files for Windows
   - Docker: `docker-compose.yml`

---

## 🔧 Prerequisites Checklist

Before starting deployment, ensure:

- [ ] **Docker Desktop** installed and running
- [ ] **Git for Windows** installed (for Git Bash)
- [ ] **Go 1.21+** installed and in PATH
- [ ] **Node.js 18+** installed and in PATH
- [ ] **PowerShell** (for running scripts)
- [ ] **Administrator access** (for Fabric deployment)

---

## 🌐 Service URLs

After deployment:

| Service | URL | Port |
|---------|-----|------|
| Backend API | http://localhost:3000 | 3000 |
| Frontend Dashboard | http://localhost:3001 | 3001 |
| WebSocket | ws://localhost:8080 | 8080 |
| Fabric Orderer | localhost:7050 | 7050 |
| Fabric Peer Org1 | localhost:7051 | 7051 |
| Fabric Peer Org2 | localhost:9051 | 9051 |

---

## ✅ Verification Commands

### Check Fabric Network
```powershell
docker ps
# Should show: orderer, peer0.org1, peer0.org2, ca_org1, ca_org2
```

### Test Backend API
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/dashboard" -Method Get
```

### Test Frontend
```powershell
Start-Process "http://localhost:3001"
```

### Check Chaincode
```bash
# In Git Bash
cd fabric-samples/test-network
peer lifecycle chaincode querycommitted --channelID rationchain --name rationtoken
```

---

## 🐛 Common Issues & Solutions

### Issue 1: Docker Not Starting
**Solution:**
- Enable Hyper-V in Windows Features
- Restart computer
- Start Docker Desktop manually

### Issue 2: Port Already in Use
**Solution:**
```powershell
# Find process
netstat -ano | findstr :3000
# Kill process
taskkill /PID <PID> /F
```

### Issue 3: Backend Can't Connect to Fabric
**Solution:**
- Verify Fabric network is running: `docker ps`
- Check connection profile exists: `backend/connection-org1.json`
- Verify wallet directory: `backend/wallet/`

### Issue 4: Script Execution Policy Error
**Solution:**
```powershell
# Run as Administrator
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Issue 5: Git Bash Required for Fabric
**Solution:**
- Install Git for Windows (includes Git Bash)
- Use Git Bash for `network.sh` commands
- Or use WSL (Windows Subsystem for Linux)

---

## 📚 Documentation Files

1. **README.md** - Main project documentation
2. **DEPLOYMENT_GUIDE_WINDOWS.md** - Detailed Windows deployment guide
3. **WINDOWS_DEPLOYMENT_STEPS.md** - Quick reference steps
4. **QUICKSTART.md** - 15-minute setup guide
5. **PROJECT_SUMMARY.md** - Project overview

---

## 🎯 Deployment Order

1. ✅ **Prerequisites** - Install Docker, Git, Go, Node.js
2. ✅ **Fabric Network** - Clone samples, start network, deploy chaincode
3. ✅ **Backend** - Install dependencies, copy config, start server
4. ✅ **Frontend** - Install dependencies, build, serve
5. ✅ **Verification** - Test all components

---

## 🔄 Restarting Services

### Stop All Services
```powershell
# Stop Fabric network
cd fabric-samples/test-network
bash network.sh down

# Stop Backend (Ctrl+C in backend window)
# Stop Frontend (Ctrl+C in frontend window)
```

### Start All Services
```powershell
# Use batch file
cd deployment
.\START_ALL.bat

# Or use individual scripts
.\deploy-fabric-windows.ps1
.\deploy-backend-windows.ps1
.\deploy-frontend-windows.ps1
```

---

## 📞 Support

For detailed instructions, refer to:
- **DEPLOYMENT_GUIDE_WINDOWS.md** - Complete guide
- **WINDOWS_DEPLOYMENT_STEPS.md** - Quick steps
- Hyperledger Fabric docs: https://hyperledger-fabric.readthedocs.io/

---

**🎉 Happy Deploying!**

