#!/bin/bash

# RationChain Network Setup Script
# This script sets up the Hyperledger Fabric test network

set -e

echo "🚀 Setting up RationChain Hyperledger Fabric Network..."

# Check if fabric-samples exists
if [ ! -d "../fabric-samples" ]; then
    echo "❌ fabric-samples directory not found. Please clone it first:"
    echo "git clone https://github.com/hyperledger/fabric-samples.git"
    exit 1
fi

cd ../fabric-samples/test-network

# Stop any existing network
echo "🛑 Stopping existing network..."
./network.sh down

# Bring up the network
echo "📦 Bringing up network..."
./network.sh up createChannel -c rationchain -ca

# Check if network is running
echo "✅ Checking network status..."
docker ps | grep -E "orderer|peer|ca" || echo "⚠️  Network containers not found"

echo ""
echo "✅ Network setup complete!"
echo ""
echo "Next steps:"
echo "1. Deploy chaincode (see README.md)"
echo "2. Start backend server: cd ../backend && npm install && npm start"
echo "3. Start frontend: cd ../frontend && npm install && npm start"

