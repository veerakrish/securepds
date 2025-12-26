# 🎯 Next Steps - Your Current Status

## ✅ What You Have

- ✅ Docker installed in WSL Ubuntu 20.04
- ✅ Hyperledger Fabric images downloaded
- ✅ Fabric network ready to start

## ⚠️ Current Status

**Fabric Network:** Not running (no containers active)
**Backend:** Not started
**Frontend:** Not started

---

## 🚀 Step-by-Step: Start Everything

### Step 1: Start Fabric Network

```bash
# In WSL Ubuntu terminal
cd ~/fabric/fabric-samples/test-network

# Start network
./network.sh up createChannel -c rationchain -ca
```

**Expected output:**
- Network starts successfully
- 5+ containers running
- Channel 'rationchain' created

**Verify:**
```bash
docker ps
# Should show: orderer, peer0.org1, peer0.org2, ca_org1, ca_org2
```

---

### Step 2: Deploy Chaincode (If Not Already Deployed)

```bash
# Still in test-network directory
# Set environment variables
export PATH=${PWD}/../bin:$PATH
export FABRIC_CFG_PATH=${PWD}/../config/

# Set Org1 peer environment
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

# Copy chaincode to fabric-samples (if not already there)
# Assuming project is at: /mnt/c/Users/veeru/Downloads/BCFP
cp -r /mnt/c/Users/veeru/Downloads/BCFP/chaincode/rationtoken ../chaincode/

# Package chaincode
peer lifecycle chaincode package rationtoken.tar.gz \
    --path ../chaincode/rationtoken/go \
    --lang golang \
    --label rationtoken_1.0

# Install on Org1
peer lifecycle chaincode install rationtoken.tar.gz

# Get package ID (copy from output)
peer lifecycle chaincode queryinstalled
# Copy the Package ID (format: rationtoken_1.0:abc123...)

# Approve for Org1 (replace PACKAGE_ID with actual ID)
PACKAGE_ID="rationtoken_1.0:YOUR_PACKAGE_ID_HERE"
peer lifecycle chaincode approveformyorg \
    -o localhost:7050 \
    --ordererTLSHostnameOverride orderer.example.com \
    --channelID rationchain \
    --name rationtoken \
    --version 1.0 \
    --package-id $PACKAGE_ID \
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
    --package-id $PACKAGE_ID \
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

**Verify chaincode:**
```bash
peer lifecycle chaincode querycommitted --channelID rationchain --name rationtoken
```

---

### Step 3: Copy Connection Profile

```bash
# Copy connection profile to backend
cp organizations/peerOrganizations/org1.example.com/connection-org1.json /mnt/c/Users/veeru/Downloads/BCFP/backend/
```

---

### Step 4: Start Backend Server

**Option A: Run in WSL**
```bash
# In WSL terminal
cd /mnt/c/Users/veeru/Downloads/BCFP/backend

# Install dependencies (first time only)
npm install

# Start server
npm start
```

**Option B: Run in Windows PowerShell**
```powershell
# In PowerShell
cd C:\Users\veeru\Downloads\BCFP\backend
npm install  # First time only
npm start
```

**Expected output:**
```
Admin identity added to wallet
✅ Backend running on http://localhost:3000
📡 WebSocket server on ws://localhost:8080
```

**Test backend:**
```bash
curl http://localhost:3000/api/dashboard
```

---

### Step 5: Start Frontend Dashboard

```powershell
# In Windows PowerShell (new terminal)
cd C:\Users\veeru\Downloads\BCFP\frontend

# Install dependencies (first time only)
npm install

# Configure WSL IP if needed (see below)
# Edit: frontend/src/config.js

# Start frontend
npm start
```

**Expected:** Browser opens at http://localhost:3001

---

### Step 6: Configure WSL IP (If Frontend Can't Connect)

**Find WSL IP:**
```bash
# In WSL
ip addr show eth0 | grep "inet\b" | awk '{print $2}' | cut -d/ -f1
# Example: 172.20.10.2
```

**Update frontend config:**
```javascript
// Edit: frontend/src/config.js
// Change from localhost to WSL IP
export const API_BASE_URL = 'http://172.20.10.2:3000/api';  // Your WSL IP
export const WS_URL = 'ws://172.20.10.2:8080';
```

---

## ✅ Verification Checklist

After completing all steps:

- [ ] Fabric network running: `docker ps` shows 5+ containers
- [ ] Chaincode deployed: `peer lifecycle chaincode querycommitted` works
- [ ] Backend running: `curl http://localhost:3000/api/dashboard` returns JSON
- [ ] Frontend running: Browser opens at http://localhost:3001
- [ ] Frontend connects: Dashboard shows "Connected to Blockchain"

---

## 🧪 Quick Test

1. **Open:** http://localhost:3001
2. **Go to:** "Tokens" page
3. **Click:** "Issue New Token"
4. **Fill:**
   - Beneficiary ID: `hash_aadhaar_test`
   - Rice: 10, Wheat: 5, Sugar: 2
5. **Click:** "Issue Token"
6. **Verify:** Success message appears, token shows in table

---

## 🐛 Troubleshooting

### Network won't start
```bash
# Check Docker is running
docker ps

# Check if ports are in use
netstat -tulpn | grep -E "7050|7051|9051"

# Clean restart
cd fabric-samples/test-network
./network.sh down
./network.sh up createChannel -c rationchain -ca
```

### Backend can't connect
- Verify connection profile exists: `ls backend/connection-org1.json`
- Check Fabric network is running: `docker ps`
- Verify paths in `backend/server.js` are correct

### Frontend can't connect
- Get WSL IP and update `frontend/src/config.js`
- Check backend is running: `curl http://localhost:3000/api/dashboard`
- Check firewall rules

---

## 📚 Reference Documents

- **QUICK_START_WSL.md** - Quick 3-step guide
- **WSL_DEPLOYMENT_GUIDE.md** - Complete deployment guide
- **TESTING_GUIDE.md** - Comprehensive testing steps

---

**🎯 Start with Step 1: Start Fabric Network**

Good luck! 🚀

