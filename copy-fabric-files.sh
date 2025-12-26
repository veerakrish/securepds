#!/bin/bash
# Script to copy Fabric connection profile and credentials from WSL to Windows backend

echo "🔧 Copying Fabric files from WSL to Windows backend..."

# WSL paths
FABRIC_NETWORK_PATH="$HOME/rationchain/fabric-samples/test-network"
BACKEND_PATH="/mnt/c/Users/veeru/Downloads/BCFP/backend"

# Check if fabric network path exists
if [ ! -d "$FABRIC_NETWORK_PATH" ]; then
    echo "❌ Fabric network path not found: $FABRIC_NETWORK_PATH"
    echo "Please update FABRIC_NETWORK_PATH in this script"
    exit 1
fi

# Copy connection profile
echo "📋 Copying connection profile..."
cp "$FABRIC_NETWORK_PATH/organizations/peerOrganizations/org1.example.com/connection-org1.json" \
   "$BACKEND_PATH/connection-org1.json"

if [ $? -eq 0 ]; then
    echo "✅ Connection profile copied successfully"
else
    echo "❌ Failed to copy connection profile"
    exit 1
fi

# Copy Admin credentials directory
echo "🔐 Copying Admin credentials..."
cp -r "$FABRIC_NETWORK_PATH/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com" \
   "$BACKEND_PATH/"

if [ $? -eq 0 ]; then
    echo "✅ Admin credentials copied successfully"
else
    echo "❌ Failed to copy Admin credentials"
    exit 1
fi

echo ""
echo "✅ All files copied successfully!"
echo "📁 Files are now in: $BACKEND_PATH"
echo ""
echo "Next steps:"
echo "1. Restart the backend server: cd $BACKEND_PATH && npm start"
echo "2. Check if connection profile and credentials are found"

