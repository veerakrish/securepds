# 🚀 Quick Start Guide - WSL/Ubuntu Setup

Quick reference for deploying RationChain with WSL Ubuntu 20.04.

---

## ✅ Port Configuration (Fixed!)

| Service | Port | Status |
|---------|------|--------|
| Backend API | **3000** | ✅ Fixed |
| Frontend Dashboard | **3001** | ✅ Fixed |
| WebSocket | **8080** | ✅ OK |

**No port conflicts!** Frontend uses 3001, backend uses 3000.

---

## 🎯 Quick Start (3 Steps)

### Step 1: Start Fabric Network (WSL)

```bash
# Open WSL Ubuntu terminal
wsl

# Navigate to project
cd /mnt/c/Users/veeru/Downloads/BCFP/fabric-samples/test-network

# Start network
./network.sh up createChannel -c rationchain -ca

# Verify network is running
docker ps
# Should show: orderer, peer0.org1, peer0.org2, ca_org1, ca_org2
```

**If chaincode not deployed, deploy it:**
```bash
# See WSL_DEPLOYMENT_GUIDE.md for full chaincode deployment steps
```

---

### Step 2: Start Backend (WSL)

```bash
# In WSL terminal
cd /mnt/c/Users/veeru/Downloads/BCFP/backend

# Install dependencies (first time only)
npm install

# Start backend
npm start
```

**Expected output:**
```
✅ Backend running on http://localhost:3000
📡 WebSocket server on ws://localhost:8080
```

**Test backend:**
```bash
curl http://localhost:3000/api/dashboard
```

---

### Step 3: Start Frontend (Windows PowerShell)

```powershell
# Open PowerShell
cd C:\Users\veeru\Downloads\BCFP\frontend

# Install dependencies (first time only)
npm install

# Configure API URL for WSL (if needed)
# Edit frontend/src/config.js
# Update API_BASE_URL with WSL IP if accessing from Windows browser

# Start frontend
npm start
```

**Expected:** Browser opens at http://localhost:3001

---

## 🔧 Configure WSL IP for Frontend (If Needed)

If frontend (Windows) can't connect to backend (WSL):

1. **Find WSL IP:**
   ```bash
   # In WSL
   ip addr show eth0 | grep "inet\b" | awk '{print $2}' | cut -d/ -f1
   # Example output: 172.20.10.2
   ```

2. **Update frontend config:**
   ```javascript
   // Edit: frontend/src/config.js
   export const API_BASE_URL = 'http://172.20.10.2:3000/api';  // Use your WSL IP
   export const WS_URL = 'ws://172.20.10.2:8080';
   ```

3. **Restart frontend:**
   ```powershell
   # Stop frontend (Ctrl+C) and restart
   npm start
   ```

---

## ✅ Verification

### Check All Services

**Fabric Network:**
```bash
docker ps
```

**Backend:**
```bash
curl http://localhost:3000/api/dashboard
```

**Frontend:**
- Open: http://localhost:3001
- Check status: "Connected to Blockchain"

---

## 🧪 Quick Test

1. **Issue Token:**
   - Go to http://localhost:3001
   - Click "Tokens" → "Issue New Token"
   - Fill form → Click "Issue Token"
   - ✅ Should see success message

2. **View Token:**
   - Go to "Tokens" page
   - ✅ Should see token in table

3. **Claim Token:**
   - Go to "Dealer" page
   - Enter Token ID → Location
   - Click "Claim Token"
   - ✅ Should see success message

---

## 📚 Full Documentation

- **WSL_DEPLOYMENT_GUIDE.md** - Complete WSL deployment guide
- **TESTING_GUIDE.md** - Comprehensive testing steps
- **DEPLOYMENT_GUIDE_WINDOWS.md** - Windows-specific guide

---

## 🐛 Quick Troubleshooting

### Backend can't connect to Fabric
- Check Fabric network is running: `docker ps`
- Verify connection profile exists: `ls backend/connection-org1.json`

### Frontend can't connect to backend
- Get WSL IP: `ip addr show eth0 | grep "inet\b" | awk '{print $2}' | cut -d/ -f1`
- Update `frontend/src/config.js` with WSL IP
- Check firewall rules

### Port conflicts
- Backend: 3000 ✅
- Frontend: 3001 ✅
- WebSocket: 8080 ✅

---

**🎉 Ready to test!** Follow **TESTING_GUIDE.md** for complete system testing.

