// API Configuration
// Update these URLs if backend is on a different server/IP

// WSL IP address (from eth0 interface)
// Find WSL IP: ip addr show eth0 | grep "inet\b" | awk '{print $2}' | cut -d/ -f1
export const API_BASE_URL = 'http://172.18.103.203:3000/api';
export const WS_URL = 'ws://172.18.103.203:8080';

