# Fix Backend Connection to WSL Fabric Network

## Problem
Backend on Windows can't access WSL Fabric network paths and credentials.

## Solution: Copy Everything to Windows + Update Paths

### Step 1: Copy Connection Profile + Credentials to Windows (WSL)

```bash
# In WSL
cd ~/rationchain/fabric-samples/test-network

# Copy connection profile
cp organizations/peerOrganizations/org1.example.com/connection-org1.json \
  /mnt/c/Users/veeru/Downloads/BCFP/backend/

# Copy entire Admin credentials directory
cp -r organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com \
  /mnt/c/Users/veeru/Downloads/BCFP/backend/
```

### Step 2: Get WSL IP Address (WSL)

```bash
# In WSL
hostname -I | awk '{print $1}'
# Example output: 172.20.10.2
# Copy this IP - you'll need it
```

### Step 3: Update Backend Connection Profile (Windows)

The connection profile uses `localhost` which won't work from Windows. We need to update it to use WSL IP.

**Option A: Edit connection profile directly**

Edit `C:\Users\veeru\Downloads\BCFP\backend\connection-org1.json`:

Find all instances of `"localhost"` and replace with your WSL IP (e.g., `172.20.10.2`).

**Option B: Use a script to update it**

Create `backend/update-connection-profile.js`:

```javascript
const fs = require('fs');
const path = require('path');

const ccpPath = path.join(__dirname, 'connection-org1.json');
const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

// Replace localhost with WSL IP (update this IP)
const WSL_IP = '172.20.10.2'; // CHANGE THIS TO YOUR WSL IP

function replaceLocalhost(obj) {
  for (let key in obj) {
    if (typeof obj[key] === 'string') {
      obj[key] = obj[key].replace(/localhost/g, WSL_IP);
    } else if (typeof obj[key] === 'object' && obj[key] !== null) {
      replaceLocalhost(obj[key]);
    }
  }
}

replaceLocalhost(ccp);
fs.writeFileSync(ccpPath, JSON.stringify(ccp, null, 2));
console.log('Connection profile updated with WSL IP:', WSL_IP);
```

Run it:
```powershell
cd C:\Users\veeru\Downloads\BCFP\backend
node update-connection-profile.js
```

### Step 4: Update Backend server.js Paths (Windows)

Edit `backend/server.js`:

Find line ~61:
```javascript
const credPath = path.resolve(__dirname, '../fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com');
```

Replace with:
```javascript
const credPath = path.resolve(__dirname, 'Admin@org1.example.com');
```

### Step 5: Restart Backend (Windows PowerShell)

```powershell
cd C:\Users\veeru\Downloads\BCFP\backend
npm start
```

Check for errors in the console. Should see:
- "Admin identity added to wallet" or "Admin identity already exists"
- "✅ Backend running on http://localhost:3000"

### Step 6: Test Backend API (Windows PowerShell)

```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/dashboard" -Method Get
```

Should return JSON with stats.

### Step 7: Test Frontend (Windows)

Frontend should already be configured to use `localhost:3000` for backend, which should work.

Open: http://localhost:3001

Try issuing a token again.

---

## Quick Debugging

If still getting errors:

1. **Check backend console** - Look for specific error messages
2. **Test backend directly:**
   ```powershell
   curl http://localhost:3000/api/dashboard
   ```
3. **Check if wallet exists:**
   ```powershell
   dir C:\Users\veeru\Downloads\BCFP\backend\wallet
   ```
4. **Check connection profile:**
   ```powershell
   type C:\Users\veeru\Downloads\BCFP\backend\connection-org1.json | findstr "localhost"
   ```
   Should show WSL IP, not localhost

---

## Alternative: Run Backend in WSL (Easier)

If the above is too complex, run backend in WSL instead:

```bash
# In WSL
cd /mnt/c/Users/veeru/Downloads/BCFP/backend
npm install
npm start
```

Then update frontend `config.js` to use WSL IP for backend.

