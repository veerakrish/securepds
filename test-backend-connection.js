// Simple test script to verify backend connection
const http = require('http');

console.log('🧪 Testing Backend Connection...\n');

// Test 1: Health check endpoint
const healthCheck = http.get('http://172.18.103.203:3000/api/health', (res) => {
    let data = '';
    res.on('data', (chunk) => { data += chunk; });
    res.on('end', () => {
        console.log('✅ Health Check Response:');
        console.log('   Status:', res.statusCode);
        console.log('   Body:', data);
        console.log('');
    });
}).on('error', (err) => {
    console.error('❌ Health Check Failed:');
    console.error('   Error:', err.message);
    console.error('   This means the backend is not accessible at 172.18.103.203:3000');
    console.error('   Possible causes:');
    console.error('   1. Backend is not running');
    console.error('   2. Firewall is blocking the connection');
    console.error('   3. Backend crashed after startup');
    console.error('   4. Wrong IP address');
    console.log('');
});

// Test 2: Dashboard endpoint (will fail if Fabric not connected, but should still respond)
setTimeout(() => {
    const dashboardCheck = http.get('http://172.18.103.203:3000/api/dashboard', (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
            console.log('📊 Dashboard Endpoint Response:');
            console.log('   Status:', res.statusCode);
            if (res.statusCode === 200) {
                console.log('   ✅ Backend is connected to Fabric!');
            } else if (res.statusCode === 500) {
                console.log('   ⚠️  Backend is running but Fabric connection failed');
                console.log('   Response:', data.substring(0, 200));
            }
            console.log('');
        });
    }).on('error', (err) => {
        console.error('❌ Dashboard Check Failed:', err.message);
        console.log('');
    });
}, 1000);

// Test 3: WebSocket test (basic port check)
const net = require('net');
setTimeout(() => {
    const socket = new net.Socket();
    socket.setTimeout(2000);
    
    socket.on('connect', () => {
        console.log('✅ WebSocket Port 8080 is open');
        socket.destroy();
    });
    
    socket.on('timeout', () => {
        console.log('⚠️  WebSocket Port 8080: Connection timeout');
        socket.destroy();
    });
    
    socket.on('error', (err) => {
        console.log('❌ WebSocket Port 8080: Connection refused');
        console.log('   This means the WebSocket server is not listening');
    });
    
    socket.connect(8080, '172.18.103.203');
}, 2000);

setTimeout(() => {
    console.log('\n📋 Summary:');
    console.log('   - If health check passes: Backend is running ✅');
    console.log('   - If health check fails: Backend is not accessible ❌');
    console.log('   - Check backend console for errors');
    process.exit(0);
}, 4000);

