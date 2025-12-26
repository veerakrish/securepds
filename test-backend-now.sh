#!/bin/bash
# Quick test to verify backend is accessible NOW

echo "🧪 Testing Backend Connection (Current Status)"
echo "=============================================="
echo ""

WSL_IP=$(ip addr show eth0 | grep "inet\b" | awk '{print $2}' | cut -d/ -f1)
echo "📍 WSL IP: $WSL_IP"
echo ""

# Test 1: Check if process is running
echo "1️⃣ Backend Process Status:"
if pgrep -f "node server.js" > /dev/null; then
    echo "   ✅ Backend process is RUNNING"
    ps aux | grep "node server.js" | grep -v grep | head -1
else
    echo "   ❌ Backend process is NOT running"
fi
echo ""

# Test 2: Check port
echo "2️⃣ Port 3000 Status:"
if sudo ss -tuln | grep -q ":3000"; then
    echo "   ✅ Port 3000 is LISTENING"
    sudo ss -tuln | grep ":3000"
else
    echo "   ❌ Port 3000 is NOT listening"
fi
echo ""

# Test 3: Test localhost
echo "3️⃣ Testing localhost:3000/api/health"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/health 2>/dev/null)
if [ "$HTTP_CODE" = "200" ]; then
    echo "   ✅ Health endpoint responds (HTTP $HTTP_CODE)"
    curl -s http://localhost:3000/api/health | head -c 200
    echo ""
else
    echo "   ❌ Health endpoint failed (HTTP $HTTP_CODE)"
fi
echo ""

# Test 4: Test WSL IP
echo "4️⃣ Testing $WSL_IP:3000/api/health"
HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" http://$WSL_IP:3000/api/health 2>/dev/null)
if [ "$HTTP_CODE" = "200" ]; then
    echo "   ✅ Health endpoint responds on WSL IP (HTTP $HTTP_CODE)"
    curl -s http://$WSL_IP:3000/api/health | head -c 200
    echo ""
    echo ""
    echo "🎉 SUCCESS! Backend is accessible!"
    echo "   Windows should be able to connect to: http://$WSL_IP:3000"
else
    echo "   ❌ Health endpoint failed on WSL IP (HTTP $HTTP_CODE)"
    echo "   → This might be a firewall or binding issue"
fi
echo ""

# Test 5: WebSocket port
echo "5️⃣ WebSocket Port 8080:"
if sudo ss -tuln | grep -q ":8080"; then
    echo "   ✅ Port 8080 is LISTENING"
    sudo ss -tuln | grep ":8080"
else
    echo "   ⚠️  Port 8080 is NOT listening"
fi
echo ""

echo "📋 Next Steps:"
echo "=============="
if [ "$HTTP_CODE" = "200" ]; then
    echo "✅ Backend is running and accessible!"
    echo ""
    echo "1. Test from Windows PowerShell:"
    echo "   curl http://$WSL_IP:3000/api/health"
    echo ""
    echo "2. If that works, refresh your frontend browser"
    echo ""
    echo "3. If Windows can't connect, check firewall:"
    echo "   Run PowerShell as Admin:"
    echo "   New-NetFirewallRule -DisplayName \"WSL Backend\" -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow"
else
    echo "⚠️  Backend is running but not accessible"
    echo "   Check firewall settings or try restarting backend"
fi

