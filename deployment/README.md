# Deployment Guide

This directory contains deployment scripts and Docker configurations for RationChain.

## Files

- `docker-compose.yml` - Docker Compose configuration for all services
- `backend.Dockerfile` - Dockerfile for backend API server
- `frontend.Dockerfile` - Dockerfile for React frontend
- `nginx.conf` - Nginx configuration for frontend
- `setup-network.sh` - Script to setup Fabric network
- `deploy-chaincode.sh` - Script to deploy chaincode

## Quick Deployment

### Option 1: Docker Compose (Recommended)

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Option 2: Manual Setup

Follow the scripts in order:

1. `setup-network.sh` - Setup Fabric network
2. `deploy-chaincode.sh` - Deploy chaincode
3. Start backend manually: `cd ../backend && npm start`
4. Start frontend manually: `cd ../frontend && npm start`

## Production Deployment

### Prerequisites

1. Docker and Docker Compose installed
2. Hyperledger Fabric network configured
3. SSL certificates (for HTTPS)

### Steps

1. **Configure Environment Variables**
   ```bash
   cp backend/.env.example backend/.env
   # Edit backend/.env with production values
   ```

2. **Build Docker Images**
   ```bash
   docker-compose build
   ```

3. **Start Services**
   ```bash
   docker-compose up -d
   ```

4. **Verify Deployment**
   ```bash
   docker-compose ps
   curl http://localhost:3000/api/dashboard
   ```

### Scaling

To scale backend services:

```bash
docker-compose up -d --scale backend=3
```

## Monitoring

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
```

### Health Checks

- Backend: `http://localhost:3000/api/dashboard`
- Frontend: `http://localhost:3001`
- WebSocket: `ws://localhost:8080`

## Troubleshooting

### Port Conflicts

If ports are already in use, modify `docker-compose.yml`:

```yaml
ports:
  - "3002:3000"  # Change external port
```

### Network Issues

Ensure Fabric network is accessible:

```bash
docker network ls
docker network inspect rationchain-network
```

### Permission Issues

On Linux, ensure Docker permissions:

```bash
sudo usermod -aG docker $USER
newgrp docker
```

