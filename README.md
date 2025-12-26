# 🛒 RationChain - Blockchain-Based Public Distribution System

A complete full-stack prototype for a blockchain-based ration distribution system using Hyperledger Fabric, Node.js, React, and React Native.

## 📋 Table of Contents

- [Overview](#overview)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Architecture](#architecture)
- [Features](#features)
- [Troubleshooting](#troubleshooting)

## 🎯 Overview

RationChain is a decentralized Public Distribution System (PDS) prototype that leverages blockchain technology to ensure transparency, immutability, and accountability in ration distribution. The system consists of:

- **Hyperledger Fabric Network**: Blockchain infrastructure
- **Smart Contracts (Chaincode)**: Business logic in Go
- **Backend API**: Node.js/Express server
- **Admin Dashboard**: React web application
- **Mobile App**: React Native app for beneficiaries and dealers

## 📁 Project Structure

```
rationchain-prototype/
├── blockchain/              # Hyperledger Fabric Network (fabric-samples)
├── chaincode/              # Smart Contracts
│   └── rationtoken/go/     # Go chaincode
├── backend/                # Node.js API Server
│   ├── server.js           # Main server file
│   ├── package.json        # Dependencies
│   └── wallet/            # Fabric wallet (generated)
├── frontend/               # React Admin Dashboard
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── App.js         # Main app component
│   │   └── index.js       # Entry point
│   └── package.json
├── mobile/                 # React Native Mobile App
│   ├── App.js             # Main mobile app
│   └── package.json
├── deployment/             # Docker & Setup Scripts
│   ├── docker-compose.yml
│   ├── setup-network.sh
│   └── deploy-chaincode.sh
└── README.md
```

## 🔧 Prerequisites

### Required Software

1. **Docker & Docker Compose**
   ```bash
   # Ubuntu/Debian
   sudo apt update && sudo apt install -y docker.io docker-compose
   sudo systemctl start docker
   sudo usermod -aG docker $USER
   ```

2. **Node.js (v18+)**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt install -y nodejs
   ```

3. **Go (v1.21+)**
   ```bash
   wget https://go.dev/dl/go1.21.5.linux-amd64.tar.gz
   sudo tar -C /usr/local -xzf go1.21.5.linux-amd64.tar.gz
   echo 'export PATH=$PATH:/usr/local/go/bin' >> ~/.bashrc
   source ~/.bashrc
   ```

4. **Hyperledger Fabric Binaries**
   ```bash
   curl -sSL https://raw.githubusercontent.com/hyperledger/fabric/main/scripts/install-fabric.sh | bash -s -- binary
   ```

5. **Git**
   ```bash
   sudo apt install -y git
   ```

### For Mobile Development (Optional)

- **Expo CLI**: `npm install -g expo-cli`
- **React Native CLI**: `npm install -g react-native-cli`

## 🚀 Installation & Setup

### Step 1: Clone Fabric Samples

```bash
cd /path/to/workspace
git clone https://github.com/hyperledger/fabric-samples.git
cd fabric-samples
git checkout v2.5.0  # Use stable version
```

### Step 2: Setup Fabric Network

```bash
cd fabric-samples/test-network

# Bring up the network
./network.sh up createChannel -c rationchain -ca

# Verify network is running
docker ps
# Should show: orderer, peer0.org1, peer0.org2, ca_org1, ca_org2, cli
```

### Step 3: Deploy Chaincode

```bash
# From the project root
cd deployment
chmod +x deploy-chaincode.sh
./deploy-chaincode.sh
```

**Manual Deployment (Alternative):**

```bash
cd fabric-samples/test-network

# Set environment variables
export PATH=${PWD}/../bin:$PATH
export FABRIC_CFG_PATH=${PWD}/../config/
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

# Package chaincode
peer lifecycle chaincode package rationtoken.tar.gz \
    --path ../../chaincode/rationtoken/go \
    --lang golang \
    --label rationtoken_1.0

# Install chaincode
peer lifecycle chaincode install rationtoken.tar.gz

# Get package ID and approve (see deploy-chaincode.sh for full script)
```

### Step 4: Setup Backend

```bash
cd backend
npm install

# Copy connection profile (adjust path if needed)
cp ../fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json .

# Start backend server
npm start
# Server runs on http://localhost:3000
# WebSocket on ws://localhost:8080
```

### Step 5: Setup Frontend

```bash
cd frontend
npm install
npm start
# Opens http://localhost:3001
```

### Step 6: Setup Mobile App (Optional)

```bash
cd mobile
npm install
expo start
# Scan QR code with Expo Go app on your phone
```

## 🎮 Running the Application

### Start All Services

1. **Start Fabric Network** (Terminal 1)
   ```bash
   cd fabric-samples/test-network
   ./network.sh up createChannel -c rationchain -ca
   ```

2. **Start Backend** (Terminal 2)
   ```bash
   cd backend
   npm start
   ```

3. **Start Frontend** (Terminal 3)
   ```bash
   cd frontend
   npm start
   ```

4. **Access Applications**
   - Admin Dashboard: http://localhost:3001
   - Backend API: http://localhost:3000
   - WebSocket: ws://localhost:8080

## 📡 API Documentation

### Base URL
```
http://localhost:3000/api
```

### Endpoints

#### 1. Get All Tokens (Admin)
```http
GET /api/tokens
```
**Response:**
```json
{
  "success": true,
  "data": [
    {
      "tokenId": "TOKEN001",
      "beneficiaryId": "hash_aadhaar_1",
      "monthYear": "122024",
      "rice": 10,
      "wheat": 5,
      "sugar": 2,
      "status": "ISSUED",
      "claimedBy": "",
      "claimedAt": "",
      "claimLocation": ""
    }
  ]
}
```

#### 2. Get Beneficiary Tokens
```http
GET /api/tokens/:beneficiaryId
```

#### 3. Issue Tokens (Government)
```http
POST /api/tokens/issue
Content-Type: application/json

{
  "tokens": [
    {
      "tokenId": "TOKEN003",
      "beneficiaryId": "hash_aadhaar_3",
      "monthYear": "122024",
      "rice": 10,
      "wheat": 5,
      "sugar": 2,
      "status": "ISSUED"
    }
  ]
}
```

#### 4. Claim Token (Dealer)
```http
POST /api/tokens/claim
Content-Type: application/json

{
  "tokenId": "TOKEN001",
  "dealerId": "DEALER001",
  "location": "Shop Address, City"
}
```

#### 5. Surrender Token
```http
POST /api/tokens/surrender
Content-Type: application/json

{
  "tokenId": "TOKEN001"
}
```

#### 6. Dashboard Stats
```http
GET /api/dashboard
```

#### 7. Verify Aadhaar
```http
POST /api/verify-aadhaar
Content-Type: application/json

{
  "aadhaar": "123456789012"
}
```

## 🏗️ Architecture

```
┌─────────────────┐
│   React Admin   │
│    Dashboard    │
└────────┬────────┘
         │ HTTP/WS
┌────────▼────────┐
│  Node.js API    │
│    Server       │
└────────┬────────┘
         │ Fabric SDK
┌────────▼────────┐
│ Hyperledger     │
│    Fabric       │
│   Network       │
└────────┬────────┘
         │
┌────────▼────────┐
│   Chaincode     │
│  (Smart Contract)│
└─────────────────┘

┌─────────────────┐
│  React Native   │
│   Mobile App    │
└────────┬────────┘
         │ HTTP
┌────────▼────────┐
│  Node.js API    │
└─────────────────┘
```

## ✨ Features

### Government (Admin Dashboard)
- ✅ Issue monthly ration tokens
- ✅ View all tokens and transactions
- ✅ Real-time dashboard with statistics
- ✅ Monitor distribution progress
- ✅ View transaction history

### Dealers
- ✅ Claim tokens for beneficiaries
- ✅ Record claim location
- ✅ View transaction details
- ✅ QR code scanning (mobile app)

### Beneficiaries
- ✅ View their ration tokens
- ✅ Check token status
- ✅ Surrender unclaimed tokens
- ✅ View claim history
- ✅ Mobile app for easy access

### Blockchain Features
- ✅ Immutable transaction records
- ✅ Transparent audit trail
- ✅ Decentralized storage
- ✅ Real-time event notifications
- ✅ Multi-organization support

## 🔍 Troubleshooting

### Issue: Backend can't connect to Fabric network

**Solution:**
1. Ensure Fabric network is running: `docker ps`
2. Check connection profile exists: `backend/connection-org1.json`
3. Verify wallet contains admin identity
4. Check network paths in `server.js`

### Issue: Chaincode deployment fails

**Solution:**
1. Ensure Go is installed: `go version`
2. Check chaincode path is correct
3. Verify network is up: `./network.sh up`
4. Check peer logs: `docker logs peer0.org1.example.com`

### Issue: Frontend can't connect to backend

**Solution:**
1. Verify backend is running on port 3000
2. Check CORS settings in `backend/server.js`
3. Update API URL in frontend components if needed
4. Check browser console for errors

### Issue: Mobile app can't connect

**Solution:**
1. Ensure backend is accessible from mobile device
2. Update `API_BASE_URL` in `mobile/App.js` to your machine's IP
3. Check firewall settings
4. For Expo: Use `expo start --tunnel`

### Common Commands

```bash
# Stop Fabric network
cd fabric-samples/test-network
./network.sh down

# View network logs
docker logs peer0.org1.example.com
docker logs orderer.example.com

# Clean restart
./network.sh down
./network.sh up createChannel -c rationchain -ca

# Check chaincode status
peer lifecycle chaincode querycommitted --channelID rationchain --name rationtoken
```

## 📝 Development Notes

### Adding New Chaincode Functions

1. Add function to `chaincode/rationtoken/go/main.go`
2. Update chaincode version in deployment script
3. Redeploy chaincode
4. Add corresponding API endpoint in `backend/server.js`
5. Update frontend components if needed

### Testing Chaincode Locally

```bash
cd chaincode/rationtoken/go
go mod tidy
go test ./...
```

### Environment Variables

Create `backend/.env`:
```
PORT=3000
WS_PORT=8080
FABRIC_NETWORK_PATH=../fabric-samples/test-network
CHANNEL_NAME=rationchain
CHAINCODE_NAME=rationtoken
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is a prototype for educational purposes.

## 🙏 Acknowledgments

- Hyperledger Fabric community
- React and React Native teams
- All open-source contributors

## 📞 Support

For issues and questions:
- Check the Troubleshooting section
- Review Hyperledger Fabric documentation
- Check React/React Native documentation

---

**Built with ❤️ for transparent and efficient Public Distribution Systems**

