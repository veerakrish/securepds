# ✅ RationChain Deployment Checklist

Use this checklist to track your deployment progress.

---

## 📋 Pre-Deployment Checklist

### Prerequisites Installation

- [ ] **Docker Desktop** installed
  - Download: https://www.docker.com/products/docker-desktop/
  - Status: `docker --version` shows version

- [ ] **Git for Windows** installed
  - Download: https://git-scm.com/download/win
  - Status: `git --version` shows version
  - **Important**: Includes Git Bash (needed for Fabric)

- [ ] **Go Programming Language** installed
  - Download: https://go.dev/dl/
  - Version: 1.21+ required
  - Status: `go version` shows version
  - PATH configured correctly

- [ ] **Node.js** installed
  - Download: https://nodejs.org/
  - Version: 18+ required
  - Status: `node --version` shows version
  - npm available: `npm --version`

- [ ] **PowerShell** available
  - Windows built-in
  - Administrator access available

- [ ] **Docker Desktop Running**
  - Docker Desktop app is open
  - Status: "Docker Desktop is running"
  - Test: `docker ps` works

---

## 🚀 Step 1: Hyperledger Fabric Deployment

### 1.1 Clone Fabric Samples

- [ ] Navigate to project directory
  ```powershell
  cd C:\Users\veeru\Downloads\BCFP
  ```

- [ ] Clone fabric-samples repository
  ```powershell
  git clone https://github.com/hyperledger/fabric-samples.git
  ```

- [ ] Checkout stable version
  ```powershell
  cd fabric-samples
  git checkout v2.5.0
  ```

### 1.2 Copy Chaincode

- [ ] Copy chaincode to fabric-samples
  ```powershell
  Copy-Item -Path "chaincode\rationtoken" -Destination "fabric-samples\chaincode\rationtoken" -Recurse -Force
  ```

### 1.3 Start Fabric Network

- [ ] Open Git Bash (not PowerShell)
- [ ] Navigate to test-network
  ```bash
  cd /c/Users/veeru/Downloads/BCFP/fabric-samples/test-network
  ```

- [ ] Start network
  ```bash
  ./network.sh up createChannel -c rationchain -ca
  ```

- [ ] Verify network is running
  ```powershell
  docker ps
  ```
  Should show: orderer, peer0.org1, peer0.org2, ca_org1, ca_org2

### 1.4 Deploy Chaincode

- [ ] Set environment variables (in Git Bash)
  ```bash
  export PATH=${PWD}/../bin:$PATH
  export FABRIC_CFG_PATH=${PWD}/../config/
  ```

- [ ] Package chaincode
  ```bash
  peer lifecycle chaincode package rationtoken.tar.gz \
      --path ../chaincode/rationtoken/go \
      --lang golang \
      --label rationtoken_1.0
  ```

- [ ] Install chaincode on Org1
- [ ] Install chaincode on Org2
- [ ] Approve chaincode for Org1
- [ ] Approve chaincode for Org2
- [ ] Commit chaincode
- [ ] Initialize ledger

**OR use script:**
- [ ] Run deployment script (see DEPLOYMENT_GUIDE_WINDOWS.md)

### 1.5 Copy Connection Profile

- [ ] Copy connection profile to backend
  ```powershell
  Copy-Item -Path "fabric-samples\test-network\organizations\peerOrganizations\org1.example.com\connection-org1.json" -Destination "backend\connection-org1.json" -Force
  ```

### ✅ Step 1 Complete: Fabric Network Running

**Verification:**
- [ ] `docker ps` shows 5+ containers
- [ ] Connection profile exists: `backend/connection-org1.json`
- [ ] Chaincode deployed and initialized

---

## 🔧 Step 2: Backend API Deployment

### 2.1 Navigate to Backend

- [ ] Change directory
  ```powershell
  cd C:\Users\veeru\Downloads\BCFP\backend
  ```

### 2.2 Install Dependencies

- [ ] Install npm packages
  ```powershell
  npm install
  ```
  Wait for completion (2-5 minutes)

### 2.3 Verify Configuration

- [ ] Connection profile exists
  ```powershell
  Test-Path connection-org1.json
  ```
  Should return: `True`

- [ ] Wallet directory will be created automatically

### 2.4 Start Backend Server

- [ ] Start server
  ```powershell
  npm start
  ```

- [ ] Verify server started
  - See: "✅ Backend running on http://localhost:3000"
  - See: "📡 WebSocket server on ws://localhost:8080"

### 2.5 Test Backend API

- [ ] Open new PowerShell window
- [ ] Test dashboard endpoint
  ```powershell
  Invoke-RestMethod -Uri "http://localhost:3000/api/dashboard" -Method Get
  ```
  Should return JSON with stats

### ✅ Step 2 Complete: Backend Running

**Verification:**
- [ ] Backend server running on port 3000
- [ ] WebSocket server running on port 8080
- [ ] API responds to requests
- [ ] Wallet directory created

---

## 🎨 Step 3: Frontend Dashboard Deployment

### 3.1 Navigate to Frontend

- [ ] Change directory
  ```powershell
  cd C:\Users\veeru\Downloads\BCFP\frontend
  ```

### 3.2 Install Dependencies

- [ ] Install npm packages
  ```powershell
  npm install
  ```
  Wait for completion (5-10 minutes)

### 3.3 Update API URLs (if needed)

- [ ] Check if backend is on different server/IP
- [ ] Update API URLs in components if needed
- [ ] Or create config file (see DEPLOYMENT_GUIDE_WINDOWS.md)

### 3.4 Start Frontend

**Option A: Development Server**
- [ ] Start development server
  ```powershell
  npm start
  ```
- [ ] Browser opens automatically at http://localhost:3001

**Option B: Production Build**
- [ ] Build production bundle
  ```powershell
  npm run build
  ```
- [ ] Install serve package
  ```powershell
  npm install -g serve
  ```
- [ ] Serve build
  ```powershell
  serve -s build -l 3001
  ```

### 3.5 Test Frontend

- [ ] Open browser: http://localhost:3001
- [ ] Dashboard loads without errors
- [ ] Can navigate between pages
- [ ] Connection status shows "Connected to Blockchain"

### ✅ Step 3 Complete: Frontend Running

**Verification:**
- [ ] Frontend accessible at http://localhost:3001
- [ ] Dashboard displays correctly
- [ ] Can connect to backend API
- [ ] No console errors in browser

---

## 🧪 Step 4: System Testing

### 4.1 Test Token Issue Flow

- [ ] Open Dashboard: http://localhost:3001
- [ ] Navigate to "Tokens" page
- [ ] Click "Issue New Token"
- [ ] Fill form:
  - Beneficiary ID: `hash_aadhaar_1`
  - Rice: 10 kg
  - Wheat: 5 kg
  - Sugar: 2 kg
- [ ] Click "Issue Token"
- [ ] Verify success message
- [ ] Verify token appears in table

### 4.2 Test Token Claim Flow

- [ ] Navigate to "Dealer" page
- [ ] Enter Token ID: `TOKEN001` (or newly created)
- [ ] Enter Location: `Shop 123, Hyderabad`
- [ ] Click "Claim Token"
- [ ] Verify success message
- [ ] Check token status changed to "CLAIMED"

### 4.3 Test Beneficiary View

- [ ] Navigate to "Beneficiary" page
- [ ] Enter Beneficiary ID: `hash_aadhaar_1`
- [ ] Click "View My Tokens"
- [ ] Verify tokens are displayed
- [ ] Check token statuses are correct

### 4.4 Test Dashboard Statistics

- [ ] Navigate to Dashboard
- [ ] Verify statistics cards show correct numbers
- [ ] Check progress bar updates
- [ ] Verify charts display data
- [ ] Check "Recent Transactions" section

### 4.5 Test Live Transactions

- [ ] Check right sidebar "Live Transactions"
- [ ] Issue a new token
- [ ] Verify transaction appears in live feed
- [ ] Claim a token
- [ ] Verify claim transaction appears

### ✅ Step 4 Complete: System Tested

**Verification:**
- [ ] All flows work correctly
- [ ] Data persists on blockchain
- [ ] Real-time updates work
- [ ] No errors in console/logs

---

## 🔒 Step 5: Production Configuration (Optional)

### 5.1 Configure Firewall

- [ ] Allow port 3000 (Backend)
  ```powershell
  New-NetFirewallRule -DisplayName "RationChain Backend" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
  ```

- [ ] Allow port 3001 (Frontend)
  ```powershell
  New-NetFirewallRule -DisplayName "RationChain Frontend" -Direction Inbound -LocalPort 3001 -Protocol TCP -Action Allow
  ```

- [ ] Allow port 8080 (WebSocket)
  ```powershell
  New-NetFirewallRule -DisplayName "RationChain WebSocket" -Direction Inbound -LocalPort 8080 -Protocol TCP -Action Allow
  ```

### 5.2 Setup as Windows Services

- [ ] Install PM2 for backend
  ```powershell
  npm install -g pm2
  ```

- [ ] Start backend with PM2
  ```powershell
  cd backend
  pm2 start server.js --name "rationchain-backend"
  pm2 save
  pm2 startup
  ```

- [ ] Configure frontend with IIS or Nginx
  - See DEPLOYMENT_GUIDE_WINDOWS.md for details

### ✅ Step 5 Complete: Production Ready

---

## 📊 Final Verification

### All Services Running

- [ ] Fabric Network: `docker ps` shows containers
- [ ] Backend: http://localhost:3000/api/dashboard responds
- [ ] Frontend: http://localhost:3001 loads
- [ ] WebSocket: ws://localhost:8080 connects

### Complete Flow Test

- [ ] Issue token ✅
- [ ] Claim token ✅
- [ ] View tokens ✅
- [ ] Dashboard updates ✅
- [ ] Live transactions ✅

---

## 🎉 Deployment Complete!

**Your RationChain system is now fully deployed and operational!**

### Next Steps:
1. Customize chaincode for your requirements
2. Add authentication/authorization
3. Integrate with UIDAI API for Aadhaar verification
4. Deploy to production environment
5. Set up monitoring and logging

---

## 📞 Troubleshooting

If any step fails:
1. Check the error message
2. Refer to DEPLOYMENT_GUIDE_WINDOWS.md troubleshooting section
3. Check Docker logs: `docker logs <container_name>`
4. Check backend logs in PowerShell window
5. Check browser console for frontend errors

---

**Last Updated:** Deployment Checklist v1.0
**For detailed instructions:** See DEPLOYMENT_GUIDE_WINDOWS.md

