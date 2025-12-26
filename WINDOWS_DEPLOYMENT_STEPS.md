# 🪟 Windows Deployment - Quick Reference

## Prerequisites Checklist

- [ ] Docker Desktop installed and running
- [ ] Git for Windows installed
- [ ] Go 1.21+ installed
- [ ] Node.js 18+ installed
- [ ] PowerShell (Administrator access)

---

## Step 1: Hyperledger Fabric Deployment

### Option A: Using PowerShell Script (Recommended)

```powershell
# Open PowerShell as Administrator
cd C:\Users\veeru\Downloads\BCFP\deployment
.\deploy-fabric-windows.ps1
```

### Option B: Manual Steps

1. **Install Prerequisites** (if not done)
   - Docker Desktop: https://www.docker.com/products/docker-desktop/
   - Git: https://git-scm.com/download/win
   - Go: https://go.dev/dl/
   - Node.js: https://nodejs.org/

2. **Clone Fabric Samples**
   ```powershell
   cd C:\Users\veeru\Downloads\BCFP
   git clone https://github.com/hyperledger/fabric-samples.git
   cd fabric-samples
   git checkout v2.5.0
   ```

3. **Start Network** (Use Git Bash)
   ```bash
   # Open Git Bash
   cd /c/Users/veeru/Downloads/BCFP/fabric-samples/test-network
   ./network.sh up createChannel -c rationchain -ca
   ```

4. **Deploy Chaincode** (Use Git Bash)
   ```bash
   # Copy chaincode first
   # Then deploy (see DEPLOYMENT_GUIDE_WINDOWS.md for full commands)
   ```

**✅ Verification:**
```powershell
docker ps
# Should show: orderer, peer0.org1, peer0.org2, ca_org1, ca_org2
```

---

## Step 2: Backend API Deployment

### Option A: Using PowerShell Script (Recommended)

```powershell
# Open PowerShell (no admin needed)
cd C:\Users\veeru\Downloads\BCFP\deployment
.\deploy-backend-windows.ps1
```

### Option B: Manual Steps

1. **Navigate to Backend**
   ```powershell
   cd C:\Users\veeru\Downloads\BCFP\backend
   ```

2. **Install Dependencies**
   ```powershell
   npm install
   ```

3. **Copy Connection Profile**
   ```powershell
   Copy-Item -Path "..\fabric-samples\test-network\organizations\peerOrganizations\org1.example.com\connection-org1.json" -Destination "connection-org1.json" -Force
   ```

4. **Start Backend**
   ```powershell
   npm start
   ```

**✅ Verification:**
```powershell
# Test API
Invoke-RestMethod -Uri "http://localhost:3000/api/dashboard" -Method Get
```

---

## Step 3: Frontend Dashboard Deployment

### Option A: Using PowerShell Script (Recommended)

```powershell
# Open PowerShell
cd C:\Users\veeru\Downloads\BCFP\deployment
.\deploy-frontend-windows.ps1
```

### Option B: Manual Steps

1. **Navigate to Frontend**
   ```powershell
   cd C:\Users\veeru\Downloads\BCFP\frontend
   ```

2. **Install Dependencies**
   ```powershell
   npm install
   ```

3. **Start Development Server**
   ```powershell
   npm start
   ```

   **OR Build for Production:**
   ```powershell
   npm run build
   npm install -g serve
   serve -s build -l 3001
   ```

**✅ Verification:**
- Open browser: http://localhost:3001
- Should see RationChain dashboard

---

## Complete System Test

### 1. Check All Services

```powershell
# Check Fabric Network
docker ps

# Check Backend
Invoke-RestMethod -Uri "http://localhost:3000/api/dashboard" -Method Get

# Check Frontend
Start-Process "http://localhost:3001"
```

### 2. Test Complete Flow

1. **Issue Token**
   - Open: http://localhost:3001
   - Go to "Tokens" page
   - Click "Issue New Token"
   - Enter beneficiary ID: `hash_aadhaar_1`
   - Click "Issue Token"

2. **Claim Token**
   - Go to "Dealer" page
   - Enter Token ID: `TOKEN001`
   - Enter location: `Shop 123, Hyderabad`
   - Click "Claim Token"

3. **View as Beneficiary**
   - Go to "Beneficiary" page
   - Enter beneficiary ID: `hash_aadhaar_1`
   - Click "View My Tokens"

---

## Troubleshooting Quick Fixes

### Docker Not Starting
```powershell
# Enable Hyper-V (if not enabled)
Enable-WindowsOptionalFeature -Online -FeatureName Microsoft-Hyper-V -All
# Restart computer
```

### Port Already in Use
```powershell
# Find process using port 3000
netstat -ano | findstr :3000
# Kill process (replace PID)
taskkill /PID <PID> /F
```

### Backend Can't Connect to Fabric
```powershell
# Verify network is running
docker ps

# Check connection profile exists
Test-Path backend\connection-org1.json

# Check wallet directory
Test-Path backend\wallet
```

### Frontend Can't Connect to Backend
- Check backend is running on port 3000
- Check CORS settings in backend/server.js
- Check browser console for errors

---

## Running as Windows Services (Production)

### Backend Service (Using PM2)

```powershell
# Install PM2
npm install -g pm2

# Start backend
cd C:\Users\veeru\Downloads\BCFP\backend
pm2 start server.js --name "rationchain-backend"

# Save configuration
pm2 save

# Setup startup
pm2 startup
```

### Frontend Service (Using IIS)

1. Build frontend: `npm run build`
2. Copy `build` folder to `C:\inetpub\wwwroot\rationchain`
3. Configure IIS (see DEPLOYMENT_GUIDE_WINDOWS.md)

---

## File Locations Summary

```
C:\Users\veeru\Downloads\BCFP\
├── fabric-samples\          # Fabric network (cloned)
├── chaincode\               # Smart contracts
├── backend\                 # API server
│   ├── server.js
│   ├── connection-org1.json  # (copied from fabric-samples)
│   └── wallet\              # (created automatically)
├── frontend\                # React dashboard
│   └── build\               # (created after npm run build)
└── deployment\              # Deployment scripts
```

---

## Next Steps

1. ✅ Complete all 3 deployment steps
2. ✅ Verify all services are running
3. ✅ Test complete flow
4. ✅ Configure firewall if needed
5. ✅ Set up as Windows services for production

For detailed instructions, see: **DEPLOYMENT_GUIDE_WINDOWS.md**

---

**🎉 Your RationChain system is ready!**

