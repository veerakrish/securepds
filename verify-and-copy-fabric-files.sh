#!/bin/bash
# Verify and copy Fabric files

echo "🔍 Verifying and Copying Fabric Files"
echo "====================================="
echo ""

FABRIC_PATH="$HOME/rationchain/fabric-samples/test-network"
BACKEND_PATH="/mnt/c/Users/veeru/Downloads/BCFP/backend"

echo "1️⃣ Checking Fabric network files..."
echo "   Path: $FABRIC_PATH"
echo ""

# Check connection profile
CONN_PROFILE="$FABRIC_PATH/organizations/peerOrganizations/org1.example.com/connection-org1.json"
if [ -f "$CONN_PROFILE" ]; then
    echo "   ✅ Connection profile found"
    echo "   Copying to backend..."
    cp "$CONN_PROFILE" "$BACKEND_PATH/connection-org1.json"
    echo "   ✅ Copied to: $BACKEND_PATH/connection-org1.json"
else
    echo "   ❌ Connection profile NOT found at: $CONN_PROFILE"
fi
echo ""

# Check Admin credentials
ADMIN_PATH="$FABRIC_PATH/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com"
if [ -d "$ADMIN_PATH" ]; then
    echo "2️⃣ Checking Admin credentials..."
    echo "   Path: $ADMIN_PATH"
    echo ""
    
    # Check certificate
    CERT_PATH="$ADMIN_PATH/msp/signcerts/Admin@org1.example.com-cert.pem"
    if [ -f "$CERT_PATH" ]; then
        echo "   ✅ Certificate found: $CERT_PATH"
    else
        echo "   ❌ Certificate NOT found: $CERT_PATH"
        echo "   Available files in signcerts:"
        ls -la "$ADMIN_PATH/msp/signcerts/" 2>/dev/null || echo "   Directory doesn't exist"
    fi
    echo ""
    
    # Check keystore
    KEYSTORE_PATH="$ADMIN_PATH/msp/keystore"
    if [ -d "$KEYSTORE_PATH" ]; then
        echo "   ✅ Keystore directory found"
        echo "   Files in keystore:"
        ls -la "$KEYSTORE_PATH" | head -5
    else
        echo "   ❌ Keystore directory NOT found: $KEYSTORE_PATH"
    fi
    echo ""
    
    # Copy Admin directory
    echo "3️⃣ Copying Admin credentials to backend..."
    if [ -d "$ADMIN_PATH" ]; then
        cp -r "$ADMIN_PATH" "$BACKEND_PATH/"
        echo "   ✅ Copied to: $BACKEND_PATH/Admin@org1.example.com"
        
        # Verify copy
        if [ -f "$BACKEND_PATH/Admin@org1.example.com/msp/signcerts/Admin@org1.example.com-cert.pem" ]; then
            echo "   ✅ Certificate verified in backend directory"
        else
            echo "   ⚠️  Certificate not found in copied directory"
        fi
    else
        echo "   ❌ Cannot copy - Admin directory not found"
    fi
else
    echo "   ❌ Admin credentials directory NOT found at: $ADMIN_PATH"
    echo ""
    echo "   Checking if Fabric network is running..."
    docker ps | grep fabric || echo "   ⚠️  No Fabric containers found"
fi

echo ""
echo "📋 Summary:"
echo "==========="
echo "Backend directory contents:"
ls -la "$BACKEND_PATH" | grep -E "connection-org1|Admin@" || echo "   No Fabric files found"

