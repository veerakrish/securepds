# 🐧 RationChain WSL/Ubuntu Deployment Guide

Complete deployment guide for Hyperledger Fabric on Ubuntu 20.04 (WSL) with Windows frontend/backend.

---

## 📋 Port Configuration

| Service | Port | Description |
|---------|------|-------------|
| Backend API | **3000** | Node.js Express server |
| Frontend Dashboard | **3001** | React development server |
| WebSocket | **8080** | Real-time updates |
| Fabric Orderer | 7050 | Blockchain orderer |
| Fabric Peer Org1 | 7051 | Organization 1 peer |
| Fabric Peer Org2 | 9051 | Organization 2 peer |

**✅ Port conflicts resolved!** Frontend uses 3001, backend uses 3000.

---

## 🔧 Prerequisites (Already Installed)

- ✅ Docker installed in WSL Ubuntu 20.04
- ✅ Hyperledger Fabric setup in WSL

---

## 📍 Step 1: Verify Fabric Network Setup

### 1.1 Check WSL Environment

```bash
# Open WSL Ubuntu terminal
wsl

# Navigate to project (adjust path as needed)
cd /mnt/c/Users/veeru/Downloads/BCFP

# Or if project is in WSL home
cd ~/BCFP
```

### 1.2 Verify Fabric Network

```bash
# Check if fabric-samples exists
ls fabric-samples/

# Navigate to test-network
cd fabric-samples/test-network

# Check if network is running
docker ps
```

**Expected output:** Should show containers:
- `orderer.example.com`
- `peer0.org1.example.com`
- `peer0.org2.example.com`
- `ca_org1`
- `ca_org2`

### 1.3 Start Network (if not running)

```bash
# Stop any existing network
./network.sh down

# Start network
./network.sh up createChannel -c rationchain -ca
```

### 1.4 Verify Chaincode Deployment

```bash
# Check if chaincode is deployed
peer lifecycle chaincode querycommitted --channelID rationchain --name rationtoken
```

**If chaincode not deployed, deploy it:**

```bash
# Set environment variables
export PATH=${PWD}/../bin:$PATH
export FABRIC_CFG_PATH=${PWD}/../config/

# Set Org1 peer environment
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

# Package chaincode
peer lifecycle chaincode package rationtoken.tar.gz \
    --path ../chaincode/rationtoken/go \
    --lang golang \
    --label rationtoken_1.0

# Install on Org1
peer lifecycle chaincode install rationtoken.tar.gz

# Get package ID
peer lifecycle chaincode queryinstalled
# Copy the Package ID from output

# Approve for Org1 (replace PACKAGE_ID)
peer lifecycle chaincode approveformyorg \
    -o localhost:7050 \
    --ordererTLSHostnameOverride orderer.example.com \
    --channelID rationchain \
    --name rationtoken \
    --version 1.0 \
    --package-id PACKAGE_ID \
    --sequence 1 \
    --tls \
    --cafile ${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

# Set Org2 environment
export CORE_PEER_LOCALMSPID="Org2MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org2.example.com/users/Admin@org2.example.com/msp
export CORE_PEER_ADDRESS=localhost:9051

# Install on Org2
peer lifecycle chaincode install rationtoken.tar.gz

# Approve for Org2
peer lifecycle chaincode approveformyorg \
    -o localhost:7050 \
    --ordererTLSHostnameOverride orderer.example.com \
    --channelID rationchain \
    --name rationtoken \
    --version 1.0 \
    --package-id PACKAGE_ID \
    --sequence 1 \
    --tls \
    --cafile ${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

# Commit chaincode
peer lifecycle chaincode commit \
    -o localhost:7050 \
    --ordererTLSHostnameOverride orderer.example.com \
    --channelID rationchain \
    --name rationtoken \
    --version 1.0 \
    --sequence 1 \
    --tls \
    --cafile ${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem \
    --peerAddresses localhost:7051 \
    --tlsRootCertFiles ${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt \
    --peerAddresses localhost:9051 \
    --tlsRootCertFiles ${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt

# Initialize ledger
peer chaincode invoke \
    -o localhost:7050 \
    --ordererTLSHostnameOverride orderer.example.com \
    --tls \
    --cafile ${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem \
    -C rationchain \
    -n rationtoken \
    --peerAddresses localhost:7051 \
    --tlsRootCertFiles ${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt \
    --peerAddresses localhost:9051 \
    --tlsRootCertFiles ${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt \
    -c '{"function":"InitLedger","Args":[]}'
```

### 1.5 Copy Connection Profile to Windows

```bash
# From WSL, copy connection profile to Windows accessible location
# Option 1: Copy to Windows path
cp organizations/peerOrganizations/org1.example.com/connection-org1.json /mnt/c/Users/veeru/Downloads/BCFP/backend/

# Option 2: Keep in WSL and update backend paths
# (We'll configure backend to access WSL paths)
```

**✅ Step 1 Complete:** Fabric network running and chaincode deployed.

---

## 🔧 Step 2: Backend Deployment

### 2.1 Install Node.js (if not installed)

```bash
# In WSL Ubuntu
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify
node --version
npm --version
```

### 2.2 Setup Backend in WSL

```bash
# Navigate to backend directory
cd /mnt/c/Users/veeru/Downloads/BCFP/backend
# OR if copied to WSL
cd ~/BCFP/backend

# Install dependencies
npm install
```

### 2.3 Update Backend Paths for WSL

The backend needs to access Fabric network files. Update `backend/server.js`:

**Option A: If connection profile is in Windows path:**
- Already configured, should work

**Option B: If connection profile is in WSL:**

Update the paths in `server.js`:

```javascript
// Update connection profile path
const ccpPath = path.resolve(__dirname, '../fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json');

// Update credentials path
const credPath = path.resolve(__dirname, '../fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com');
```

### 2.4 Start Backend Server

```bash
# In WSL terminal
cd backend
npm start
```

**Expected output:**
```
Admin identity added to wallet
Connection profile copied
✅ Backend running on http://localhost:3000
📡 WebSocket server on ws://localhost:8080
```

### 2.5 Test Backend API

**From WSL:**
```bash
curl http://localhost:3000/api/dashboard
```

**From Windows PowerShell:**
```powershell
# Get WSL IP address first
wsl hostname -I

# Then test (replace with actual WSL IP)
Invoke-RestMethod -Uri "http://<WSL_IP>:3000/api/dashboard" -Method Get
```

**✅ Step 2 Complete:** Backend running on port 3000.

---

## 🎨 Step 3: Frontend Deployment

### 3.1 Install Node.js on Windows (if not installed)

- Download from: https://nodejs.org/
- Install Node.js 18+ LTS version

### 3.2 Setup Frontend on Windows

```powershell
# Open PowerShell
cd C:\Users\veeru\Downloads\BCFP\frontend

# Install dependencies
npm install
```

### 3.3 Configure API URLs for WSL

**If backend is in WSL, update `frontend/src/config.js`:**

```javascript
// Get WSL IP address
// In WSL: ip addr show eth0 | grep "inet\b" | awk '{print $2}' | cut -d/ -f1
// Example: 172.20.10.2

export const API_BASE_URL = 'http://172.20.10.2:3000/api';  // Replace with your WSL IP
export const WS_URL = 'ws://172.20.10.2:8080';  // Replace with your WSL IP
```

**To find WSL IP:**
```bash
# In WSL
ip addr show eth0 | grep "inet\b" | awk '{print $2}' | cut -d/ -f1
```

### 3.4 Start Frontend

```powershell
# In PowerShell
cd C:\Users\veeru\Downloads\BCFP\frontend
npm start
```

**Expected:** Browser opens at `http://localhost:3001`

**✅ Step 3 Complete:** Frontend running on port 3001.

---

## 🔍 Step 4: Network Configuration

### 4.1 WSL Network Access from Windows

WSL2 uses a virtual network adapter. To access WSL services from Windows:

1. **Find WSL IP:**
   ```bash
   # In WSL
   ip addr show eth0 | grep "inet\b" | awk '{print $2}' | cut -d/ -f1
   ```

2. **Update Windows hosts file (optional):**
   ```powershell
   # Run PowerShell as Administrator
   # Add to C:\Windows\System32\drivers\etc\hosts
   # 172.20.10.2  wsl-backend
   ```

3. **Or use WSL IP directly in config.js**

### 4.2 Firewall Configuration

**Windows Firewall:**
```powershell
# Allow WSL ports through firewall
New-NetFirewallRule -DisplayName "WSL Backend" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
New-NetFirewallRule -DisplayName "WSL WebSocket" -Direction Inbound -LocalPort 8080 -Protocol TCP -Action Allow
```

**WSL Firewall (usually not needed):**
```bash
# In WSL
sudo ufw allow 3000/tcp
sudo ufw allow 8080/tcp
```

---

## ✅ Verification Checklist

- [ ] Fabric network running: `docker ps` shows 5+ containers
- [ ] Chaincode deployed: `peer lifecycle chaincode querycommitted` works
- [ ] Backend running: `curl http://localhost:3000/api/dashboard` returns JSON
- [ ] Frontend running: Browser opens at http://localhost:3001
- [ ] Frontend connects to backend: Dashboard shows "Connected to Blockchain"
- [ ] WebSocket working: Live transactions panel shows connection

---

## 🐛 Troubleshooting

### Backend can't connect to Fabric

**Issue:** Backend can't find connection profile or credentials

**Solution:**
```bash
# Verify paths in WSL
cd ~/BCFP/fabric-samples/test-network
ls organizations/peerOrganizations/org1.example.com/connection-org1.json

# Update backend/server.js paths to match WSL structure
```

### Frontend can't connect to backend

**Issue:** CORS errors or connection refused

**Solution:**
1. Get WSL IP: `ip addr show eth0 | grep "inet\b" | awk '{print $2}' | cut -d/ -f1`
2. Update `frontend/src/config.js` with WSL IP
3. Ensure backend CORS allows Windows origin
4. Check firewall rules

### Port already in use

**Issue:** Port 3000 or 3001 already in use

**Solution:**
```bash
# Find process using port
sudo lsof -i :3000
sudo lsof -i :3001

# Kill process
sudo kill -9 <PID>
```

---

## 📝 Quick Reference

### Start All Services

**Terminal 1 (WSL) - Fabric Network:**
```bash
cd fabric-samples/test-network
./network.sh up createChannel -c rationchain -ca
```

**Terminal 2 (WSL) - Backend:**
```bash
cd backend
npm start
```

**Terminal 3 (Windows PowerShell) - Frontend:**
```powershell
cd C:\Users\veeru\Downloads\BCFP\frontend
npm start
```

### Stop All Services

**Stop Frontend:** Ctrl+C in PowerShell

**Stop Backend:** Ctrl+C in WSL terminal

**Stop Fabric:**
```bash
cd fabric-samples/test-network
./network.sh down
```

---

**🎉 Your RationChain system is ready!**

Next: Follow **TESTING_GUIDE.md** for complete system testing.

