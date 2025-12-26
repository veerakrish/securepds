#!/bin/bash
# Test script to verify backend connection

echo "🧪 Testing Backend Connection..."
echo ""

# Test 1: Check if backend is running
echo "1️⃣ Testing HTTP endpoint..."
HTTP_RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://172.18.103.203:3000/api/dashboard 2>/dev/null)

if [ "$HTTP_RESPONSE" = "200" ]; then
    echo "   ✅ Backend HTTP endpoint is responding (200 OK)"
elif [ "$HTTP_RESPONSE" = "500" ]; then
    echo "   ⚠️  Backend is running but Fabric connection failed (500)"
    echo "   This is expected if connection profile/credentials are missing"
else
    echo "   ❌ Backend not responding (HTTP $HTTP_RESPONSE)"
    echo "   Make sure backend is running: cd backend && npm start"
fi

echo ""

# Test 2: Check WebSocket
echo "2️⃣ Testing WebSocket endpoint..."
WS_TEST=$(timeout 2 bash -c "echo > /dev/tcp/172.18.103.203/8080" 2>/dev/null && echo "open" || echo "closed")

if [ "$WS_TEST" = "open" ]; then
    echo "   ✅ WebSocket port 8080 is open"
else
    echo "   ❌ WebSocket port 8080 is not accessible"
fi

echo ""
echo "📋 Summary:"
echo "   - Backend URL: http://172.18.103.203:3000"
echo "   - WebSocket URL: ws://172.18.103.203:8080"
echo "   - Frontend should connect to these URLs"
echo ""

