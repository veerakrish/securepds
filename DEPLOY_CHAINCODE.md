# Deploy Chaincode to Fabric Network

## Quick Deploy

Run these commands in WSL:

```bash
# Navigate to deployment directory
cd /mnt/c/Users/veeru/Downloads/BCFP/deployment

# Make script executable
chmod +x deploy-chaincode.sh

# Run deployment script
./deploy-chaincode.sh
```

## Manual Deploy (if script doesn't work)

```bash
# Navigate to fabric-samples test-network
cd ~/rationchain/fabric-samples/test-network

# Set environment variables
export PATH=${PWD}/../bin:$PATH
export FABRIC_CFG_PATH=${PWD}/../config/

# Set Org1 peer environment
export CORE_PEER_TLS_ENABLED=true
export CORE_PEER_LOCALMSPID="Org1MSP"
export CORE_PEER_TLS_ROOTCERT_FILE=${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt
export CORE_PEER_MSPCONFIGPATH=${PWD}/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/msp
export CORE_PEER_ADDRESS=localhost:7051

export ORDERER_CA=${PWD}/organizations/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

# Package chaincode (adjust path to your chaincode location)
peer lifecycle chaincode package rationtoken.tar.gz \
    --path /mnt/c/Users/veeru/Downloads/BCFP/chaincode/rationtoken/go \
    --lang golang \
    --label rationtoken_1.0

# Install on Org1
peer lifecycle chaincode install rationtoken.tar.gz

# Get package ID
PACKAGE_ID=$(peer lifecycle chaincode queryinstalled --output json | jq -r '.installed_chaincodes[0].package_id')
echo "Package ID: $PACKAGE_ID"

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
    --cafile $ORDERER_CA

# Set Org2 peer environment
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
    --cafile $ORDERER_CA

# Commit chaincode
peer lifecycle chaincode commit \
    -o localhost:7050 \
    --ordererTLSHostnameOverride orderer.example.com \
    --channelID rationchain \
    --name rationtoken \
    --version 1.0 \
    --sequence 1 \
    --tls \
    --cafile $ORDERER_CA \
    --peerAddresses localhost:7051 \
    --tlsRootCertFiles ${PWD}/organizations/peerOrganizations/org1.example.com/peers/peer0.org1.example.com/tls/ca.crt \
    --peerAddresses localhost:9051 \
    --tlsRootCertFiles ${PWD}/organizations/peerOrganizations/org2.example.com/peers/peer0.org2.example.com/tls/ca.crt

# Initialize ledger (if InitLedger function exists)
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
```

## Verify Deployment

After deployment, verify chaincode is committed:

```bash
peer lifecycle chaincode querycommitted --channelID rationchain --name rationtoken
```

## After Deployment

Once chaincode is deployed, restart your backend:

```bash
cd /mnt/c/Users/veeru/Downloads/BCFP/backend
node server.js
```

The dashboard endpoint should now work without chaincode errors.

