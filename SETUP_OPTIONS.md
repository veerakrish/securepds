# 🎯 Frontend & Backend Setup Options

## Current Situation
- ✅ **Fabric Network:** Running in WSL
- ❓ **Backend:** Can run in WSL or Windows
- ❓ **Frontend:** Should run in Windows (for browser)

---

## Option 1: Backend in WSL, Frontend in Windows (RECOMMENDED ✅)

**Why this is easier:**
- Backend can access Fabric network directly (same filesystem)
- No need to copy credentials or fix connection profiles
- Simpler networking

### Setup Steps:

#### 1. Start Backend in WSL

```bash
# In WSL terminal
cd /mnt/c/Users/veeru/Downloads/BCFP/backend

# Install dependencies (first time only)
npm install

# Copy connection profile (if not already done)
cp ~/rationchain/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json .

# Start backend
npm start
```

**Expected output:**
```
✅ Backend running on http://localhost:3000
📡 WebSocket server on ws://localhost:8080
```

#### 2. Get WSL IP Address

```bash
# In WSL
hostname -I | awk '{print $1}'
# Example: 172.20.10.2
# Copy this IP!
```

#### 3. Update Frontend Config (Windows)

Edit `C:\Users\veeru\Downloads\BCFP\frontend\src\config.js`:

```javascript
// Replace localhost with your WSL IP
export const API_BASE_URL = 'http://172.20.10.2:3000/api';  // Use your WSL IP
export const WS_URL = 'ws://172.20.10.2:8080';  // Use your WSL IP
```

#### 4. Start Frontend in Windows

```powershell
# In Windows PowerShell
cd C:\Users\veeru\Downloads\BCFP\frontend
npm install  # First time only
npm start
```

**Browser opens:** http://localhost:3001

**Status should show:** "Connected to Blockchain" ✅

---

## Option 2: Both Backend & Frontend in Windows

**Why this is harder:**
- Need to copy credentials from WSL
- Need to update connection profile with WSL IP
- More steps, more things that can go wrong

### Setup Steps:

#### 1. Copy Everything from WSL to Windows (WSL)

```bash
# In WSL terminal
# Copy connection profile
cp ~/rationchain/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json \
  /mnt/c/Users/veeru/Downloads/BCFP/backend/

# Copy Admin credentials
cp -r ~/rationchain/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com \
  /mnt/c/Users/veeru/Downloads/BCFP/backend/
```

#### 2. Get WSL IP and Update Connection Profile (Windows)

```bash
# In WSL - get IP
hostname -I | awk '{print $1}'
```

```powershell
# In Windows PowerShell
cd C:\Users\veeru\Downloads\BCFP\backend
node fix-connection.js
# Enter WSL IP when prompted
```

#### 3. Update Backend server.js Path (Already Done ✅)

The path is already updated to check Windows location first.

#### 4. Start Backend in Windows

```powershell
cd C:\Users\veeru\Downloads\BCFP\backend
npm install
npm start
```

#### 5. Start Frontend in Windows

```powershell
cd C:\Users\veeru\Downloads\BCFP\frontend
npm install
npm start
```

**Frontend config:** Keep `localhost` since both are on Windows.

---

## 🎯 My Recommendation: Option 1 (Backend in WSL)

**Reasons:**
1. ✅ Simpler - no credential copying needed
2. ✅ More reliable - direct access to Fabric files
3. ✅ Easier to debug - everything Fabric-related in one place
4. ✅ Less configuration - connection profile works as-is

**Only downside:** Frontend needs WSL IP in config (one-time change)

---

## Quick Setup (Option 1 - Recommended)

### Terminal 1: WSL - Backend

```bash
cd /mnt/c/Users/veeru/Downloads/BCFP/backend
cp ~/rationchain/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json .
npm install
npm start
```

### Terminal 2: Windows PowerShell - Frontend

```powershell
# Get WSL IP first (run in WSL):
# hostname -I | awk '{print $1}'

# Then update frontend/src/config.js with that IP
# Then:
cd C:\Users\veeru\Downloads\BCFP\frontend
npm install
npm start
```

---

## Troubleshooting "Connecting" Status

If frontend shows "Connecting...":

1. **Check backend is running:**
   ```powershell
   # Windows PowerShell
   Invoke-RestMethod -Uri "http://localhost:3000/api/dashboard" -Method Get
   ```
   If backend is in WSL, use WSL IP:
   ```powershell
   Invoke-RestMethod -Uri "http://172.20.10.2:3000/api/dashboard" -Method Get
   ```

2. **Check frontend config.js:**
   - If backend in WSL → Use WSL IP
   - If backend in Windows → Use `localhost`

3. **Check browser console:**
   - Press F12 → Console tab
   - Look for CORS errors or connection errors

4. **Check firewall:**
   ```powershell
   # Allow WSL ports through Windows firewall
   New-NetFirewallRule -DisplayName "WSL Backend" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow
   ```

---

## Summary

**Best Setup:**
- ✅ Fabric Network: WSL
- ✅ Backend: WSL  
- ✅ Frontend: Windows
- ✅ Frontend config: Use WSL IP

This is the simplest and most reliable configuration!

