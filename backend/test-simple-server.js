// Simple test server to verify basic functionality
const http = require('http');
const express = require('express');

const app = express();
const PORT = 3000;
const HOST = '0.0.0.0';

app.use(express.json());

app.get('/api/health', (req, res) => {
    res.json({ 
        success: true, 
        status: 'Simple test server is running',
        timestamp: new Date().toISOString(),
        pid: process.pid
    });
});

app.get('/', (req, res) => {
    res.json({ message: 'Simple test server' });
});

const server = app.listen(PORT, HOST, () => {
    const address = server.address();
    console.log('✅ Simple test server running');
    console.log(`   Address: ${JSON.stringify(address)}`);
    console.log(`   PID: ${process.pid}`);
    console.log(`   Test: curl http://localhost:${PORT}/api/health`);
    console.log('   Press Ctrl+C to stop');
});

server.on('error', (err) => {
    console.error('❌ Server error:', err);
    process.exit(1);
});

// Keep process alive
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down...');
    server.close(() => {
        process.exit(0);
    });
});

console.log('🚀 Starting simple test server...');

