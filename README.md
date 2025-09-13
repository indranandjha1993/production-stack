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

### 3. Deploy

```bash
./scripts/deploy.sh
```

### 4. Setup Automated Backups

```bash
./scripts/setup-cron.sh
```

## 🌐 Service URLs

After deployment, services are available at:

- **Traefik Dashboard**: `https://traefik.your-domain.com` (admin/secret)
- **n8n Automation**: `https://n8n.your-domain.com`
- **Twenty CRM**: `https://crm.your-domain.com`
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
- **Resource Limits**: Memory limits for Redis instances
- **Logging**: Structured logging with health monitoring
- **Graceful Restarts**: Zero-downtime deployments

## 🔧 Management Commands

### Deploy/Update Services
```bash
./scripts/deploy.sh
```

### Manual Backup
```bash
./scripts/backup.sh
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

### View Logs
```bash
# All services
docker compose logs -f

# Specific service
docker logs production-stack_traefik
docker logs production-stack_n8n_main
docker logs production-stack_twenty_crm
```

### Service Status
```bash
docker compose ps
docker compose top
```

## 🗄️ Backup System

- **Schedule**: Daily at 2 AM
- **Retention**: 30 days
- **Location**: `./backups/YYYYMMDD_HHMMSS/`
- **Contents**: Database dumps + application data
- **Monitoring**: Logs to `/var/log/docker-backup.log`

### Restore Example
```bash
# Restore n8n database
gunzip < backups/20240910_020000/n8n_db.sql.gz | \
  docker exec -i production-stack_n8n_postgres psql -U n8n_user -d n8n_db
```

## 🚨 Troubleshooting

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
docker compose ps

# View specific logs
docker logs production-stack_service_name --tail 50
```

### Backup Issues
```bash
# Check backup logs
tail -f /var/log/docker-backup.log

# Test manual backup
./scripts/backup.sh
```

## 📋 Requirements

- Docker Engine 20.10+
- Docker Compose 2.0+
- 2GB+ RAM, 10GB+ disk space
- Ports 80, 443 open to internet
- Domain pointing to server IP

## 🔄 Updates

```bash
# Pull latest images and restart
docker compose pull
./scripts/deploy.sh
```

This production setup provides enterprise-grade reliability, security, and scalability for your automation and CRM needs.
