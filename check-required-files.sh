#!/bin/bash
# Check if required files exist

ADMIN_DIR="/mnt/c/Users/veeru/Downloads/BCFP/backend/Admin@org1.example.com"

echo "🔍 Checking Required Files"
echo "=========================="
echo ""

# Check certificate
CERT_FILE="$ADMIN_DIR/msp/signcerts/Admin@org1.example.com-cert.pem"
echo "1️⃣ Checking certificate..."
if [ -f "$CERT_FILE" ]; then
    echo "   ✅ Certificate found: $CERT_FILE"
    echo "   Size: $(stat -c%s "$CERT_FILE" 2>/dev/null || stat -f%z "$CERT_FILE" 2>/dev/null) bytes"
else
    echo "   ❌ Certificate NOT found: $CERT_FILE"
    echo "   Available files in signcerts:"
    ls -la "$ADMIN_DIR/msp/signcerts/"
fi
echo ""

# Check keystore
KEYSTORE_DIR="$ADMIN_DIR/msp/keystore"
echo "2️⃣ Checking keystore..."
if [ -d "$KEYSTORE_DIR" ]; then
    echo "   ✅ Keystore directory found"
    echo "   Contents:"
    ls -la "$KEYSTORE_DIR"
    echo ""
    
    # Look for private key files
    KEY_FILES=$(ls "$KEYSTORE_DIR" 2>/dev/null | grep -E "_sk$|^priv_")
    if [ -n "$KEY_FILES" ]; then
        echo "   ✅ Private key file(s) found:"
        echo "$KEY_FILES" | while read file; do
            echo "      - $file"
        done
    else
        echo "   ❌ No private key file found"
        echo "   Looking for files ending in '_sk' or starting with 'priv_'"
    fi
else
    echo "   ❌ Keystore directory not found"
fi
echo ""

# Summary
echo "📋 Summary:"
echo "==========="
if [ -f "$CERT_FILE" ] && [ -n "$KEY_FILES" ]; then
    echo "✅ All required files are present!"
    echo ""
    echo "Next step: Restart the backend server"
    echo "You should see: '✅ Admin identity added to wallet'"
else
    echo "❌ Missing required files"
    echo ""
    echo "If files are missing, copy from source:"
    echo "  cp -r ~/rationchain/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com/* \\"
    echo "     /mnt/c/Users/veeru/Downloads/BCFP/backend/Admin@org1.example.com/"
fi

