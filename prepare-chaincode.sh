#!/bin/bash
# Prepare chaincode by installing Go dependencies

CHAINCODE_PATH="/mnt/c/Users/veeru/Downloads/BCFP/chaincode/rationtoken/go"

echo "🔧 Preparing Chaincode Dependencies"
echo "===================================="
echo ""

if [ ! -d "$CHAINCODE_PATH" ]; then
    echo "❌ Chaincode path not found: $CHAINCODE_PATH"
    exit 1
fi

echo "📍 Chaincode path: $CHAINCODE_PATH"
echo ""

# Check if Go is installed
if ! command -v go &> /dev/null; then
    echo "❌ Go is not installed or not in PATH"
    echo "   Install Go: https://golang.org/dl/"
    exit 1
fi

echo "✅ Go found: $(go version)"
echo ""

# Navigate to chaincode directory
cd "$CHAINCODE_PATH"

# Check if go.mod exists
if [ ! -f "go.mod" ]; then
    echo "❌ go.mod not found. Initializing Go module..."
    go mod init rationtoken
fi

echo "📦 Installing Go dependencies..."
go mod tidy

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
    echo ""
    echo "📋 Dependencies:"
    cat go.mod
    echo ""
    echo "✅ Chaincode is ready for deployment!"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

