# 🔍 Debug: "Error Loading Tokens"

## Step-by-Step Debugging

### Step 1: Check Backend Console

Look at your **backend terminal** (where you ran `npm start`). What error message do you see?

Common errors:
- `Identity admin not found in wallet`
- `Failed to connect to peer`
- `Channel rationchain not found`
- `Chaincode rationtoken not found`

**Paste the exact error from backend console.**

---

### Step 2: Test Backend API Directly (Windows PowerShell)

```powershell
# Test dashboard endpoint
Invoke-RestMethod -Uri "http://localhost:3000/api/dashboard" -Method Get

# Test tokens endpoint
Invoke-RestMethod -Uri "http://localhost:3000/api/tokens" -Method Get
```

**What error do you get?** (Paste the output)

---

### Step 3: Verify Chaincode is Deployed (WSL)

```bash
cd ~/rationchain/fabric-samples/test-network

# Set environment
export PATH=${PWD}/../bin:$PATH
export FABRIC_CFG_PATH=${PWD}/../config/
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

# Check if chaincode is committed
peer lifecycle chaincode querycommitted --channelID rationchain --name rationtoken

# Try querying directly
peer chaincode query -C rationchain -n rationtoken -c '{"function":"GetAllTokens","Args":[]}'
```

**Does this work?** (Paste output)

---

### Step 4: Check Backend Files (Windows)

```powershell
cd C:\Users\veeru\Downloads\BCFP\backend

# Check if connection profile exists
Test-Path connection-org1.json

# Check if Admin credentials exist
Test-Path Admin@org1.example.com

# Check if wallet exists
Test-Path wallet

# List wallet contents
dir wallet
```

**What do you see?**

---

### Step 5: Check Connection Profile (Windows)

```powershell
# Open connection profile
notepad connection-org1.json
```

**Check:**
- Are all `localhost` replaced with WSL IP? (e.g., `172.20.10.2`)
- Does it have `peers` section?
- Does it have `orderers` section?

---

## Quick Fixes Based on Error

### Error: "Identity admin not found in wallet"

**Fix:**
```powershell
# In Windows PowerShell
cd C:\Users\veeru\Downloads\BCFP\backend

# Delete wallet to recreate
Remove-Item -Recurse -Force wallet -ErrorAction SilentlyContinue

# Restart backend
npm start
```

Backend should recreate wallet with Admin identity.

---

### Error: "Failed to connect to peer" or "Connection refused"

**Fix:** Update connection profile with correct WSL IP:

1. Get WSL IP:
   ```bash
   # In WSL
   hostname -I | awk '{print $1}'
   ```

2. Update connection profile:
   ```powershell
   # In Windows PowerShell
   cd C:\Users\veeru\Downloads\BCFP\backend
   node fix-connection.js
   # Enter WSL IP when prompted
   ```

3. Restart backend

---

### Error: "Channel rationchain not found"

**Fix:** Channel might not be created. Check in WSL:

```bash
cd ~/rationchain/fabric-samples/test-network
export PATH=${PWD}/../bin:$PATH
export FABRIC_CFG_PATH=${PWD}/../config/
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

peer channel list
```

If channel doesn't exist, recreate:
```bash
IMAGE_TAG=2.5.14 CA_IMAGE_TAG=1.5.15 ./network.sh createChannel -c rationchain
```

---

### Error: "Chaincode rationtoken not found"

**Fix:** Deploy chaincode:

```bash
cd ~/rationchain/fabric-samples/test-network

# Copy chaincode
cp -r /mnt/c/Users/veeru/Downloads/BCFP/chaincode/rationtoken ~/rationchain/fabric-samples/chaincode/

# Deploy
IMAGE_TAG=2.5.14 CA_IMAGE_TAG=1.5.15 ./network.sh deployCC -c rationchain -ccn rationtoken -ccp ../chaincode/rationtoken/go -ccl go

# Initialize
./network.sh invoke -c rationchain -ccn rationtoken -c '{"function":"InitLedger","Args":[]}'
```

---

## Most Common Issue: Connection Profile Still Has localhost

**Quick Check:**
```powershell
cd C:\Users\veeru\Downloads\BCFP\backend
Select-String -Path connection-org1.json -Pattern "localhost"
```

If you see `localhost`, that's the problem! Run:
```powershell
node fix-connection.js
```

---

**Please share:**
1. Backend console error message
2. Output of `Invoke-RestMethod -Uri "http://localhost:3000/api/tokens" -Method Get`
3. Output of `peer channel list` (from WSL)

This will help me pinpoint the exact issue!

