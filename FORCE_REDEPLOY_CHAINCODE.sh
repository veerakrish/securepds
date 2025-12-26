#!/bin/bash
# Force redeploy chaincode - deploy version 1.2 with sequence 3

echo "🔄 Force Redeploying Chaincode (Version 1.2)"
echo "============================================"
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

# Install Go dependencies
echo "1️⃣ Installing Go dependencies..."
cd /mnt/c/Users/veeru/Downloads/BCFP/chaincode/rationtoken/go
go mod tidy
if [ $? -ne 0 ]; then
    echo "   ❌ Failed to install dependencies"
    exit 1
fi
echo "   ✅ Dependencies installed"
echo ""

# Verify chaincode doesn't use GetQueryResult
echo "2️⃣ Verifying chaincode fix..."
if grep -q "GetQueryResult" /mnt/c/Users/veeru/Downloads/BCFP/chaincode/rationtoken/go/main.go; then
    echo "   ❌ ERROR: Chaincode still uses GetQueryResult!"
    echo "   The fix was not applied correctly."
    exit 1
fi
if grep -q "GetStateByRange" /mnt/c/Users/veeru/Downloads/BCFP/chaincode/rationtoken/go/main.go; then
    echo "   ✅ Chaincode uses GetStateByRange (correct for LevelDB)"
else
    echo "   ⚠️  Warning: GetStateByRange not found"
fi
echo ""

# Package chaincode with unique label
echo "3️⃣ Packaging chaincode (version 1.2)..."
cd ~/rationchain/fabric-samples/test-network
TIMESTAMP=$(date +%s)
peer lifecycle chaincode package rationtoken.tar.gz \
    --path /mnt/c/Users/veeru/Downloads/BCFP/chaincode/rationtoken/go \
    --lang golang \
    --label "rationtoken_1.2_${TIMESTAMP}"

if [ $? -ne 0 ]; then
    echo "   ❌ Failed to package chaincode"
    exit 1
fi
echo "   ✅ Chaincode packaged with label: rationtoken_1.2_${TIMESTAMP}"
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

# Approve for Org1 (version 1.2, sequence 3)
echo "5️⃣ Approving chaincode for Org1 (version 1.2, sequence 3)..."
peer lifecycle chaincode approveformyorg \
    -o localhost:7050 \
    --ordererTLSHostnameOverride orderer.example.com \
    --channelID rationchain \
    --name rationtoken \
    --version 1.2 \
    --package-id $PACKAGE_ID \
    --sequence 3 \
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
echo "7️⃣ Approving chaincode for Org2 (version 1.2, sequence 3)..."
peer lifecycle chaincode approveformyorg \
    -o localhost:7050 \
    --ordererTLSHostnameOverride orderer.example.com \
    --channelID rationchain \
    --name rationtoken \
    --version 1.2 \
    --package-id $PACKAGE_ID \
    --sequence 3 \
    --tls \
    --cafile $ORDERER_CA

if [ $? -ne 0 ]; then
    echo "   ❌ Failed to approve for Org2"
    exit 1
fi
echo "   ✅ Approved for Org2"
echo ""

# Commit chaincode
echo "8️⃣ Committing chaincode (version 1.2, sequence 3)..."
peer lifecycle chaincode commit \
    -o localhost:7050 \
    --ordererTLSHostnameOverride orderer.example.com \
    --channelID rationchain \
    --name rationtoken \
    --version 1.2 \
    --sequence 3 \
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
echo "✅ Chaincode version 1.2 deployed successfully!"
echo ""
echo "🔧 Next Steps:"
echo "1. Restart backend: cd /mnt/c/Users/veeru/Downloads/BCFP/backend && node server.js"
echo "2. Test beneficiary page - should work without LevelDB error"
echo "3. Test dealer page - use token IDs from Tokens page"

