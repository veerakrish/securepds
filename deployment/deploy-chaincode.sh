#!/bin/bash

# Chaincode Deployment Script
# This script packages, installs, and deploys the rationtoken chaincode

set -e

echo "📦 Deploying RationToken Chaincode..."

cd ~/rationchain/fabric-samples/test-network

# Set environment variables
export PATH=${PWD}/../bin:$PATH
export FABRIC_CFG_PATH=${PWD}/../config/

# Set peer and orderer addresses
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

export ORDERER_CA=${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

# Package chaincode
echo "📦 Packaging chaincode..."
# Try multiple possible paths for chaincode
CHAINCODE_PATH=""
if [ -d "../../chaincode/rationtoken/go" ]; then
    CHAINCODE_PATH="../../chaincode/rationtoken/go"
elif [ -d "/mnt/c/Users/veeru/Downloads/BCFP/chaincode/rationtoken/go" ]; then
    CHAINCODE_PATH="/mnt/c/Users/veeru/Downloads/BCFP/chaincode/rationtoken/go"
elif [ -d "../chaincode/rationtoken/go" ]; then
    CHAINCODE_PATH="../chaincode/rationtoken/go"
else
    echo "❌ Chaincode not found. Please specify the path manually."
    echo "   Expected: chaincode/rationtoken/go"
    exit 1
fi

echo "   Using chaincode path: $CHAINCODE_PATH"

# Check if chaincode is already deployed
EXISTING_VERSION=$(peer lifecycle chaincode querycommitted --channelID rationchain --name rationtoken --output json 2>/dev/null | jq -r '.version' 2>/dev/null || echo "")

if [ -n "$EXISTING_VERSION" ] && [ "$EXISTING_VERSION" != "null" ]; then
    echo "   ⚠️  Chaincode already deployed with version: $EXISTING_VERSION"
    echo "   📦 Packaging new version 1.1..."
    VERSION="1.1"
    SEQUENCE="2"
    LABEL="rationtoken_1.1"
else
    echo "   📦 Packaging initial version 1.0..."
    VERSION="1.0"
    SEQUENCE="1"
    LABEL="rationtoken_1.0"
fi

peer lifecycle chaincode package rationtoken.tar.gz \
    --path "$CHAINCODE_PATH" \
    --lang golang \
    --label "$LABEL"

# Install on Org1 peer
echo "📥 Installing chaincode on Org1..."
peer lifecycle chaincode install rationtoken.tar.gz

# Get package ID
PACKAGE_ID=$(peer lifecycle chaincode queryinstalled --output json | jq -r '.installed_chaincodes[0].package_id')
echo "Package ID: $PACKAGE_ID"

# Approve for Org1
echo "✅ Approving chaincode for Org1..."
peer lifecycle chaincode approveformyorg \
    -o localhost:7050 \
    --ordererTLSHostnameOverride orderer.example.com \
    --channelID rationchain \
    --name rationtoken \
    --version $VERSION \
    --package-id $PACKAGE_ID \
    --sequence $SEQUENCE \
    --tls \
    --cafile $ORDERER_CA

# Set Org2 peer environment
export CORE_PEER_LOCALMSPID="Org2MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org2.example.com/users/Admin@org2.example.com/msp
export CORE_PEER_ADDRESS=localhost:9051

# Install on Org2 peer
echo "📥 Installing chaincode on Org2..."
peer lifecycle chaincode install rationtoken.tar.gz

# Approve for Org2
echo "✅ Approving chaincode for Org2..."
peer lifecycle chaincode approveformyorg \
    -o localhost:7050 \
    --ordererTLSHostnameOverride orderer.example.com \
    --channelID rationchain \
    --name rationtoken \
    --version $VERSION \
    --package-id $PACKAGE_ID \
    --sequence $SEQUENCE \
    --tls \
    --cafile $ORDERER_CA

# Commit chaincode
echo "🚀 Committing chaincode..."
peer lifecycle chaincode commit \
    -o localhost:7050 \
    --ordererTLSHostnameOverride orderer.example.com \
    --channelID rationchain \
    --name rationtoken \
    --version $VERSION \
    --sequence $SEQUENCE \
    --tls \
    --cafile $ORDERER_CA \
    --peerAddresses localhost:7051 \
    --tlsRootCertFiles ${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt \
    --peerAddresses localhost:9051 \
    --tlsRootCertFiles ${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt

# Initialize ledger
echo "🔧 Initializing ledger..."
peer chaincode invoke \
    -o localhost:7050 \
    --ordererTLSHostnameOverride orderer.example.com \
    --tls \
    --cafile $ORDERER_CA \
    -C rationchain \
    -n rationtoken \
    --peerAddresses localhost:7051 \
    --tlsRootCertFiles ${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt \
    --peerAddresses localhost:9051 \
    --tlsRootCertFiles ${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt \
    -c '{"function":"InitLedger","Args":[]}'

echo ""
echo "✅ Chaincode deployed successfully!"
echo ""
echo "You can now start the backend server:"
echo "cd ../backend && npm install && npm start"

