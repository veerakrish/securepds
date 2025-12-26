# 🔧 Troubleshooting Backend Connection Issues

## Problem: `ERR_CONNECTION_REFUSED` from Windows to WSL Backend

### Step 1: Verify Backend is Actually Running (WSL)

```bash
# Check if backend process is running
ps aux | grep "node server.js"

# Check if port 3000 is listening
sudo netstat -tuln | grep :3000
# OR
sudo ss -tuln | grep :3000

# Check what's listening on port 3000
sudo lsof -i :3000
```

**Expected output:**
- Process should show `node server.js`
- Port 3000 should show `LISTEN` state
- Should show `0.0.0.0:3000` (not just `127.0.0.1:3000`)

### Step 2: Test Backend from WSL Itself

```bash
# Test health endpoint from WSL
curl http://localhost:3000/api/health

# Test with WSL IP
curl http://172.18.103.203:3000/api/health

# Test with 0.0.0.0
curl http://0.0.0.0:3000/api/health
```

**If localhost works but WSL IP doesn't:**
- Backend is only binding to localhost, not 0.0.0.0
- Check server.js - HOST should be '0.0.0.0'

### Step 3: Check Backend Console Output

When you run `npm start`, you should see:
```
✅ Backend running on http://0.0.0.0:3000
✅ WebSocket server listening on ws://0.0.0.0:8080
🌐 Accessible from Windows at http://172.18.103.203:3000
💚 Health check: http://172.18.103.203:3000/api/health
```

**If you see errors BEFORE these messages:**
- Backend crashed during startup
- Check for missing files (connection profile, credentials)
- Check for syntax errors

**If you see these messages but connection still fails:**
- Backend might have crashed AFTER printing success
- Check for uncaught exceptions
- Check backend console for error messages

### Step 4: Test from Windows

```powershell
# Test connection from Windows PowerShell
Test-NetConnection -ComputerName 172.18.103.203 -Port 3000

# Or use curl
curl http://172.18.103.203:3000/api/health

# Or use the test script
node check-backend.js
```

### Step 5: Check Windows Firewall

Run PowerShell as Administrator:

```powershell
# Check existing rules
Get-NetFirewallRule | Where-Object {$_.DisplayName -like "*WSL*" -or $_.DisplayName -like "*3000*"}

# Add rules if missing
New-NetFirewallRule -DisplayName "WSL Backend HTTP" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow -Profile Any
New-NetFirewallRule -DisplayName "WSL Backend WebSocket" -Direction Inbound -LocalPort 8080 -Protocol TCP -Action Allow -Profile Any

# Verify rules were added
Get-NetFirewallRule -DisplayName "WSL Backend*"
```

### Step 6: Verify WSL IP Address

```bash
# In WSL - get current IP
ip addr show eth0 | grep "inet\b" | awk '{print $2}' | cut -d/ -f1

# Should match the IP in frontend/src/config.js
```

**If IP changed:**
- Update `frontend/src/config.js` with new IP
- Restart frontend

### Step 7: Check WSL Network Configuration

```bash
# Check if WSL can reach Windows
ping $(cat /etc/resolv.conf | grep nameserver | awk '{print $2}')

# Check routing
ip route show
```

### Step 8: Restart Everything Cleanly

```bash
# In WSL - Stop backend (Ctrl+C or kill process)
pkill -f "node server.js"

# Wait a moment
sleep 2

# Verify port is free
sudo lsof -i :3000
# Should show nothing

# Restart backend
cd /mnt/c/Users/veeru/Downloads/BCFP/backend
npm start
```

### Step 9: Alternative - Use Port Forwarding

If direct connection still fails, try WSL port forwarding:

```powershell
# In Windows PowerShell (as Administrator)
netsh interface portproxy add v4tov4 listenport=3000 listenaddress=0.0.0.0 connectport=3000 connectaddress=172.18.103.203
netsh interface portproxy add v4tov4 listenport=8080 listenaddress=0.0.0.0 connectport=8080 connectaddress=172.18.103.203

# Then frontend can use localhost
# Update frontend/src/config.js:
# export const API_BASE_URL = 'http://localhost:3000/api';
# export const WS_URL = 'ws://localhost:8080';
```

### Step 10: Check Backend Logs

Look for:
- Uncaught exceptions
- Port binding errors
- Missing file errors
- Fabric connection errors (these shouldn't prevent server from starting)

## Quick Diagnostic Commands

**In WSL:**
```bash
# Is backend running?
ps aux | grep node

# Is port listening?
sudo ss -tuln | grep :3000

# Can WSL reach itself?
curl http://172.18.103.203:3000/api/health
```

**In Windows PowerShell:**
```powershell
# Can Windows reach WSL?
Test-NetConnection -ComputerName 172.18.103.203 -Port 3000

# Test HTTP
curl http://172.18.103.203:3000/api/health
```

## Common Issues & Solutions

### Issue: Backend says "running" but connection refused
**Solution:** Backend likely crashed after startup. Check console for errors.

### Issue: Port 3000 already in use
**Solution:** 
```bash
sudo lsof -i :3000  # Find process
kill <PID>  # Kill it
```

### Issue: Firewall blocking
**Solution:** Add firewall rules (see Step 5)

### Issue: Wrong IP address
**Solution:** Get current WSL IP and update config.js

### Issue: Backend only listening on localhost
**Solution:** Verify HOST = '0.0.0.0' in server.js

