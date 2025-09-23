# Production Stack: n8n + Twenty CRM + Traefik

Production-ready multi-service architecture with automatic SSL, reverse proxy, and automation platform.

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│     Traefik     │    │       n8n       │    │   Twenty CRM    │
│  (Reverse Proxy)│    │   (Automation)  │    │   (Customer)    │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ • SSL/TLS       │    │ • Web UI        │    │ • Web UI        │
│ • Load Balancer │    │ • PostgreSQL    │    │ • API           │
│ • Rate Limiting │    │ • Redis         │    │ • PostgreSQL    │
└─────────────────┘    └─────────────────┘    │ • Redis         │
                                              │ • Open WebUI    │
                                              │ • Ollama AI     │
                                              └─────────────────┘
```

## 🚀 Quick Start

### 1. Configure Environment

Update `.env` with your domain:
```bash
DOMAIN_NAME=your-domain.com
SSL_EMAIL=your-email@example.com
```

### 2. Generate Security Keys

```bash
# Generate 64-character hex keys for n8n and Twenty CRM
openssl rand -hex 32  # Use for N8N_ENCRYPTION_KEY
openssl rand -hex 32  # Use for N8N_JWT_SECRET
openssl rand -hex 32  # Use for APP_SECRET
openssl rand -hex 32  # Use for ACCESS_TOKEN_SECRET
openssl rand -hex 32  # Use for LOGIN_TOKEN_SECRET
openssl rand -hex 32  # Use for REFRESH_TOKEN_SECRET
```

Update the corresponding variables in `.env`.

### 3. Deploy with Makefile

```bash
# Deploy all services
make deploy

# Or use traditional method
./scripts/deploy.sh
```

### 4. Setup Automated Backups

```bash
./scripts/setup-cron.sh
```

## 🎯 Management Interface

### Makefile Commands

The stack includes an elegant Makefile for easy management:

```bash
# Show all available commands
make help

# Quick status check
make quick-status

# Deploy and monitor
make deploy
make status
make memory

# Maintenance
make backup
make clean
make update

# Security
make security
make audit
```

**Key Management Commands:**

| Command | Description |
|---------|-------------|
| `make deploy` | Deploy all services |
| `make status` | Show service status |
| `make memory` | Memory usage by service |
| `make logs` | View all logs |
| `make backup` | Create backup |
| `make restore BACKUP=date` | Restore from backup |
| `make clean` | Clean unused resources |
| `make watch` | Real-time monitoring |

## 🌐 Service URLs

After deployment, services are available at:

- **Traefik Dashboard**: `https://traefik.your-domain.com` (admin/secret)
- **n8n Automation**: `https://n8n.your-domain.com`
- **Twenty CRM**: `https://crm.your-domain.com`
- **AI Interface**: `https://ai.your-domain.com` (Open WebUI + Ollama)
- **MinIO Storage API**: `https://storage.your-domain.com`
- **MinIO Console**: `https://storage-console.your-domain.com` (admin/SecureMinIO2025)

## 🔧 Configuration

### Environment Variables

Key variables in `.env`:

```bash
# Domain & SSL
DOMAIN_NAME=your-domain.com
SSL_EMAIL=your-email@example.com

# Database
DB_PASSWORD=your-secure-password
REDIS_PASSWORD=your-secure-password

# n8n Security Keys
N8N_ENCRYPTION_KEY=64-char-hex-key
N8N_JWT_SECRET=64-char-hex-key

# Twenty CRM Security Keys
APP_SECRET=64-char-hex-key
ACCESS_TOKEN_SECRET=64-char-hex-key
LOGIN_TOKEN_SECRET=64-char-hex-key
REFRESH_TOKEN_SECRET=64-char-hex-key

# MinIO Storage
MINIO_ROOT_USER=admin
MINIO_ROOT_PASSWORD=SecureMinIO2025
```

### Service Configuration

- **Subdomains**: Customize with `N8N_SUBDOMAIN`, `TWENTY_SUBDOMAIN`, `TRAEFIK_SUBDOMAIN`
- **Versions**: Pin versions with `N8N_VERSION`, `TWENTY_VERSION`, `TRAEFIK_VERSION`
- **Features**: Toggle with `IS_SIGN_UP_DISABLED`, `SUPPORT_CHAT_ENABLED`, etc.

## 🛡️ Security Features

- **SSL/TLS**: Automatic Let's Encrypt certificates
- **HTTPS Enforcement**: Strict HTTPS with HSTS headers
- **Mixed Content Protection**: CSP headers block HTTP resources
- **Rate Limiting**: 100 req/min with burst capability
- **Network Isolation**: Internal networks for database communication
- **Security Headers**: XSS, CSRF, and content-type protection

## 📈 Operational Features

- **Health Checks**: All services monitored
- **Automated Backups**: Daily database backups with 30-day retention
- **Resource Limits**: Optimized memory limits for all services
- **Logging**: Structured logging with health monitoring
- **Graceful Restarts**: Zero-downtime deployments
- **Swap Memory**: 2GB emergency buffer for high-load scenarios

## 🔧 Resource Optimization

### Memory Limits (Optimized)

| Service | Memory Limit | Reservation | Usage |
|---------|-------------|-------------|-------|
| Twenty CRM | 1.5GB | 512MB | ~18% |
| Open WebUI | 1GB | 256MB | ~31% |
| n8n Main | 1GB | 512MB | ~21% |
| n8n Workers | 512MB each | 256MB | ~35% |
| PostgreSQL | 512MB each | - | ~8% |

### Disk Usage

- **Total Volumes**: ~4.2GB
- **AI Models**: 3.8GB (Ollama + Open WebUI)
- **Databases**: 155MB combined
- **Build Cache**: Cleaned (8GB freed)

## 🔧 Management Commands

### Makefile Interface (Recommended)
```bash
# Deployment
make deploy          # Full deployment
make start           # Start services
make stop            # Stop services
make restart         # Restart services

# Monitoring
make status          # Service status
make health          # Health checks
make memory          # Memory usage
make resources       # Resource usage
make logs            # All logs
make watch           # Real-time monitoring

# Maintenance
make update          # Update services
make backup          # Create backup
make restore BACKUP=20240923_140000  # Restore
make clean           # Clean resources
make clean-all       # Deep clean

# Security
make security        # Security scan
make audit           # System audit
make secrets         # Check secrets
```

### Traditional Commands
```bash
# Deploy/Update Services
./scripts/deploy.sh

# Manual Backup
./scripts/backup.sh

# View Logs
docker compose logs -f
make logs-twenty     # Twenty CRM logs
make logs-n8n        # n8n logs
make logs-traefik    # Traefik logs

# Service Status
docker compose ps
make status          # Better formatted
```

### MinIO Storage Management
```bash
# List buckets
./scripts/minio-client.sh ls

# Create bucket
./scripts/minio-client.sh mb my-bucket

# Upload file
./scripts/minio-client.sh cp ./file.txt minio/my-bucket/

# Set bucket policy
./scripts/minio-client.sh policy-set public my-bucket

# Server info
./scripts/minio-client.sh admin info
```

## 🗄️ Backup System

- **Schedule**: Daily at 2 AM
- **Retention**: 30 days
- **Location**: `./backups/YYYYMMDD_HHMMSS/`
- **Contents**: Database dumps + application data
- **Monitoring**: Logs to `/var/log/docker-backup.log`

### Backup & Restore
```bash
# Create backup
make backup

# List available backups
ls -la backups/

# Restore from specific backup
make restore BACKUP=20240923_140000

# Traditional restore
gunzip < backups/20240910_020000/n8n_db.sql.gz | \
  docker exec -i production-stack_n8n_postgres psql -U n8n_user -d n8n_db
```

## 🚨 Troubleshooting

### Quick Diagnostics
```bash
# System overview
make info

# Service health
make health

# Resource usage
make resources

# Error logs
make logs-error
```

### SSL Issues
```bash
# Check certificate status
docker logs production-stack_traefik | grep -i acme

# Verify domain DNS
nslookup your-domain.com
```

### Service Issues
```bash
# Check service health
make status

# View specific logs
make logs-twenty
make logs-n8n
make logs-traefik

# Container shell access
make shell-twenty
make shell-n8n
make shell-postgres
```

### Memory Issues
```bash
# Check memory usage
make memory

# System memory
free -h

# Clean resources
make clean
```

## 📋 Requirements

- Docker Engine 20.10+
- Docker Compose 2.0+
- Make utility (`apt install make`)
- 8GB+ RAM (optimized for 7.8GB)
- 20GB+ disk space
- Ports 80, 443 open to internet
- Domain pointing to server IP

## 🔄 Updates

```bash
# Update all services (Makefile)
make update

# Traditional method
docker compose pull
./scripts/deploy.sh
```

## 🎯 Recent Improvements

- ✅ **Elegant Makefile Interface** - Professional management commands
- ✅ **Memory Optimization** - Proper resource limits for all services
- ✅ **Swap Memory** - 2GB emergency buffer added
- ✅ **Disk Cleanup** - 8GB build cache freed
- ✅ **AI Integration** - Open WebUI + Ollama for AI capabilities
- ✅ **Enhanced Monitoring** - Real-time resource tracking
- ✅ **Security Auditing** - Built-in security checks

This production setup provides enterprise-grade reliability, security, and scalability for your automation and CRM needs with professional management tools.
