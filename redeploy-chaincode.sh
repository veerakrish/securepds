#!/bin/bash
# Quick script to redeploy chaincode with the LevelDB fix

echo "🔄 Redeploying Chaincode with LevelDB Fix"
echo "=========================================="
echo ""

cd ~/rationchain/fabric-samples/test-network

# Set environment variables
export PATH=${PWD}/../bin:$PATH
export FABRIC_CFG_PATH=${PWD}/../config/
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

export ORDERER_CA=${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

# Check if chaincode is already deployed
echo "1️⃣ Checking existing chaincode..."
EXISTING=$(peer lifecycle chaincode querycommitted --channelID rationchain --name rationtoken --output json 2>/dev/null | jq -r '.version' 2>/dev/null || echo "")

if [ -n "$EXISTING" ] && [ "$EXISTING" != "null" ]; then
    echo "   ✅ Found existing version: $EXISTING"
    # Get current sequence number
    CURRENT_SEQ=$(peer lifecycle chaincode querycommitted --channelID rationchain --name rationtoken --output json 2>/dev/null | jq -r '.sequence' 2>/dev/null || echo "1")
    # Increment version and sequence
    if [ "$EXISTING" = "1.0" ]; then
        VERSION="1.1"
        SEQUENCE="2"
    elif [ "$EXISTING" = "1.1" ]; then
        VERSION="1.2"
        SEQUENCE="3"
    else
        # Extract version number and increment
        VERSION_NUM=$(echo "$EXISTING" | cut -d. -f2)
        NEW_NUM=$((VERSION_NUM + 1))
        VERSION="1.${NEW_NUM}"
        SEQUENCE=$((CURRENT_SEQ + 1))
    fi
    echo "   📦 Will deploy version: $VERSION, sequence: $SEQUENCE"
else
    echo "   ℹ️  No existing chaincode found"
    VERSION="1.0"
    SEQUENCE="1"
    echo "   📦 Will deploy version: $VERSION, sequence: $SEQUENCE"
fi
echo ""

# Install Go dependencies first
echo "2️⃣ Installing Go dependencies..."
cd /mnt/c/Users/veeru/Downloads/BCFP/chaincode/rationtoken/go
go mod tidy
if [ $? -ne 0 ]; then
    echo "   ❌ Failed to install dependencies"
    exit 1
fi
echo "   ✅ Dependencies installed"
echo ""

# Package chaincode
echo "3️⃣ Packaging chaincode..."
cd ~/rationchain/fabric-samples/test-network
# Use unique label with timestamp to ensure new package ID
TIMESTAMP=$(date +%s)
peer lifecycle chaincode package rationtoken.tar.gz \
    --path /mnt/c/Users/veeru/Downloads/BCFP/chaincode/rationtoken/go \
    --lang golang \
    --label "rationtoken_${VERSION}_${TIMESTAMP}"

if [ $? -ne 0 ]; then
    echo "   ❌ Failed to package chaincode"
    exit 1
fi
echo "   ✅ Chaincode packaged"
echo ""

# Install on Org1
echo "4️⃣ Installing chaincode on Org1..."
peer lifecycle chaincode install rationtoken.tar.gz
if [ $? -ne 0 ]; then
    echo "   ❌ Failed to install on Org1"
    exit 1
fi
echo "   ✅ Installed on Org1"
echo ""

# Get package ID
PACKAGE_ID=$(peer lifecycle chaincode queryinstalled --output json | jq -r '.installed_chaincodes[0].package_id')
echo "   📦 Package ID: $PACKAGE_ID"
echo ""

# Approve for Org1
echo "5️⃣ Approving chaincode for Org1..."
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

if [ $? -ne 0 ]; then
    echo "   ❌ Failed to approve for Org1"
    exit 1
fi
echo "   ✅ Approved for Org1"
echo ""

# Set Org2 peer environment
export CORE_PEER_LOCALMSPID="Org2MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org2.example.com/users/Admin@org2.example.com/msp
export CORE_PEER_ADDRESS=localhost:9051

# Install on Org2
echo "6️⃣ Installing chaincode on Org2..."
peer lifecycle chaincode install rationtoken.tar.gz
if [ $? -ne 0 ]; then
    echo "   ❌ Failed to install on Org2"
    exit 1
fi
echo "   ✅ Installed on Org2"
echo ""

# Approve for Org2
echo "7️⃣ Approving chaincode for Org2..."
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

if [ $? -ne 0 ]; then
    echo "   ❌ Failed to approve for Org2"
    exit 1
fi
echo "   ✅ Approved for Org2"
echo ""

# Commit chaincode
echo "8️⃣ Committing chaincode..."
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

if [ $? -ne 0 ]; then
    echo "   ❌ Failed to commit chaincode"
    exit 1
fi
echo "   ✅ Chaincode committed"
echo ""

# Verify deployment
echo "9️⃣ Verifying deployment..."
peer lifecycle chaincode querycommitted --channelID rationchain --name rationtoken

echo ""
echo "✅ Chaincode redeployed successfully!"
echo ""
echo "Next steps:"
echo "1. Restart backend (if needed): cd /mnt/c/Users/veeru/Downloads/BCFP/backend && node server.js"
echo "2. Test beneficiary page in frontend"
echo "3. The LevelDB error should be gone!"

