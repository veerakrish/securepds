// Script to fix connection profile to use localhost instead of hostnames
const fs = require('fs');
const path = require('path');

const ccpPath = path.join(__dirname, 'connection-org1.json');

if (!fs.existsSync(ccpPath)) {
    console.error('❌ Connection profile not found:', ccpPath);
    process.exit(1);
}

console.log('🔧 Fixing connection profile...');
const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

// Function to replace hostnames with localhost recursively
function replaceHostnames(obj) {
    for (let key in obj) {
        if (typeof obj[key] === 'string') {
            // Replace hostnames with localhost
            obj[key] = obj[key]
                .replace(/orderer\.example\.com/g, 'localhost')
                .replace(/peer0\.org1\.example\.com/g, 'localhost')
                .replace(/peer0\.org2\.example\.com/g, 'localhost')
                .replace(/ca_org1\.example\.com/g, 'localhost')
                .replace(/ca_org2\.example\.com/g, 'localhost');
        } else if (typeof obj[key] === 'object' && obj[key] !== null) {
            replaceHostnames(obj[key]);
        }
    }
}

// Replace hostnames
replaceHostnames(ccp);

// Save updated connection profile
fs.writeFileSync(ccpPath, JSON.stringify(ccp, null, 2));
console.log('✅ Connection profile updated to use localhost');
console.log('   All hostnames replaced with localhost');
console.log('');
console.log('Next: Restart the backend server');

