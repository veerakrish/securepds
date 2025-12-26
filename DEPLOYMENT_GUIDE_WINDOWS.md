# 🚀 RationChain Deployment Guide for Windows Server

Complete step-by-step deployment instructions for Windows datacenter server.

---

## 📋 Table of Contents

1. [Hyperledger Fabric Deployment](#1-hyperledger-fabric-deployment)
2. [Backend API Deployment](#2-backend-api-deployment)
3. [Frontend Dashboard Deployment](#3-frontend-dashboard-deployment)

---

## 1. Hyperledger Fabric Deployment

### Prerequisites Installation

#### Step 1.1: Install Docker Desktop for Windows

1. **Download Docker Desktop**
   - Visit: https://www.docker.com/products/docker-desktop/
   - Download: `Docker Desktop Installer.exe`
   - Run the installer
   - Restart your computer when prompted

2. **Verify Docker Installation**
   ```powershell
   docker --version
   docker-compose --version
   ```
   Expected output: `Docker version 20.x.x` or higher

3. **Start Docker Desktop**
   - Open Docker Desktop from Start Menu
   - Wait for Docker to start (whale icon in system tray)
   - Ensure it shows "Docker Desktop is running"

#### Step 1.2: Install Git for Windows

1. **Download Git**
   - Visit: https://git-scm.com/download/win
   - Download and install Git for Windows
   - Use default settings during installation

2. **Verify Git Installation**
   ```powershell
   git --version
   ```

#### Step 1.3: Install Go Programming Language

1. **Download Go**
   - Visit: https://go.dev/dl/
   - Download: `go1.21.5.windows-amd64.msi` (or latest version)

2. **Install Go**
   - Run the installer
   - Use default installation path: `C:\Program Files\Go`
   - The installer adds Go to PATH automatically

3. **Verify Go Installation**
   ```powershell
   go version
   ```
   Expected output: `go version go1.21.5 windows/amd64`

4. **Set Go Environment Variables** (if needed)
   ```powershell
   # Open PowerShell as Administrator
   [Environment]::SetEnvironmentVariable("GOPATH", "C:\Users\$env:USERNAME\go", "User")
   [Environment]::SetEnvironmentVariable("GOROOT", "C:\Program Files\Go", "User")
   ```

#### Step 1.4: Install Node.js

1. **Download Node.js**
   - Visit: https://nodejs.org/
   - Download: LTS version (v18.x or v20.x)
   - Run installer with default settings

2. **Verify Node.js Installation**
   ```powershell
   node --version
   npm --version
   ```

### Step 1.5: Install Hyperledger Fabric Binaries

1. **Open PowerShell as Administrator**

2. **Create Fabric Directory**
   ```powershell
   cd C:\
   mkdir fabric
   cd fabric
   ```

3. **Download Fabric Installation Script**
   ```powershell
   # Download the install script
   Invoke-WebRequest -Uri "https://raw.githubusercontent.com/hyperledger/fabric/main/scripts/install-fabric.sh" -OutFile "install-fabric.sh"
   ```

4. **Install Fabric Using Git Bash** (Recommended)
   - Install Git Bash (comes with Git for Windows)
   - Open Git Bash
   ```bash
   cd /c/fabric
   curl -sSL https://raw.githubusercontent.com/hyperledger/fabric/main/scripts/install-fabric.sh | bash -s -- binary
   ```

   **Alternative: Manual Binary Installation**
   ```powershell
   # Download Fabric binaries manually
   $FABRIC_VERSION = "2.5.0"
   $BASE_URL = "https://github.com/hyperledger/fabric/releases/download/v$FABRIC_VERSION"
   
   # Create bin directory
   mkdir C:\fabric\bin -Force
   
   # Download binaries (adjust URLs for your version)
   Invoke-WebRequest -Uri "$BASE_URL/hyperledger-fabric-windows-amd64-$FABRIC_VERSION.tar.gz" -OutFile "fabric.tar.gz"
   
   # Extract (requires 7-Zip or WinRAR)
   # Or use tar if available in Windows 10+
   tar -xzf fabric.tar.gz -C C:\fabric\bin
   ```

5. **Add Fabric Binaries to PATH**
   ```powershell
   # Add to PATH permanently
   [Environment]::SetEnvironmentVariable("Path", $env:Path + ";C:\fabric\bin", "User")
   
   # Reload PATH in current session
   $env:Path += ";C:\fabric\bin"
   ```

6. **Verify Fabric Installation**
   ```powershell
   peer version
   orderer version
   ```

### Step 1.6: Clone Fabric Samples

1. **Navigate to Project Directory**
   ```powershell
   cd C:\Users\veeru\Downloads\BCFP
   ```

2. **Clone Fabric Samples**
   ```powershell
   # Clone fabric-samples repository
   git clone https://github.com/hyperledger/fabric-samples.git
   cd fabric-samples
   git checkout v2.5.0
   ```

3. **Verify Clone**
   ```powershell
   ls
   # Should see: test-network, chaincode, etc.
   ```

### Step 1.7: Setup Fabric Test Network

1. **Navigate to Test Network**
   ```powershell
   cd fabric-samples\test-network
   ```

2. **Make Scripts Executable** (if using Git Bash)
   ```bash
   # In Git Bash
   chmod +x network.sh
   ```

3. **Start the Network**
   ```powershell
   # Using Git Bash (recommended)
   # Open Git Bash and run:
   ./network.sh up createChannel -c rationchain -ca
   
   # OR using PowerShell (if scripts are adapted):
   # You may need to use WSL or Git Bash for network.sh
   ```

   **Note**: The `network.sh` script is a bash script. On Windows, use one of:
   - **Git Bash** (recommended)
   - **WSL (Windows Subsystem for Linux)**
   - **Docker Desktop with Linux containers**

4. **Verify Network is Running**
   ```powershell
   docker ps
   ```
   Should show containers:
   - `orderer.example.com`
   - `peer0.org1.example.com`
   - `peer0.org2.example.com`
   - `ca_org1`
   - `ca_org2`

### Step 1.8: Deploy Chaincode

1. **Copy Chaincode to Fabric Samples**
   ```powershell
   # From project root
   cd C:\Users\veeru\Downloads\BCFP
   
   # Copy chaincode to fabric-samples
   Copy-Item -Path "chaincode\rationtoken" -Destination "fabric-samples\chaincode\rationtoken" -Recurse -Force
   ```

2. **Deploy Chaincode Using Git Bash**
   ```bash
   # Open Git Bash
   cd /c/Users/veeru/Downloads/BCFP/fabric-samples/test-network
   
   # Set environment variables
   export PATH=${PWD}/../bin:$PATH
   export FABRIC_CFG_PATH=${PWD}/../config/
   
   # Set peer environment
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
   
   # Install chaincode
   peer lifecycle chaincode install rationtoken.tar.gz
   
   # Get package ID
   peer lifecycle chaincode queryinstalled
   # Copy the Package ID from output (e.g., rationtoken_1.0:abc123...)
   ```

3. **Approve and Commit Chaincode**
   ```bash
   # Set package ID (replace with actual ID from previous step)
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

4. **Verify Chaincode Deployment**
   ```bash
   peer lifecycle chaincode querycommitted --channelID rationchain --name rationtoken
   ```

### Step 1.9: Copy Connection Profile

1. **Copy Connection Profile for Backend**
   ```powershell
   # From project root
   cd C:\Users\veeru\Downloads\BCFP
   
   # Copy connection profile
   Copy-Item -Path "fabric-samples\test-network\organizations\peerOrganizations\org1.example.com\connection-org1.json" -Destination "backend\connection-org1.json" -Force
   ```

### ✅ Hyperledger Fabric Deployment Complete!

**Verification Checklist:**
- [ ] Docker Desktop is running
- [ ] Network containers are up (`docker ps`)
- [ ] Chaincode is installed and committed
- [ ] Connection profile copied to backend folder
- [ ] Ledger initialized with sample data

---

## 2. Backend API Deployment

### Step 2.1: Navigate to Backend Directory

```powershell
cd C:\Users\veeru\Downloads\BCFP\backend
```

### Step 2.2: Install Dependencies

```powershell
npm install
```

This will install:
- express
- cors
- fabric-network
- fabric-ca-client
- ws (WebSocket)
- axios
- and other dependencies

### Step 2.3: Verify Connection Profile

```powershell
# Check if connection profile exists
Test-Path connection-org1.json
```

If it doesn't exist, copy it:
```powershell
Copy-Item -Path "..\fabric-samples\test-network\organizations\peerOrganizations\org1.example.com\connection-org1.json" -Destination "connection-org1.json" -Force
```

### Step 2.4: Update Server Configuration (if needed)

1. **Open `server.js` in a text editor**

2. **Check Paths** - Ensure paths are correct for Windows:
   ```javascript
   // Line ~30: Connection profile path
   const ccpPath = path.resolve(__dirname, 'connection-org1.json');
   
   // Line ~50: Wallet path (should work on Windows)
   const walletPath = path.join(__dirname, 'wallet');
   
   // Line ~60: Credentials path - UPDATE THIS PATH
   const credPath = path.resolve(__dirname, '../fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com');
   ```

3. **Update Credentials Path** if fabric-samples is in a different location:
   ```javascript
   // Update this line with your actual path
   const credPath = path.resolve(__dirname, 'C:/Users/veeru/Downloads/BCFP/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com');
   ```

### Step 2.5: Create Wallet Directory

```powershell
# Wallet directory will be created automatically, but you can create it manually:
New-Item -ItemType Directory -Path "wallet" -Force
```

### Step 2.6: Start Backend Server

```powershell
# Development mode
npm start

# OR with auto-reload (if nodemon is installed)
npm run dev
```

**Expected Output:**
```
Admin identity added to wallet
Connection profile copied
✅ Backend running on http://localhost:3000
📡 WebSocket server on ws://localhost:8080
```

### Step 2.7: Test Backend API

1. **Open a new PowerShell window**

2. **Test Dashboard Endpoint**
   ```powershell
   # Test API
   Invoke-RestMethod -Uri "http://localhost:3000/api/dashboard" -Method Get
   ```

3. **Test WebSocket** (using browser console or a WebSocket client)

### Step 2.8: Run Backend as Windows Service (Optional)

For production, you can use **PM2** or **NSSM**:

**Option A: Using PM2**
```powershell
# Install PM2 globally
npm install -g pm2

# Start backend with PM2
cd C:\Users\veeru\Downloads\BCFP\backend
pm2 start server.js --name "rationchain-backend"

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
```

**Option B: Using NSSM (Non-Sucking Service Manager)**
```powershell
# Download NSSM from https://nssm.cc/download
# Extract and add to PATH

# Install as service
nssm install RationChainBackend "C:\Program Files\nodejs\node.exe" "C:\Users\veeru\Downloads\BCFP\backend\server.js"
nssm set RationChainBackend AppDirectory "C:\Users\veeru\Downloads\BCFP\backend"
nssm start RationChainBackend
```

### Step 2.9: Configure Firewall (if needed)

```powershell
# Allow Node.js through firewall
New-NetFirewallRule -DisplayName "RationChain Backend" -Direction Inbound -LocalPort 3000,8080 -Protocol TCP -Action Allow
```

### ✅ Backend Deployment Complete!

**Verification Checklist:**
- [ ] Dependencies installed (`node_modules` folder exists)
- [ ] Connection profile exists
- [ ] Backend server starts without errors
- [ ] API responds at `http://localhost:3000/api/dashboard`
- [ ] WebSocket server running on port 8080

---

## 3. Frontend Dashboard Deployment

### Step 3.1: Navigate to Frontend Directory

```powershell
cd C:\Users\veeru\Downloads\BCFP\frontend
```

### Step 3.2: Install Dependencies

```powershell
npm install
```

This will install:
- react
- react-dom
- react-router-dom
- @mui/material
- axios
- chart.js
- and other dependencies

**Note**: This may take 5-10 minutes depending on your internet speed.

### Step 3.3: Update API URL (if backend is on different server)

1. **Open `src/components/Dashboard.jsx`**
2. **Find all API calls** and update if needed:
   ```javascript
   // Current (localhost)
   const response = await axios.get('http://localhost:3000/api/dashboard');
   
   // If backend is on different server, update to:
   const response = await axios.get('http://YOUR_SERVER_IP:3000/api/dashboard');
   ```

3. **Update in all component files:**
   - `Dashboard.jsx`
   - `TokenManager.jsx`
   - `DealerView.jsx`
   - `BeneficiaryView.jsx`
   - `LiveTransactions.jsx`

   **Or create a config file:**
   ```javascript
   // src/config.js
   export const API_BASE_URL = 'http://localhost:3000/api';
   export const WS_URL = 'ws://localhost:8080';
   ```

### Step 3.4: Build Frontend for Production

```powershell
npm run build
```

This creates an optimized production build in the `build` folder.

**Expected Output:**
```
Creating an optimized production build...
Compiled successfully!
```

### Step 3.5: Test Development Server (Optional)

```powershell
# Start development server
npm start
```

This will:
- Open browser at `http://localhost:3001`
- Show React development interface
- Hot-reload on code changes

### Step 3.6: Deploy Frontend Options

#### Option A: Using Node.js Serve (Simple)

```powershell
# Install serve globally
npm install -g serve

# Serve the build folder
serve -s build -l 3001
```

#### Option B: Using IIS (Windows Server)

1. **Install IIS** (if not installed)
   ```powershell
   # Enable IIS
   Enable-WindowsOptionalFeature -Online -FeatureName IIS-WebServerRole
   Enable-WindowsOptionalFeature -Online -FeatureName IIS-WebServer
   Enable-WindowsOptionalFeature -Online -FeatureName IIS-CommonHttpFeatures
   Enable-WindowsOptionalFeature -Online -FeatureName IIS-HttpErrors
   Enable-WindowsOptionalFeature -Online -FeatureName IIS-ApplicationInit
   ```

2. **Copy Build to IIS**
   ```powershell
   # Copy build folder to IIS directory
   Copy-Item -Path "build\*" -Destination "C:\inetpub\wwwroot\rationchain" -Recurse -Force
   ```

3. **Configure IIS**
   - Open IIS Manager
   - Create new Application Pool: `RationChain`
   - Create new Website: `RationChain`
   - Point to: `C:\inetpub\wwwroot\rationchain`
   - Set port: `3001` (or 80)

4. **Configure URL Rewrite** (for React Router)
   - Install URL Rewrite module for IIS
   - Add `web.config` to build folder:
   ```xml
   <?xml version="1.0" encoding="UTF-8"?>
   <configuration>
     <system.webServer>
       <rewrite>
         <rules>
           <rule name="React Routes" stopProcessing="true">
             <match url=".*" />
             <conditions logicalGrouping="MatchAll">
               <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
               <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
             </conditions>
             <action type="Rewrite" url="/" />
           </rule>
         </rules>
       </rewrite>
     </system.webServer>
   </configuration>
   ```

#### Option C: Using Nginx (if installed)

1. **Install Nginx for Windows**
   - Download from: http://nginx.org/en/download.html
   - Extract to `C:\nginx`

2. **Configure Nginx**
   ```nginx
   # Edit C:\nginx\conf\nginx.conf
   server {
       listen 3001;
       server_name localhost;
       
       root C:/Users/veeru/Downloads/BCFP/frontend/build;
       index index.html;
       
       location / {
           try_files $uri $uri/ /index.html;
       }
       
       location /api {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
       }
   }
   ```

3. **Start Nginx**
   ```powershell
   cd C:\nginx
   .\nginx.exe
   ```

### Step 3.7: Create web.config for IIS (if using IIS)

Create `frontend/public/web.config`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<configuration>
  <system.webServer>
    <rewrite>
      <rules>
        <rule name="React Routes" stopProcessing="true">
          <match url=".*" />
          <conditions logicalGrouping="MatchAll">
            <add input="{REQUEST_FILENAME}" matchType="IsFile" negate="true" />
            <add input="{REQUEST_FILENAME}" matchType="IsDirectory" negate="true" />
          </conditions>
          <action type="Rewrite" url="/" />
        </rule>
      </rules>
    </rewrite>
  </system.webServer>
</configuration>
```

Then rebuild:
```powershell
npm run build
```

### Step 3.8: Configure Firewall (if needed)

```powershell
# Allow frontend port through firewall
New-NetFirewallRule -DisplayName "RationChain Frontend" -Direction Inbound -LocalPort 3001 -Protocol TCP -Action Allow
```

### ✅ Frontend Deployment Complete!

**Verification Checklist:**
- [ ] Dependencies installed
- [ ] Frontend builds successfully (`npm run build`)
- [ ] Frontend accessible at `http://localhost:3001`
- [ ] Can connect to backend API
- [ ] Dashboard loads and shows data

---

## 🎯 Complete System Verification

### Test All Components

1. **Check Fabric Network**
   ```powershell
   docker ps
   # Should show 5+ containers running
   ```

2. **Test Backend API**
   ```powershell
   Invoke-RestMethod -Uri "http://localhost:3000/api/dashboard" -Method Get
   ```

3. **Test Frontend**
   - Open browser: `http://localhost:3001`
   - Should see RationChain dashboard
   - Check all pages load correctly

4. **Test Complete Flow**
   - Issue a token (Admin Dashboard → Tokens)
   - Claim a token (Dealer Portal)
   - View tokens (Beneficiary Portal)

---

## 🔧 Troubleshooting

### Common Issues

1. **Docker not starting**
   - Ensure Hyper-V is enabled
   - Check Windows features: Virtual Machine Platform, Windows Hypervisor Platform

2. **Port already in use**
   ```powershell
   # Check what's using port 3000
   netstat -ano | findstr :3000
   # Kill process (replace PID)
   taskkill /PID <PID> /F
   ```

3. **Fabric network not starting**
   - Ensure Docker Desktop is running
   - Check Docker resources (Settings → Resources)
   - Try: `docker system prune -a` (removes unused containers)

4. **Backend can't connect to Fabric**
   - Verify connection profile path
   - Check wallet directory exists
   - Verify network is running: `docker ps`

5. **Frontend can't connect to backend**
   - Check CORS settings in backend
   - Verify backend is running
   - Check firewall rules

---

## 📞 Support

For issues:
1. Check Docker logs: `docker logs <container_name>`
2. Check backend logs in PowerShell window
3. Check browser console for frontend errors
4. Review Hyperledger Fabric documentation

---

**🎉 Deployment Complete! Your RationChain system is now running!**

