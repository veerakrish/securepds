const express = require('express');
const cors = require('cors');
const { Gateway, Wallets } = require('fabric-network');
const fs = require('fs');
const path = require('path');
const WebSocket = require('ws');

const app = express();
const PORT = 3000;
const HOST = '0.0.0.0'; // Bind to all interfaces to allow Windows connections

app.use(cors());
app.use(express.json());

// Initialize WebSocket server (will be created after HTTP server starts)
let wss = null;

// Fabric connection setup
const connectToNetwork = async (user = 'admin') => {
    const ccpPath = path.resolve(__dirname, 'connection-org1.json');
    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));
    
    const walletPath = path.join(__dirname, 'wallet');
    const wallet = await Wallets.newFileSystemWallet(walletPath);
    
    const identity = await wallet.get(user);
    if (!identity) {
        throw new Error(`Identity ${user} not found in wallet`);
    }
    
    const gateway = new Gateway();
    await gateway.connect(ccp, {
        wallet,
        identity: user,
        discovery: { enabled: true, asLocalhost: true } // Use true when connecting from WSL to Docker containers
    });
    
    const network = await gateway.getNetwork('rationchain');
    const contract = network.getContract('rationtoken');
    
    return { gateway, contract };
};

// WebSocket for real-time updates (will be initialized after server starts)
const setupWebSocket = () => {
    if (wss) {
        console.log('⚠️  WebSocket server already initialized');
        return;
    }
    
    try {
        console.log('🔌 Initializing WebSocket server...');
        wss = new WebSocket.Server({ host: '0.0.0.0', port: 8080 });
        
        wss.on('connection', (ws) => {
            console.log('✅ New WebSocket connection');
            ws.send(JSON.stringify({ type: 'connected', message: 'Connected to RationChain Live' }));
            
            ws.on('error', (error) => {
                console.error('❌ WebSocket client error:', error.message);
            });
        });
        
        wss.on('error', (error) => {
            console.error('❌ WebSocket server error:', error.message);
            console.error('   Stack:', error.stack);
            // Don't crash - continue without WebSocket
        });
        
        wss.on('listening', () => {
            console.log('✅ WebSocket server listening on ws://0.0.0.0:8080');
        });
        
        // Handle close
        wss.on('close', () => {
            console.log('⚠️  WebSocket server closed');
            wss = null;
        });
        
        // Store reference to prevent garbage collection
        global.wss = wss;
        
    } catch (error) {
        console.error('❌ Failed to start WebSocket server:', error.message);
        console.error('   Stack:', error.stack);
        console.log('⚠️  Continuing without WebSocket support');
        wss = null; // Reset so we can try again later
    }
};

// Initialize wallet with admin identity
const initWallet = async () => {
    try {
        const walletPath = path.join(__dirname, 'wallet');
        const wallet = await Wallets.newFileSystemWallet(walletPath);
        
        // Check if admin identity already exists
        const adminExists = await wallet.get('admin');
        if (adminExists) {
            console.log('Admin identity already exists in wallet');
            return;
        }
        
        // Try multiple paths for credentials (prioritize WSL paths since backend runs in WSL)
        const homeDir = process.env.HOME || process.env.USERPROFILE || '/home/veeru';
        const possiblePaths = [
            // WSL paths first (most likely)
            '/home/veeru/rationchain/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com',
            path.join(homeDir, 'rationchain/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com'),
            // Windows mount paths
            path.join(__dirname, 'Admin@org1.example.com'),
            path.resolve(__dirname, '../fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com'),
            // Alternative WSL paths
            '~/rationchain/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com'.replace('~', homeDir)
        ];
        
        let credPath = null;
        for (const testPath of possiblePaths) {
            if (fs.existsSync(testPath)) {
                credPath = testPath;
                break;
            }
        }
        
        if (!credPath) {
            throw new Error('Admin credentials not found. Checked paths: ' + possiblePaths.join(', '));
        }
        
        // Try multiple certificate file names
        const signcertsPath = path.join(credPath, 'msp', 'signcerts');
        const possibleCertNames = [
            'Admin@org1.example.com-cert.pem',
            'cert.pem'
        ];
        
        let certPath = null;
        for (const certName of possibleCertNames) {
            const testPath = path.join(signcertsPath, certName);
            if (fs.existsSync(testPath)) {
                certPath = testPath;
                break;
            }
        }
        
        if (!certPath) {
            // List available files for debugging
            const availableFiles = fs.existsSync(signcertsPath) 
                ? fs.readdirSync(signcertsPath).join(', ')
                : 'directory not found';
            throw new Error(`Certificate not found. Looked for: ${possibleCertNames.join(', ')}. Available files: ${availableFiles}`);
        }
        
        const keystorePath = path.join(credPath, 'msp', 'keystore');
        
        if (!fs.existsSync(keystorePath)) {
            throw new Error(`Keystore not found at: ${keystorePath}`);
        }
        
        // Find the private key file (name may vary)
        const keystoreFiles = fs.readdirSync(keystorePath);
        const keyFile = keystoreFiles.find(file => file.endsWith('_sk') || file.startsWith('priv_'));
        
        if (!keyFile) {
            throw new Error('Private key file not found in keystore');
        }
        
        const cert = fs.readFileSync(certPath).toString();
        const key = fs.readFileSync(path.join(keystorePath, keyFile)).toString();
        
        const identityLabel = 'admin';
        
        // Create identity using the correct API for fabric-network v2.2.18
        // Try X509WalletMixin first (older API)
        let identity;
        try {
            const { X509WalletMixin } = Wallets;
            if (X509WalletMixin && typeof X509WalletMixin.createIdentity === 'function') {
                identity = X509WalletMixin.createIdentity('Org1MSP', cert, key);
            } else {
                // Use direct identity object (newer API)
                identity = {
                    credentials: {
                        certificate: cert,
                        privateKey: key
                    },
                    mspId: 'Org1MSP',
                    type: 'X.509'
                };
            }
        } catch (createError) {
            // Fallback to direct identity object
            identity = {
                credentials: {
                    certificate: cert,
                    privateKey: key
                },
                mspId: 'Org1MSP',
                type: 'X.509'
            };
        }
        
        await wallet.put(identityLabel, identity);
        console.log('✅ Admin identity added to wallet');
    } catch (error) {
        console.error('Error initializing wallet:', error.message);
        console.log('Note: Make sure Fabric network is running and connection profile path is correct');
        // Don't throw - allow server to start even if wallet init fails
        // Wallet will be created on first API call
    }
};

// API Routes

// Health check endpoint (doesn't require Fabric connection)
app.get('/api/health', (req, res) => {
    res.json({ 
        success: true, 
        status: 'Backend is running',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        pid: process.pid
    });
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({ 
        message: 'RationChain Backend API',
        version: '1.0.0',
        endpoints: {
            health: '/api/health',
            dashboard: '/api/dashboard',
            tokens: '/api/tokens'
        }
    });
});

// 1. Get all tokens (Admin)
app.get('/api/tokens', async (req, res) => {
    try {
        const { contract, gateway } = await connectToNetwork();
        const result = await contract.evaluateTransaction('GetAllTokens');
        await gateway.disconnect();
        
        res.json({
            success: true,
            data: JSON.parse(result.toString())
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 2. Get beneficiary tokens
app.get('/api/tokens/:beneficiaryId', async (req, res) => {
    try {
        const { contract, gateway } = await connectToNetwork();
        const result = await contract.evaluateTransaction('GetMyTokens', req.params.beneficiaryId);
        await gateway.disconnect();
        
        const tokens = JSON.parse(result.toString());
        // Ensure we return an array
        const tokenArray = Array.isArray(tokens) ? tokens : (tokens ? [tokens] : []);
        
        res.json({
            success: true,
            data: tokenArray
        });
    } catch (error) {
        console.error('Error fetching beneficiary tokens:', error.message);
        // If chaincode function doesn't exist or returns error, return empty array
        if (error.message.includes('not running chaincode') || error.message.includes('function not found')) {
            res.json({
                success: true,
                data: []
            });
        } else {
            res.status(500).json({ 
                success: false, 
                error: error.message || 'Error fetching tokens' 
            });
        }
    }
});

// 3. Issue new tokens (Government)
app.post('/api/tokens/issue', async (req, res) => {
    try {
        const { tokens } = req.body;
        const { contract, gateway } = await connectToNetwork();
        
        const tokensJSON = JSON.stringify(tokens);
        const result = await contract.submitTransaction('IssueTokens', tokensJSON);
        
        // Broadcast WebSocket update
        wss.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({
                    type: 'tokens_issued',
                    count: tokens.length,
                    timestamp: new Date().toISOString()
                }));
            }
        });
        
        await gateway.disconnect();
        res.json({ success: true, message: result.toString() });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 4. Claim token (Dealer)
app.post('/api/tokens/claim', async (req, res) => {
    try {
        const { tokenId, dealerId, location } = req.body;
        const { contract, gateway } = await connectToNetwork();
        
        const result = await contract.submitTransaction('ClaimToken', tokenId, dealerId, location);
        
        // Broadcast real-time update
        wss.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({
                    type: 'token_claimed',
                    tokenId,
                    dealerId,
                    location,
                    timestamp: new Date().toISOString()
                }));
            }
        });
        
        await gateway.disconnect();
        res.json({ success: true, transactionId: result.toString() });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 5. Surrender token
app.post('/api/tokens/surrender', async (req, res) => {
    try {
        const { tokenId } = req.body;
        const { contract, gateway } = await connectToNetwork();
        
        const result = await contract.submitTransaction('SurrenderToken', tokenId);
        await gateway.disconnect();
        
        res.json({ success: true, message: result.toString() });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 6. Dashboard stats
app.get('/api/dashboard', async (req, res) => {
    try {
        const { contract, gateway } = await connectToNetwork();
        const result = await contract.evaluateTransaction('GetAllTokens');
        const tokens = JSON.parse(result.toString());
        
        const stats = {
            total: tokens.length,
            issued: tokens.filter(t => t.Status === 'ISSUED').length,
            claimed: tokens.filter(t => t.Status === 'CLAIMED').length,
            surrendered: tokens.filter(t => t.Status === 'SURRENDERED').length,
            recentTransactions: tokens.slice(-10).reverse()
        };
        
        await gateway.disconnect();
        res.json({ success: true, data: stats });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 7. Mock Aadhaar verification
app.post('/api/verify-aadhaar', (req, res) => {
    const { aadhaar } = req.body;
    // In production, integrate with UIDAI API
    const isValid = aadhaar && aadhaar.length === 12;
    
    if (isValid) {
        const hash = Buffer.from(aadhaar).toString('base64');
        res.json({ success: true, hashedId: hash });
    } else {
        res.status(400).json({ success: false, error: 'Invalid Aadhaar' });
    }
});

// Serve frontend in production
app.use(express.static(path.join(__dirname, '../frontend/build')));

// Initialize and start server
const startServer = async () => {
    try {
        await initWallet();
        
        // Copy connection profile (if exists) - try multiple paths (prioritize WSL paths)
        const homeDir = process.env.HOME || process.env.USERPROFILE || '/home/veeru';
        const possibleCcpPaths = [
            // WSL paths first (most likely)
            '/home/veeru/rationchain/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json',
            path.join(homeDir, 'rationchain/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json'),
            // Windows mount paths
            path.join(__dirname, 'connection-org1.json'), // Already exists
            path.resolve(__dirname, '../fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json'),
            // Alternative WSL paths
            '~/rationchain/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/connection-org1.json'.replace('~', homeDir)
        ];
        
        const ccpDest = path.join(__dirname, 'connection-org1.json');
        let ccpCopied = false;
        
        // Check if it already exists
        if (fs.existsSync(ccpDest)) {
            console.log('✅ Connection profile already exists');
            ccpCopied = true;
        } else {
            // Try to copy from source
            for (const ccpSource of possibleCcpPaths) {
                if (fs.existsSync(ccpSource)) {
                    fs.copyFileSync(ccpSource, ccpDest);
                    console.log(`✅ Connection profile copied from: ${ccpSource}`);
                    ccpCopied = true;
                    break;
                }
            }
        }
        
        if (!ccpCopied) {
            console.warn('⚠️  Connection profile not found. Please ensure Fabric network is running and connection profile exists.');
            console.warn('   Checked paths:', possibleCcpPaths.join(', '));
        }
        
        const server = app.listen(PORT, HOST, () => {
            try {
                const address = server.address();
                console.log(`✅ Backend running on http://${HOST}:${PORT}`);
                console.log(`   Server address: ${JSON.stringify(address)}`);
                console.log(`🌐 Accessible from Windows at http://172.18.103.203:${PORT}`);
                console.log(`💚 Health check: http://172.18.103.203:${PORT}/api/health`);
                
                // Start WebSocket server after HTTP server is ready
                setTimeout(() => {
                    try {
                        setupWebSocket();
                    } catch (wsError) {
                        console.error('❌ Error setting up WebSocket:', wsError);
                    }
                }, 100);
                
                // Keep process alive
                console.log('✅ Server started successfully. Press Ctrl+C to stop.');
                console.log('🔄 Server is running and waiting for connections...');
                console.log(`📊 Process PID: ${process.pid}`);
                console.log(`📊 Server listening: ${server.listening}`);
            } catch (err) {
                console.error('❌ Error in server startup callback:', err);
            }
        });
        
        // Keep server reference to prevent garbage collection
        global.server = server;
        
        // Verify server is actually listening
        if (!server.listening) {
            console.log('⚠️  Waiting for server to start listening...');
        }
        
        // Set up error handler before returning
        server.on('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                console.error(`❌ Port ${PORT} is already in use`);
                console.error('   Another process is using this port. Stop it first.');
            } else {
                console.error('❌ HTTP server error:', err);
            }
            process.exit(1);
        });
        
        // Return the server - it keeps the event loop alive
        // The HTTP server itself keeps the process alive
        return server;
        
    } catch (error) {
        console.error('❌ Error starting server:', error);
        console.log('Note: Make sure Fabric network is running and connection profile is available');
        // Still try to start the server even if initialization fails
        const server = app.listen(PORT, HOST, () => {
            console.log(`⚠️  Backend started with limited functionality on http://${HOST}:${PORT}`);
            console.log(`💚 Health check available at: http://172.18.103.203:${PORT}/api/health`);
            setupWebSocket();
        });
        
        server.on('error', (err) => {
            if (err.code === 'EADDRINUSE') {
                console.error(`❌ Port ${PORT} is already in use`);
                console.error('   Another process is using this port. Stop it first.');
            } else {
                console.error('❌ HTTP server error:', err);
            }
            process.exit(1);
        });
    }
};

// Handle uncaught errors
process.on('uncaughtException', (error) => {
    console.error('❌ Uncaught Exception:', error);
    console.error('Stack:', error.stack);
    // Don't exit - let the server try to continue
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
    console.error('Stack:', reason?.stack || 'No stack trace');
    // Don't exit - let the server try to continue
});

// Signal handlers will be set up after server starts

// Start the server
console.log('🚀 Starting backend server...');
startServer()
    .then((server) => {
        console.log('✅ Server startup completed');
        console.log(`   Server listening: ${server.listening}`);
        console.log(`   Server address: ${JSON.stringify(server.address())}`);
        console.log('🔄 Process should stay alive - HTTP server keeps event loop active');
        // Store server reference
        global.server = server;
        // Server object keeps the event loop alive - don't need to do anything else
    })
    .catch((error) => {
        console.error('❌ Failed to start server:', error);
        console.error('Stack:', error.stack);
        // Still try to start basic server
        console.log('🔄 Attempting fallback server startup...');
        const server = app.listen(PORT, HOST, () => {
            console.log(`⚠️  Backend started in fallback mode on http://${HOST}:${PORT}`);
            setupWebSocket();
            console.log('✅ Fallback server is running. Press Ctrl+C to stop.');
            global.server = server;
        });
        
        server.on('error', (err) => {
            console.error('❌ Fallback server error:', err);
        });
        
        global.server = server;
    });

// Keep process alive - prevent exit
const keepAlive = setInterval(() => {
    // This keeps the event loop alive
    // Check if server is still running
    if (global.server && !global.server.listening) {
        console.error('⚠️  Server stopped listening!');
        clearInterval(keepAlive);
    }
}, 1000);

// Log when process is about to exit
process.on('beforeExit', (code) => {
    console.log(`⚠️  Process about to exit with code: ${code}`);
    console.log('   This should not happen - server should keep process alive');
});

process.on('exit', (code) => {
    console.log(`⚠️  Process exiting with code: ${code}`);
});

// Prevent accidental exit
process.on('SIGINT', () => {
    console.log('\n🛑 Received SIGINT - shutting down gracefully...');
    clearInterval(keepAlive);
    if (global.server) {
        global.server.close(() => {
            process.exit(0);
        });
    } else {
        process.exit(0);
    }
});

