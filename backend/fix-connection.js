// Quick script to update connection profile with WSL IP
const fs = require('fs');
const path = require('path');

const ccpPath = path.join(__dirname, 'connection-org1.json');

if (!fs.existsSync(ccpPath)) {
    console.error('❌ Connection profile not found!');
    console.log('Please copy connection-org1.json from WSL first.');
    process.exit(1);
}

const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));

// Get WSL IP from user
const readline = require('readline');
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log('🔧 Backend Connection Profile Fixer');
console.log('');
console.log('To find your WSL IP, run this in WSL:');
console.log('  hostname -I | awk \'{print $1}\'');
console.log('');

rl.question('Enter your WSL IP address: ', (WSL_IP) => {
    if (!WSL_IP || WSL_IP.trim() === '') {
        console.error('❌ IP address required!');
        rl.close();
        process.exit(1);
    }

    const ip = WSL_IP.trim();

    // Replace localhost with WSL IP
    function replaceLocalhost(obj) {
        for (let key in obj) {
            if (typeof obj[key] === 'string') {
                obj[key] = obj[key].replace(/localhost/g, ip);
            } else if (typeof obj[key] === 'object' && obj[key] !== null) {
                replaceLocalhost(obj[key]);
            }
        }
    }

    replaceLocalhost(ccp);

    // Backup original
    fs.writeFileSync(ccpPath + '.backup', JSON.stringify(JSON.parse(fs.readFileSync(ccpPath, 'utf8')), null, 2));

    // Write updated
    fs.writeFileSync(ccpPath, JSON.stringify(ccp, null, 2));

    console.log('');
    console.log('✅ Connection profile updated!');
    console.log('   Original saved as: connection-org1.json.backup');
    console.log('   WSL IP set to:', ip);
    console.log('');
    console.log('Next steps:');
    console.log('1. Copy Admin credentials from WSL:');
    console.log('   cp -r ~/rationchain/fabric-samples/test-network/organizations/peerOrganizations/org1.example.com/users/Admin@org1.example.com /mnt/c/Users/veeru/Downloads/BCFP/backend/');
    console.log('2. Restart backend: npm start');
    console.log('');

    rl.close();
});

