# 🚨 Quick Fix: Backend "Error issuing token"

## Problem
Backend on Windows can't connect to Fabric network in WSL.

## Quick Fix (3 Steps)

### Step 1: Get WSL IP Address (WSL Terminal)

```bash
hostname -I | awk '{print $1}'
# Example: 172.20.10.2
# Copy this IP!
```

### Step 2: Copy Credentials to Windows (WSL Terminal)

```bash
# Copy connection profile (if not already done)
cp ~/rationchain/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json \
  /mnt/c/Users/veeru/Downloads/BCFP/backend/

# Copy Admin credentials (IMPORTANT!)
cp -r ~/rationchain/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com \
  /mnt/c/Users/veeru/Downloads/BCFP/backend/
```

### Step 3: Update Connection Profile (Windows PowerShell)

```powershell
cd C:\Users\veeru\Downloads\BCFP\backend

# Run the fix script
node fix-connection.js
# Enter your WSL IP when prompted

# Restart backend
npm start
```

---

## Alternative: Manual Fix

If the script doesn't work, manually edit `connection-org1.json`:

1. Open `C:\Users\veeru\Downloads\BCFP\backend\connection-org1.json`
2. Find all `"localhost"` and replace with your WSL IP (e.g., `"172.20.10.2"`)
3. Save file
4. Restart backend

---

## Verify It Works

```powershell
# Test backend
Invoke-RestMethod -Uri "http://localhost:3000/api/dashboard" -Method Get

# Should return JSON with stats
```

Then try issuing a token from frontend again.

---

## Still Not Working?

Check backend console for specific error messages and share them.

