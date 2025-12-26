#!/bin/bash
# Quick test script to verify backend is running and accessible

echo "🔍 Quick Backend Diagnostic Test"
echo "================================"
echo ""

# Get WSL IP
WSL_IP=$(ip addr show eth0 | grep "inet\b" | awk '{print $2}' | cut -d/ -f1)
echo "📍 WSL IP Address: $WSL_IP"
echo ""

# Test 1: Check if backend process is running
echo "1️⃣ Checking if backend process is running..."
if pgrep -f "node server.js" > /dev/null; then
    echo "   ✅ Backend process is running"
    ps aux | grep "node server.js" | grep -v grep
else
    echo "   ❌ Backend process is NOT running"
    echo "   → Start it with: cd backend && npm start"
fi
echo ""

# Test 2: Check if port 3000 is listening
echo "2️⃣ Checking if port 3000 is listening..."
if sudo ss -tuln | grep -q ":3000"; then
    echo "   ✅ Port 3000 is listening"
    sudo ss -tuln | grep ":3000"
    # Check if it's bound to 0.0.0.0
    if sudo ss -tuln | grep ":3000" | grep -q "0.0.0.0"; then
        echo "   ✅ Bound to 0.0.0.0 (accessible from Windows)"
    else
        echo "   ⚠️  Not bound to 0.0.0.0 (may not be accessible from Windows)"
    fi
else
    echo "   ❌ Port 3000 is NOT listening"
    echo "   → Backend may have crashed or not started"
fi
echo ""

# Test 3: Test health endpoint from WSL
echo "3️⃣ Testing health endpoint from WSL..."
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/health | grep -q "200"; then
    echo "   ✅ Health endpoint responds on localhost"
    curl -s http://localhost:3000/api/health | head -c 100
    echo ""
else
    echo "   ❌ Health endpoint not responding on localhost"
fi
echo ""

# Test 4: Test with WSL IP
echo "4️⃣ Testing health endpoint with WSL IP ($WSL_IP)..."
if curl -s -o /dev/null -w "%{http_code}" http://$WSL_IP:3000/api/health | grep -q "200"; then
    echo "   ✅ Health endpoint responds on WSL IP"
    curl -s http://$WSL_IP:3000/api/health | head -c 100
    echo ""
else
    echo "   ❌ Health endpoint not responding on WSL IP"
    echo "   → This is why Windows can't connect!"
fi
echo ""

# Test 5: Check WebSocket port
echo "5️⃣ Checking WebSocket port 8080..."
if sudo ss -tuln | grep -q ":8080"; then
    echo "   ✅ Port 8080 is listening"
    sudo ss -tuln | grep ":8080"
else
    echo "   ⚠️  Port 8080 is NOT listening (WebSocket may not be initialized)"
fi
echo ""

echo "📋 Summary:"
echo "==========="
if pgrep -f "node server.js" > /dev/null && sudo ss -tuln | grep -q ":3000"; then
    echo "✅ Backend appears to be running"
    echo ""
    echo "If Windows still can't connect:"
    echo "1. Check Windows Firewall (see TROUBLESHOOT_CONNECTION.md)"
    echo "2. Verify frontend config.js has correct IP: $WSL_IP"
    echo "3. Try: Test-NetConnection -ComputerName $WSL_IP -Port 3000 (in PowerShell)"
else
    echo "❌ Backend is NOT running properly"
    echo ""
    echo "Next steps:"
    echo "1. Start backend: cd backend && npm start"
    echo "2. Watch for errors in console"
    echo "3. Verify it prints '✅ Backend running on http://0.0.0.0:3000'"
fi

