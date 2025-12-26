// Quick test script to verify backend can connect to Fabric
const { Gateway, Wallets } = require('fabric-network');
const fs = require('fs');
const path = require('path');

async function testConnection() {
    try {
        console.log('🔍 Testing Backend Connection to Fabric Network...\n');

        // Check connection profile
        const ccpPath = path.join(__dirname, 'connection-org1.json');
        if (!fs.existsSync(ccpPath)) {
            console.error('❌ Connection profile not found:', ccpPath);
            console.log('   Copy it from WSL first!');
            return;
        }
        console.log('✅ Connection profile found');

        const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));
        
        // Check for localhost (should be WSL IP)
        const ccpString = JSON.stringify(ccp);
        if (ccpString.includes('localhost')) {
            console.warn('⚠️  Connection profile still contains "localhost"');
            console.log('   Run: node fix-connection.js');
        } else {
            console.log('✅ Connection profile uses WSL IP');
        }

        // Check wallet
        const walletPath = path.join(__dirname, 'wallet');
        const wallet = await Wallets.newFileSystemWallet(walletPath);
        console.log('✅ Wallet found');

        // Check admin identity
        const adminExists = await wallet.get('admin');
        if (!adminExists) {
            console.error('❌ Admin identity not found in wallet');
            console.log('   Make sure Admin@org1.example.com folder is copied to backend/');
            return;
        }
        console.log('✅ Admin identity found in wallet');

        // Try to connect
        console.log('\n🔌 Attempting to connect to Fabric network...');
        const gateway = new Gateway();
        await gateway.connect(ccp, {
            wallet,
            identity: 'admin',
            discovery: { enabled: true, asLocalhost: false }
        });
        console.log('✅ Connected to gateway');

        // Try to get network
        console.log('📡 Getting network "rationchain"...');
        const network = await gateway.getNetwork('rationchain');
        console.log('✅ Network "rationchain" found');

        // Try to get contract
        console.log('📝 Getting contract "rationtoken"...');
        const contract = network.getContract('rationtoken');
        console.log('✅ Contract "rationtoken" found');

        // Try to query
        console.log('\n🔍 Querying GetAllTokens...');
        const result = await contract.evaluateTransaction('GetAllTokens');
        const tokens = JSON.parse(result.toString());
        console.log('✅ Query successful!');
        console.log(`   Found ${tokens.length} tokens`);
        
        if (tokens.length > 0) {
            console.log('\n📋 Sample token:');
            console.log(JSON.stringify(tokens[0], null, 2));
        }

        await gateway.disconnect();
        console.log('\n✅ All tests passed! Backend can connect to Fabric.');

    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error('\nFull error:');
        console.error(error);
        
        if (error.message.includes('not found')) {
            console.log('\n💡 Possible fixes:');
            if (error.message.includes('wallet')) {
                console.log('   1. Copy Admin credentials:');
                console.log('      cp -r ~/rationchain/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com /mnt/c/Users/veeru/Downloads/BCFP/backend/');
            }
            if (error.message.includes('channel') || error.message.includes('network')) {
                console.log('   2. Check if channel exists in WSL:');
                console.log('      peer channel list');
            }
            if (error.message.includes('chaincode') || error.message.includes('contract')) {
                console.log('   3. Deploy chaincode:');
                console.log('      ./network.sh deployCC -c rationchain -ccn rationtoken -ccp ../chaincode/rationtoken/go -ccl go');
            }
        }
    }
}

testConnection();

