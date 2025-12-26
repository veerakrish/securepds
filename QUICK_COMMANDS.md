# 🚀 Quick Commands Reference

## Current Status
- ✅ Fabric images installed
- ⚠️ Network not running (no containers)
- ⚠️ Backend not started
- ⚠️ Frontend not started

---

## Step 1: Start Fabric Network (WSL)

```bash
# Navigate to test-network
cd ~/fabric/fabric-samples/test-network

# Start network
./network.sh up createChannel -c rationchain -ca

# Verify (should show 5+ containers)
docker ps
```

**Expected containers:**
- orderer.example.com
- peer0.org1.example.com
- peer0.org2.example.com
- ca_org1
- ca_org2

---

## Step 2: Deploy Chaincode (WSL)

**If chaincode not already deployed:**

```bash
# Still in test-network directory
export PATH=${PWD}/../bin:$PATH
export FABRIC_CFG_PATH=${PWD}/../config/

# Set Org1 environment
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

# Copy chaincode (adjust path if needed)
cp -r /mnt/c/Users/veeru/Downloads/BCFP/chaincode/rationtoken ../chaincode/

# Package chaincode
peer lifecycle chaincode package rationtoken.tar.gz \
    --path ../chaincode/rationtoken/go \
    --lang golang \
    --label rationtoken_1.0

# Install on Org1
peer lifecycle chaincode install rationtoken.tar.gz

# Get package ID
peer lifecycle chaincode queryinstalled
# Copy the Package ID from output (e.g., rationtoken_1.0:abc123...)

# Set package ID variable (replace with actual ID)
PACKAGE_ID="rationtoken_1.0:YOUR_PACKAGE_ID_HERE"

# Approve for Org1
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

---

## Step 3: Copy Connection Profile (WSL)

```bash
# Copy connection profile to backend
cp organizations/peerOrganizations/org1.example.com/connection-org1.json /mnt/c/Users/veeru/Downloads/BCFP/backend/
```

---

## Step 4: Start Backend (WSL or Windows)

**Option A: WSL**
```bash
cd /mnt/c/Users/veeru/Downloads/BCFP/backend
npm install  # First time only
npm start
```

**Option B: Windows PowerShell**
```powershell
cd C:\Users\veeru\Downloads\BCFP\backend
npm install  # First time only
npm start
```

**Test:**
```bash
curl http://localhost:3000/api/dashboard
```

---

## Step 5: Start Frontend (Windows PowerShell)

```powershell
cd C:\Users\veeru\Downloads\BCFP\frontend
npm install  # First time only
npm start
```

**Browser opens:** http://localhost:3001

---

## Step 6: Configure WSL IP (If Needed)

**Find WSL IP:**
```bash
# In WSL
ip addr show eth0 | grep "inet\b" | awk '{print $2}' | cut -d/ -f1
```

**Update config:**
```bash
# Edit frontend/src/config.js
# Change API_BASE_URL to use WSL IP instead of localhost
```

---

## Quick Verification Commands

```bash
# Check Fabric network
docker ps

# Check backend
curl http://localhost:3000/api/dashboard

# Check frontend
# Open browser: http://localhost:3001
```

---

## Stop Everything

```bash
# Stop Fabric network
cd ~/fabric/fabric-samples/test-network
./network.sh down

# Stop backend: Ctrl+C in backend terminal
# Stop frontend: Ctrl+C in frontend terminal
```

---

**🎯 Start with Step 1: Start Fabric Network**

