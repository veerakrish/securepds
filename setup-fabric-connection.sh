#!/bin/bash
# Script to copy Fabric connection profile and credentials to backend

echo "🔧 Setting up Fabric Connection for Backend"
echo "=========================================="
echo ""

# Paths
FABRIC_NETWORK_PATH="$HOME/rationchain/fabric-samples/test-network"
BACKEND_PATH="/mnt/c/Users/veeru/Downloads/BCFP/backend"

# Check if fabric network path exists
if [ ! -d "$FABRIC_NETWORK_PATH" ]; then
    echo "❌ Fabric network path not found: $FABRIC_NETWORK_PATH"
    echo "Please check the path and update this script"
    exit 1
fi

echo "📍 Fabric Network Path: $FABRIC_NETWORK_PATH"
echo "📍 Backend Path: $BACKEND_PATH"
echo ""

# Copy connection profile
echo "1️⃣ Copying connection profile..."
if [ -f "$FABRIC_NETWORK_PATH/organizations/peerOrganizations/org1.example.com/connection-org1.json" ]; then
    cp "$FABRIC_NETWORK_PATH/organizations/peerOrganizations/org1.example.com/connection-org1.json" \
       "$BACKEND_PATH/connection-org1.json"
    echo "   ✅ Connection profile copied"
else
    echo "   ❌ Connection profile not found at expected location"
    exit 1
fi

# Copy Admin credentials
echo "2️⃣ Copying Admin credentials..."
if [ -d "$FABRIC_NETWORK_PATH/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com" ]; then
    cp -r "$FABRIC_NETWORK_PATH/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com" \
       "$BACKEND_PATH/"
    echo "   ✅ Admin credentials copied"
else
    echo "   ❌ Admin credentials not found at expected location"
    exit 1
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Restart the backend server"
echo "2. You should see:"
echo "   ✅ Connection profile already exists"
echo "   ✅ Admin identity added to wallet"
echo ""
echo "3. Test from Windows:"
echo "   curl http://172.18.103.203:3000/api/health"
echo "   curl http://172.18.103.203:3000/api/dashboard"

