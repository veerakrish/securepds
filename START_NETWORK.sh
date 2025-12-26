#!/bin/bash
# Quick script to start Hyperledger Fabric network for RationChain

echo "🚀 Starting RationChain Fabric Network..."
echo ""

# Navigate to test-network directory
cd fabric-samples/test-network

# Check if network is already running
if docker ps | grep -q "orderer.example.com"; then
    echo "⚠️  Network is already running!"
    echo "   To restart, run: ./network.sh down"
    exit 0
fi

# Start the network
echo "📦 Bringing up Fabric network..."
./network.sh up createChannel -c rationchain -ca

# Verify network is running
echo ""
echo "🔍 Verifying network..."
sleep 5

if docker ps | grep -q "orderer.example.com"; then
    echo "✅ Network started successfully!"
    echo ""
    echo "Running containers:"
    docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
    echo ""
    echo "Next steps:"
    echo "1. Deploy chaincode (if not already deployed)"
    echo "2. Start backend server"
    echo "3. Start frontend dashboard"
else
    echo "❌ Network failed to start. Check logs above."
    exit 1
fi

