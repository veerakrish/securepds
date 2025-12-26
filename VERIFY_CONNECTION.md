# ✅ Backend Connection Verified - Next Steps

## Current Status
- ✅ Backend server is running and staying alive
- ✅ Server is listening on port 3000
- ✅ WebSocket server is running on port 8080

## Verification Steps

### 1. Test from WSL
```bash
# Test health endpoint
curl http://localhost:3000/api/health

# Should return:
# {"success":true,"status":"Backend is running",...}
```

### 2. Test from Windows PowerShell
```powershell
# Test health endpoint
curl http://172.18.103.203:3000/api/health

# Or use browser:
# http://172.18.103.203:3000/api/health
```

### 3. Check Frontend Connection
1. Open frontend in browser: http://localhost:3001
2. Check status in header - should show "Connected to Blockchain" or "Backend Running"
3. If still showing "Connection Failed":
   - Check browser console (F12) for errors
   - Verify `frontend/src/config.js` has correct IP: `172.18.103.203`
   - Refresh the page

### 4. Test Dashboard
- Navigate to Dashboard page
- Should show statistics (may be zeros if no tokens yet)
- Should not show connection errors

## If Frontend Still Can't Connect

### Check Windows Firewall
Run PowerShell as Administrator:
```powershell
# Add firewall rules if missing
New-NetFirewallRule -DisplayName "WSL Backend HTTP" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow -Profile Any
New-NetFirewallRule -DisplayName "WSL Backend WebSocket" -Direction Inbound -LocalPort 8080 -Protocol TCP -Action Allow -Profile Any
```

### Verify Frontend Config
Check `frontend/src/config.js`:
```javascript
export const API_BASE_URL = 'http://172.18.103.203:3000/api';
export const WS_URL = 'ws://172.18.103.203:8080';
```

## Next Steps for Full Functionality

### 1. Copy Fabric Files (if not done)
```bash
# In WSL
cd ~/rationchain/fabric-samples/test-network
cp organizations/peerOrganizations/org1.example.com/connection-org1.json \
   /mnt/c/Users/veeru/Downloads/BCFP/backend/
cp -r organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com \
   /mnt/c/Users/veeru/Downloads/BCFP/backend/
```

### 2. Restart Backend
After copying files, restart backend to initialize wallet:
```bash
cd /mnt/c/Users/veeru/Downloads/BCFP/backend
npm start
```

You should see:
- ✅ Connection profile copied
- ✅ Admin identity added to wallet

### 3. Test Full Functionality
- Issue a token from the frontend
- View tokens
- Test dealer claim functionality

## Troubleshooting

If backend stops working:
1. Check console for errors
2. Verify process is running: `ps aux | grep "node server.js"`
3. Check port is listening: `sudo ss -tuln | grep :3000`
4. Restart backend if needed

## Success Indicators

✅ Backend console shows: "Server is running and waiting for connections..."
✅ Health endpoint responds: `curl http://localhost:3000/api/health`
✅ Frontend status shows: "Connected to Blockchain"
✅ No connection errors in browser console

