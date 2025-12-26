# 🚀 Quick Start Guide

Get RationChain up and running in 15 minutes!

## Prerequisites Check

```bash
# Check Docker
docker --version
docker-compose --version

# Check Node.js
node --version  # Should be v18+

# Check Go
go version  # Should be v1.21+

# Check if Fabric binaries are installed
peer version
```

## Step-by-Step Setup

### 1. Clone Fabric Samples (5 min)

```bash
cd /path/to/workspace
git clone https://github.com/hyperledger/fabric-samples.git
cd fabric-samples
git checkout v2.5.0
```

### 2. Start Fabric Network (2 min)

```bash
cd fabric-samples/test-network
./network.sh up createChannel -c rationchain -ca
```

Wait until you see: `Channel 'rationchain' created`

### 3. Deploy Chaincode (3 min)

```bash
# From project root
cd deployment
chmod +x deploy-chaincode.sh
./deploy-chaincode.sh
```

### 4. Start Backend (2 min)

```bash
cd backend
npm install
npm start
```

You should see:
```
✅ Backend running on http://localhost:3000
📡 WebSocket server on ws://localhost:8080
```

### 5. Start Frontend (2 min)

```bash
cd frontend
npm install
npm start
```

Browser should open at http://localhost:3001

## Test the System

1. **Issue a Token:**
   - Go to "Tokens" page
   - Click "Issue New Token"
   - Enter beneficiary ID: `hash_aadhaar_1`
   - Click "Issue Token"

2. **View Dashboard:**
   - Check the Dashboard for statistics
   - See live transactions in the sidebar

3. **Claim Token (Dealer View):**
   - Go to "Dealer" page
   - Enter Token ID: `TOKEN001`
   - Enter location: `Shop 123, Hyderabad`
   - Click "Claim Token"

4. **View as Beneficiary:**
   - Go to "Beneficiary" page
   - Enter beneficiary ID: `hash_aadhaar_1`
   - Click "View My Tokens"

## Troubleshooting

**Network not starting?**
```bash
cd fabric-samples/test-network
./network.sh down
./network.sh up createChannel -c rationchain -ca
```

**Backend connection error?**
- Ensure Fabric network is running: `docker ps`
- Check if connection profile exists: `ls backend/connection-org1.json`

**Frontend not loading?**
- Check backend is running on port 3000
- Check browser console for errors

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Explore the API endpoints
- Customize the chaincode for your needs
- Deploy to production (see deployment scripts)

---

**Happy Coding! 🎉**

