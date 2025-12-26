#!/bin/bash
# Check Admin credentials structure

ADMIN_DIR="/mnt/c/Users/veeru/Downloads/BCFP/backend/Admin@org1.example.com"

echo "🔍 Checking Admin Credentials Structure"
echo "======================================="
echo ""

if [ ! -d "$ADMIN_DIR" ]; then
    echo "❌ Admin directory not found: $ADMIN_DIR"
    exit 1
fi

echo "✅ Admin directory found: $ADMIN_DIR"
echo ""

# Check msp directory
MSP_DIR="$ADMIN_DIR/msp"
if [ -d "$MSP_DIR" ]; then
    echo "✅ msp directory found"
    echo "   Contents:"
    ls -la "$MSP_DIR"
    echo ""
else
    echo "❌ msp directory not found"
    exit 1
fi

# Check signcerts
SIGNCERTS_DIR="$MSP_DIR/signcerts"
if [ -d "$SIGNCERTS_DIR" ]; then
    echo "✅ signcerts directory found"
    echo "   Contents:"
    ls -la "$SIGNCERTS_DIR"
    echo ""
    
    CERT_FILE="$SIGNCERTS_DIR/Admin@org1.example.com-cert.pem"
    if [ -f "$CERT_FILE" ]; then
        echo "   ✅ Certificate file found: Admin@org1.example.com-cert.pem"
    else
        echo "   ❌ Certificate file NOT found: Admin@org1.example.com-cert.pem"
        echo "   Available files:"
        ls -la "$SIGNCERTS_DIR" | grep -v "^d" | grep -v "^total"
    fi
else
    echo "❌ signcerts directory not found"
fi
echo ""

# Check keystore
KEYSTORE_DIR="$MSP_DIR/keystore"
if [ -d "$KEYSTORE_DIR" ]; then
    echo "✅ keystore directory found"
    echo "   Contents:"
    ls -la "$KEYSTORE_DIR"
    echo ""
    
    # Check for private key files
    KEY_FILES=$(ls "$KEYSTORE_DIR" | grep -E "_sk$|^priv_")
    if [ -n "$KEY_FILES" ]; then
        echo "   ✅ Private key file(s) found:"
        echo "$KEY_FILES" | while read file; do
            echo "      - $file"
        done
    else
        echo "   ❌ No private key file found (looking for files ending in _sk or starting with priv_)"
    fi
else
    echo "❌ keystore directory not found"
fi
echo ""

echo "📋 Summary:"
echo "==========="
echo "Full path structure:"
echo "  $ADMIN_DIR"
echo "  └── msp"
echo "      ├── signcerts"
if [ -d "$SIGNCERTS_DIR" ]; then
    echo "      │   └── $(ls "$SIGNCERTS_DIR" | head -1)"
fi
echo "      └── keystore"
if [ -d "$KEYSTORE_DIR" ]; then
    echo "          └── $(ls "$KEYSTORE_DIR" | head -1)"
fi

