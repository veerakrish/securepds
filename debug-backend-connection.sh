#!/bin/bash
# Debug script to find why backend isn't accessible

echo "🔍 Backend Connection Debug"
echo "==========================="
echo ""

# Test 1: Check if localhost works
echo "1️⃣ Testing localhost:3000..."
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/health 2>/dev/null | grep -q "200"; then
    echo "   ✅ localhost:3000 WORKS!"
    curl -s http://localhost:3000/api/health | head -c 100
    echo ""
else
    echo "   ❌ localhost:3000 FAILED"
    echo "   → Server might not actually be running"
fi
echo ""

# Test 2: Check if 127.0.0.1 works
echo "2️⃣ Testing 127.0.0.1:3000..."
if curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000/api/health 2>/dev/null | grep -q "200"; then
    echo "   ✅ 127.0.0.1:3000 WORKS!"
else
    echo "   ❌ 127.0.0.1:3000 FAILED"
fi
echo ""

# Test 3: Check what's actually listening
echo "3️⃣ What's listening on port 3000?"
sudo ss -tulnp | grep :3000 || echo "   ⚠️  Nothing found listening on port 3000"
echo ""

# Test 4: Check all network interfaces
echo "4️⃣ Network interfaces:"
ip addr show | grep -E "^[0-9]+:|inet " | head -20
echo ""

# Test 5: Get WSL IP
WSL_IP=$(ip addr show eth0 | grep "inet\b" | awk '{print $2}' | cut -d/ -f1)
echo "5️⃣ WSL IP from eth0: $WSL_IP"
echo ""

# Test 6: Try connecting to WSL IP
echo "6️⃣ Testing WSL IP ($WSL_IP):3000..."
if curl -s -o /dev/null -w "%{http_code}" http://$WSL_IP:3000/api/health 2>/dev/null | grep -q "200"; then
    echo "   ✅ WSL IP WORKS!"
else
    echo "   ❌ WSL IP FAILED"
    echo "   → This is the problem - server not accessible via WSL IP"
fi
echo ""

# Test 7: Check if backend process is running
echo "7️⃣ Backend process status:"
if pgrep -f "node server.js" > /dev/null; then
    echo "   ✅ Process is running"
    ps aux | grep "node server.js" | grep -v grep
else
    echo "   ❌ Process is NOT running"
fi
echo ""

# Test 8: Check if we can bind to the port
echo "8️⃣ Testing if we can bind to port 3000:"
timeout 1 bash -c "echo > /dev/tcp/localhost/3000" 2>/dev/null && echo "   ✅ Port 3000 is accessible" || echo "   ❌ Port 3000 is NOT accessible"
echo ""

echo "📋 Diagnosis:"
echo "============="
if curl -s http://localhost:3000/api/health > /dev/null 2>&1; then
    echo "✅ Server IS running and responding on localhost"
    echo ""
    echo "❌ But NOT accessible via WSL IP ($WSL_IP)"
    echo ""
    echo "Possible causes:"
    echo "1. Server is only binding to localhost (127.0.0.1), not 0.0.0.0"
    echo "2. WSL network routing issue"
    echo "3. Firewall in WSL blocking connections"
    echo ""
    echo "Solution: Check server.js - HOST should be '0.0.0.0'"
    echo "   Current: Check the server startup logs"
else
    echo "❌ Server is NOT responding even on localhost"
    echo ""
    echo "This means:"
    echo "1. Server crashed after startup, OR"
    echo "2. Server is not actually listening, OR"
    echo "3. Server is listening on wrong interface"
    echo ""
    echo "Check backend console for errors"
fi

