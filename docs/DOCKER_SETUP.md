# Docker Setup Guide

This guide explains how to set up Docker containers for PostgreSQL and MinIO required by the TechieAgents application.

## Prerequisites

- Docker Desktop installed and running
- **WSL 2** (Windows Subsystem for Linux) installed and set as default
- Ports available: 5432 (Postgres), 9000 (MinIO API), 9001 (MinIO Console)

## ⚠️ Important: Use WSL for Docker Commands

**All Docker commands in this guide should be run in WSL (Ubuntu/Debian terminal), NOT PowerShell.**

Why WSL?
- Docker Desktop runs containers in WSL backend
- Linux-native Docker commands (no compatibility issues)
- Consistent with standard Docker documentation
- Better performance and reliability

**Your project files stay in Windows** (`d:\Projects\KP AI Store\...`). You only use WSL to run Docker commands.

### Quick WSL Setup
```bash
# Open PowerShell as Administrator and run:
wsl --install

# Set WSL 2 as default (if not already)
wsl --set-default-version 2

# After installation, open WSL terminal:
# Search "Ubuntu" or "WSL" in Windows Start Menu
```

## Quick Start

**Open WSL terminal** (search "Ubuntu" or "WSL" in Windows Start Menu), then run:

### 1. Start PostgreSQL

```bash
# Run this in WSL terminal
docker run -d \
  --name techieagents-postgres \
  -p 5432:5432 \
  -e POSTGRES_USER=techieagents \
  -e POSTGRES_PASSWORD=techieagents123 \
  -e POSTGRES_DB=techieagents_db \
  -v techieagents-postgres-data:/var/lib/postgresql/data \
  postgres:15
```

**What this does:**
- Creates a PostgreSQL 15 container
- Exposes port 5432 to localhost
- Creates database `techieagents_db`
- Uses volume for data persistence

**Connection String:**
```
postgresql://techieagents:techieagents123@localhost:5432/techieagents_db
```

### 2. Start MinIO (S3-compatible storage)

```bash
# Run this in WSL terminal
docker run -d \
  --name techieagents-minio \
  -p 9000:9000 \
  -p 9001:9001 \
  -e MINIO_ROOT_USER=minioadmin \
  -e MINIO_ROOT_PASSWORD=minioadmin123 \
  -v techieagents-minio-data:/data \
  minio/minio server /data --console-address ":9001"
```

**What this does:**
- Creates a MinIO container
- Exposes port 9000 for API (S3-compatible)
- Exposes port 9001 for web console
- Uses volume for data persistence

**Access:**
- API: http://localhost:9000
- Console: http://localhost:9001
- Login: minioadmin / minioadmin123

### 3. Create MinIO Bucket

After starting MinIO, create the `agents` bucket:

**Option A: Using MinIO Console (Web UI)**
1. Open http://localhost:9001
2. Login with credentials above
3. Click "Buckets" → "Create Bucket"
4. Name: `agents`
5. Click "Create Bucket"

**Option B: Using mc (MinIO Client) in WSL**
```bash
# Install mc client in WSL
wget https://dl.min.io/client/mc/release/linux-amd64/mc
chmod +x mc
sudo mv mc /usr/local/bin/

# Configure alias
mc alias set local http://localhost:9000 minioadmin minioadmin123

# Create bucket
mc mb local/agents

# Verify
mc ls local
```

## Environment Configuration

After starting Docker containers, copy `.env.example` to `.env` in both apps.

**Run these commands in PowerShell or CMD** (from your Windows project directory):

```powershell
# Navigate to project root
cd "d:\Projects\KP AI Store\techieagents\techieagents"

# Backend (apps/server)
Copy-Item apps\server\.env.example apps\server\.env

# Frontend (apps/web)
Copy-Item apps\web\.env.example apps\web\.env
```

The `.env.example` files already have the correct values for local Docker setup.

**Note**: Docker containers run in WSL, but your project files and Bun commands run in Windows/PowerShell as usual.

## Managing Containers

### Check Status
```bash
# Run in WSL terminal
docker ps
```

### Stop Containers
```bash
# Run in WSL terminal
docker stop techieagents-postgres techieagents-minio
```

### Start Containers (after stopping)
```bash
# Run in WSL terminal
docker start techieagents-postgres techieagents-minio
```

### View Logs
```bash
# Run in WSL terminal

# Postgres logs
docker logs techieagents-postgres

# MinIO logs
docker logs techieagents-minio

# Follow logs (live)
docker logs -f techieagents-postgres
```

### Remove Containers (careful - deletes data if no volume backup!)
```bash
# Run in WSL terminal

# Stop first
docker stop techieagents-postgres techieagents-minio

# Remove containers
docker rm techieagents-postgres techieagents-minio

# Remove volumes (ONLY if you want to start fresh)
docker volume rm techieagents-postgres-data techieagents-minio-data
```

## Testing Connection

### Test PostgreSQL Connection

Using `psql`:
```bash
psql postgresql://techieagents:techieagents123@localhost:5432/techieagents_db
```

Using Node.js (quick test):
```bash
node -e "const { Client } = require('pg'); const client = new Client({connectionString: 'postgresql://techieagents:techieagents123@localhost:5432/techieagents_db'}); client.connect().then(() => {console.log('Connected!'); client.end();}).catch(err => console.error(err));"
```

### Test MinIO Connection

Open browser to http://localhost:9001 and login.

## Troubleshooting

### Port Already in Use

If ports are already taken:

**PostgreSQL (5432):**
```bash
# Check what's using port (run in WSL)
sudo lsof -i :5432

# Use different port in docker run
docker run -d --name techieagents-postgres -p 5433:5432 ...
# Update DATABASE_URL in .env to use port 5433
```

**MinIO (9000/9001):**
```bash
# Use different ports (run in WSL)
docker run -d --name techieagents-minio -p 9010:9000 -p 9011:9001 ...
# Update MINIO_PORT in .env
```

### Container Won't Start

```bash
# Run in WSL terminal

# Check Docker daemon is running
docker info

# View container logs
docker logs techieagents-postgres

# Remove and recreate
docker rm -f techieagents-postgres
# Then run docker run command again
```

### Data Persistence

Volumes are used for data persistence. Even if you remove containers, data remains:

```bash
# Run in WSL terminal

# List volumes
docker volume ls

# Inspect volume
docker volume inspect techieagents-postgres-data

# Backup volume
docker run --rm -v techieagents-postgres-data:/data -v $(pwd):/backup alpine tar czf /backup/postgres-backup.tar.gz -C /data .

# Restore volume
docker run --rm -v techieagents-postgres-data:/data -v $(pwd):/backup alpine tar xzf /backup/postgres-backup.tar.gz -C /data
```

## Production Considerations

⚠️ **These configurations are for DEVELOPMENT only!**

For production:
1. Use strong passwords (not defaults)
2. Use TLS/SSL for connections
3. Set up proper backup strategy
4. Use managed database services (AWS RDS, DigitalOcean DBaaS, etc.)
5. Set up proper access controls on MinIO
6. Enable HTTPS on MinIO
7. Use environment-specific secrets management

## Docker Compose (Alternative)

For easier management, you can use Docker Compose:

Create `docker-compose.yml` in project root:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    container_name: techieagents-postgres
    ports:
      - "5432:5432"
    environment:
      POSTGRES_USER: techieagents
      POSTGRES_PASSWORD: techieagents123
      POSTGRES_DB: techieagents_db
    volumes:
      - techieagents-postgres-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U techieagents"]
      interval: 10s
      timeout: 5s
      retries: 5

  minio:
    image: minio/minio
    container_name: techieagents-minio
    ports:
      - "9000:9000"
      - "9001:9001"
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin123
    volumes:
      - techieagents-minio-data:/data
    command: server /data --console-address ":9001"
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:9000/minio/health/live"]
      interval: 30s
      timeout: 20s
      retries: 3

volumes:
  techieagents-postgres-data:
  techieagents-minio-data:
```

Then use (all commands in WSL terminal):
```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Restart a service
docker-compose restart postgres
```

## Next Steps

After Docker is running:

1. ✅ **In WSL**: Verify containers are up: `docker ps`
2. ✅ **In PowerShell**: Copy `.env.example` to `.env` in both apps (see above)
3. ✅ **In PowerShell**: Run database migrations: `bun run db:push`
4. ✅ **In Browser**: Create MinIO bucket via http://localhost:9001
5. ✅ **In PowerShell**: Start development server: `bun run dev`

## Summary: WSL vs PowerShell

| Task | Use |
|------|-----|
| Docker commands (start, stop, logs) | **WSL** |
| Project commands (bun, npm) | **PowerShell** |
| File operations (copy .env) | **PowerShell** |
| Code editing | **Windows (VS Code)** |

**Your workflow**: 
- Start Docker containers in WSL once
- Do all development work in Windows/PowerShell as usual
- Project files stay in Windows filesystem (`d:\Projects\...`)
- Docker just provides the database/storage services

## Quick Reference

| Service | Port | URL | Credentials |
|---------|------|-----|-------------|
| PostgreSQL | 5432 | postgresql://localhost:5432 | techieagents / techieagents123 |
| MinIO API | 9000 | http://localhost:9000 | minioadmin / minioadmin123 |
| MinIO Console | 9001 | http://localhost:9001 | minioadmin / minioadmin123 |
| Frontend | 3001 | http://localhost:3001 | - |
| Backend API | 3000 | http://localhost:3000 | - |
