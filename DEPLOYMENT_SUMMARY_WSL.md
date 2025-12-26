# 📋 WSL Deployment Summary

## ✅ What's Been Fixed

### Port Configuration
- ✅ **Backend:** Port 3000 (no change)
- ✅ **Frontend:** Port 3001 (fixed - was conflicting with backend)
- ✅ **WebSocket:** Port 8080 (no change)

### Code Updates
- ✅ Created `frontend/src/config.js` for centralized API configuration
- ✅ Updated all components to use config file
- ✅ Frontend port set to 3001 in package.json
- ✅ All API calls now use configurable URLs

---

## 📁 Files Created/Updated

### New Files
1. **WSL_DEPLOYMENT_GUIDE.md** - Complete WSL deployment guide
2. **TESTING_GUIDE.md** - Comprehensive 10-test system testing guide
3. **QUICK_START_WSL.md** - Quick reference for WSL setup
4. **frontend/src/config.js** - API configuration file

### Updated Files
1. **frontend/package.json** - Port set to 3001
2. **frontend/src/App.js** - Uses config.js
3. **frontend/src/components/Dashboard.jsx** - Uses config.js
4. **frontend/src/components/TokenManager.jsx** - Uses config.js
5. **frontend/src/components/DealerView.jsx** - Uses config.js
6. **frontend/src/components/BeneficiaryView.jsx** - Uses config.js
7. **frontend/src/components/LiveTransactions.jsx** - Uses config.js

---

## 🚀 Quick Start (Your Situation)

Since you have:
- ✅ Docker installed in WSL Ubuntu 20.04
- ✅ Hyperledger Fabric setup in WSL

### Step 1: Verify Fabric Network

```bash
# In WSL
cd /mnt/c/Users/veeru/Downloads/BCFP/fabric-samples/test-network
docker ps
# Should show Fabric containers running
```

If not running:
```bash
./network.sh up createChannel -c rationchain -ca
```

### Step 2: Start Backend (WSL)

```bash
# In WSL
cd /mnt/c/Users/veeru/Downloads/BCFP/backend
npm install  # First time only
npm start
```

**Expected:** Backend running on port 3000

### Step 3: Start Frontend (Windows)

```powershell
# In Windows PowerShell
cd C:\Users\veeru\Downloads\BCFP\frontend
npm install  # First time only
npm start
```

**Expected:** Browser opens at http://localhost:3001

---

## 🔧 Important: WSL IP Configuration

If frontend (Windows) can't connect to backend (WSL):

1. **Find WSL IP:**
   ```bash
   # In WSL
   ip addr show eth0 | grep "inet\b" | awk '{print $2}' | cut -d/ -f1
   ```

2. **Update config.js:**
   ```javascript
   // Edit: frontend/src/config.js
   // Change from:
   export const API_BASE_URL = 'http://localhost:3000/api';
   
   // To (use your WSL IP):
   export const API_BASE_URL = 'http://172.20.10.2:3000/api';  // Your WSL IP
   export const WS_URL = 'ws://172.20.10.2:8080';
   ```

---

## 🧪 Testing Steps

Follow **TESTING_GUIDE.md** for complete testing. Quick test:

1. **Issue Token:**
   - Go to http://localhost:3001
   - Click "Tokens" → "Issue New Token"
   - Fill: Beneficiary ID: `hash_aadhaar_test`, Rice: 10, Wheat: 5, Sugar: 2
   - Click "Issue Token"
   - ✅ Should see success

2. **View Token:**
   - Go to "Tokens" page
   - ✅ Should see token in table

3. **Claim Token:**
   - Go to "Dealer" page
   - Enter Token ID from step 1
   - Enter Location: `Test Shop, City`
   - Click "Claim Token"
   - ✅ Should see success

4. **Verify:**
   - Go to Dashboard
   - ✅ Statistics should update
   - ✅ Live transactions should show events

---

## 📚 Documentation Files

1. **QUICK_START_WSL.md** - Start here! Quick 3-step guide
2. **WSL_DEPLOYMENT_GUIDE.md** - Complete deployment details
3. **TESTING_GUIDE.md** - 10 comprehensive tests
4. **DEPLOYMENT_SUMMARY_WSL.md** - This file

---

## ✅ Verification Checklist

Before testing, verify:

- [ ] Fabric network running: `docker ps` shows containers
- [ ] Backend running: `curl http://localhost:3000/api/dashboard` works
- [ ] Frontend running: Browser opens at http://localhost:3001
- [ ] Frontend connects: Dashboard shows "Connected to Blockchain"
- [ ] Ports correct: Backend 3000, Frontend 3001

---

## 🎯 Next Steps

1. ✅ Follow **QUICK_START_WSL.md** to start services
2. ✅ Follow **TESTING_GUIDE.md** to test system
3. ✅ Refer to **WSL_DEPLOYMENT_GUIDE.md** for details

---

**🎉 Your system is ready! Port conflicts resolved!**

