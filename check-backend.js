// Quick diagnostic script to check if backend is running
const net = require('net');

console.log('🔍 Checking Backend Status...\n');

const BACKEND_IP = '172.18.103.203';
const HTTP_PORT = 3000;
const WS_PORT = 8080;

// Check HTTP port
const httpSocket = new net.Socket();
httpSocket.setTimeout(2000);

httpSocket.on('connect', () => {
    console.log('✅ HTTP Port 3000: OPEN - Backend is running!');
    httpSocket.destroy();
    
    // Test health endpoint
    const http = require('http');
    http.get(`http://${BACKEND_IP}:${HTTP_PORT}/api/health`, (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
            console.log('   Health check response:', data);
        });
    }).on('error', (err) => {
        console.log('   ⚠️  Health endpoint not responding:', err.message);
    });
}).on('timeout', () => {
    console.log('❌ HTTP Port 3000: TIMEOUT - Backend not responding');
    httpSocket.destroy();
}).on('error', (err) => {
    if (err.code === 'ECONNREFUSED') {
        console.log('❌ HTTP Port 3000: CONNECTION REFUSED');
        console.log('   This means:');
        console.log('   1. Backend is not running, OR');
        console.log('   2. Backend crashed after startup, OR');
        console.log('   3. Firewall is blocking the connection');
    } else {
        console.log('❌ HTTP Port 3000: ERROR -', err.message);
    }
    httpSocket.destroy();
});

// Check WebSocket port
setTimeout(() => {
    const wsSocket = new net.Socket();
    wsSocket.setTimeout(2000);
    
    wsSocket.on('connect', () => {
        console.log('✅ WebSocket Port 8080: OPEN');
        wsSocket.destroy();
    }).on('timeout', () => {
        console.log('❌ WebSocket Port 8080: TIMEOUT');
        wsSocket.destroy();
    }).on('error', (err) => {
        if (err.code === 'ECONNREFUSED') {
            console.log('❌ WebSocket Port 8080: CONNECTION REFUSED');
        } else {
            console.log('❌ WebSocket Port 8080: ERROR -', err.message);
        }
        wsSocket.destroy();
    });
    
    wsSocket.connect(WS_PORT, BACKEND_IP);
}, 500);

setTimeout(() => {
    console.log('\n📋 Recommendations:');
    console.log('1. Check backend console for errors');
    console.log('2. Verify backend is running: cd backend && npm start');
    console.log('3. Check if port is in use: netstat -an | findstr :3000');
    console.log('4. Check Windows Firewall settings');
    process.exit(0);
}, 3000);

