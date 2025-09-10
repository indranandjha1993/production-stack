# Production Docker Stack: n8n + Twenty CRM + Traefik

Production-ready multi-service architecture with automatic SSL, reverse proxy, and scalable automation platform.

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│     Traefik     │    │       n8n       │    │   Twenty CRM    │
│  (Reverse Proxy)│    │   (Automation)  │    │   (Customer)    │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ • SSL/TLS       │    │ • Web UI        │    │ • Web UI        │
│ • Load Balancer │    │ • Worker        │    │ • API           │
│ • HTTP Challenge│    │ • PostgreSQL    │    │ • PostgreSQL    │
└─────────────────┘    │ • Redis         │    │ • Redis         │
                       └─────────────────┘    └─────────────────┘
```

## 📂 Project Structure

```
n8n-and-twenty-crm-hosting/
├── .env.global                    # Global configuration
├── scripts/
│   ├── backup.sh                 # Database backups
│   ├── deploy.sh                 # Deployment
│   └── setup-cron.sh             # Automated backup setup
├── traefik/
│   ├── docker-compose.yml        # Reverse proxy
│   ├── .env                      # Traefik config
│   ├── traefik.yml              # Static config
│   ├── dynamic/middlewares.yml   # Security headers
│   └── certs/acme.json          # SSL certificates
├── n8n/
│   ├── docker-compose.yml        # n8n + PostgreSQL + Redis
│   ├── .env                      # n8n configuration
│   ├── config/n8n-config.json   # n8n settings
│   ├── backups/                 # Database backups
│   └── local-files/             # File storage
├── twenty/
│   ├── docker-compose.yml        # Twenty CRM + DB + Redis
│   ├── .env                      # Twenty configuration
│   ├── config/                  # Configuration files
│   └── backups/                 # Database backups
└── monitoring/                   # Future monitoring stack
```

## 🚀 Quick Start

### 1. Configure Environment

Update `.env.global` with your domain:
```bash
DOMAIN_NAME=srv1002308.hstgr.cloud
SSL_EMAIL=your-email@gmail.com
```

### 2. Generate Security Keys

Generate secrets for environment files:
```bash
# Generate 64-character hex keys
openssl rand -hex 32  # Use for N8N_ENCRYPTION_KEY
openssl rand -hex 32  # Use for N8N_JWT_SECRET
openssl rand -hex 32  # Use for APP_SECRET
openssl rand -hex 32  # Use for ACCESS_TOKEN_SECRET
openssl rand -hex 32  # Use for LOGIN_TOKEN_SECRET
openssl rand -hex 32  # Use for REFRESH_TOKEN_SECRET
```

Update `n8n/.env` and `twenty/.env` with generated keys.

### 3. Create Network & Deploy

```bash
# Create external network
docker network create traefik-network

# Deploy services
./scripts/deploy.sh
```

### 4. Setup Automated Backups

```bash
./scripts/setup-cron.sh
```

## 🔧 Configuration Files

### Global Environment (`.env.global`)
```bash
# Domain Configuration
DOMAIN_NAME=srv1002308.hstgr.cloud
SSL_EMAIL=your-email@gmail.com

# Security
COMPOSE_PROJECT_NAME=production-stack

# Networking
TRAEFIK_NETWORK=traefik-network
INTERNAL_NETWORK_SUBNET=172.20.0.0/16

# Backup Configuration
BACKUP_RETENTION_DAYS=30
BACKUP_SCHEDULE=0 2 * * *

# Monitoring
ENABLE_MONITORING=true
```

### Traefik Configuration (`traefik/.env`)
```bash
# Load global variables
include ../.env.global

# Dashboard authentication (admin/secret)
DASHBOARD_AUTH=admin:$$2y$$05$$aaM5yS4HoBKabghUjIBcTeO4h3YxhqWi9KhJd0SG/y/QXWUuGeSIu
```

### n8n Configuration (`n8n/.env`)
```bash
# Load global variables
include ../.env.global

# n8n Configuration
N8N_SUBDOMAIN=n8n
TIMEZONE=Asia/Kolkata

# Database
POSTGRES_DB=n8n_db
POSTGRES_USER=n8n_user
POSTGRES_PASSWORD=your-secure-password

# Redis
REDIS_PASSWORD=your-secure-password

# Security Keys (generate with: openssl rand -hex 32)
N8N_ENCRYPTION_KEY=your-64-char-encryption-key-here
N8N_JWT_SECRET=your-64-char-jwt-secret-here
```

### Twenty CRM Configuration (`twenty/.env`)
```bash
# Load global variables
include ../.env.global

# Twenty CRM Configuration
TWENTY_SUBDOMAIN=crm
TIMEZONE=Asia/Kolkata

# Database
POSTGRES_DB=twenty_db
POSTGRES_USER=twenty_user
POSTGRES_PASSWORD=your-secure-password

# Redis
REDIS_PASSWORD=your-secure-password

# Security Keys (generate with: openssl rand -hex 32)
APP_SECRET=your-64-char-app-secret-here
ACCESS_TOKEN_SECRET=your-64-char-access-token-secret-here
LOGIN_TOKEN_SECRET=your-64-char-login-token-secret-here
REFRESH_TOKEN_SECRET=your-64-char-refresh-token-secret-here
```

## 🌐 Service URLs

After deployment, services will be available at:

- **Traefik Dashboard**: `https://traefik.srv1002308.hstgr.cloud` (admin/secret)
- **n8n Automation**: `https://n8n.srv1002308.hstgr.cloud`
- **Twenty CRM**: `https://crm.srv1002308.hstgr.cloud`

## 🛡️ Security Features

### Container Security
- `no-new-privileges:true` prevents privilege escalation
- Minimal Alpine base images
- Non-root user execution
- Read-only filesystems where possible

### Network Security
- Internal networks for database communication
- External network only for Traefik routing
- No direct database exposure to internet

### SSL/TLS Security
- Automatic Let's Encrypt certificates via HTTP challenge
- HSTS headers enforced
- Secure cipher suites
- TLS 1.2+ minimum

### Application Security
- SCRAM-SHA-256 database authentication
- Strong random secrets (64-char hex)
- Rate limiting via Traefik (100 req/min, burst 200)
- Security headers (XSS, CSRF protection)

## 📈 Scalability Features

### Horizontal Scaling
- n8n workers can be scaled independently (currently 2 replicas)
- Load balancer ready configuration
- Database connection pooling

### Resource Management
- Memory limits for Redis (256MB n8n, 128MB Twenty)
- Connection limits for PostgreSQL
- Health checks for all services

### High Availability
- Persistent volume storage
- Automatic container restart policies
- Health check based service recovery

## 🔧 Management Commands

### Deploy Services
```bash
./scripts/deploy.sh
```

### Manual Backup
```bash
./scripts/backup.sh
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

### Scale n8n Workers
```bash
cd n8n
docker compose up -d --scale n8n-worker=4
```

## 🗄️ Backup System

### Automated Backups with Cron

The backup system provides automated daily backups with retention management:

#### Setup Automated Backups
```bash
# Run the cron setup script
./scripts/setup-cron.sh

# This adds a cron job that runs daily at 2 AM:
# 0 2 * * * cd /path/to/project && ./scripts/backup.sh >> /var/log/docker-backup.log 2>&1
```

#### Manual Cron Configuration
If you prefer manual setup:
```bash
# Edit crontab
crontab -e

# Add this line for daily backups at 2 AM
0 2 * * * cd /path/to/n8n-and-twenty-crm-hosting && ./scripts/backup.sh >> /var/log/docker-backup.log 2>&1

# View current cron jobs
crontab -l

# Check cron service status
systemctl status cron
```

#### Backup Configuration
- **Schedule**: Daily at 2 AM (configurable via `BACKUP_SCHEDULE` in `.env.global`)
- **Retention**: 30 days (configurable via `BACKUP_RETENTION_DAYS`)
- **Location**: `./backups/YYYYMMDD_HHMMSS/`
- **Logging**: `/var/log/docker-backup.log`

### Backup Contents
```
backups/20240910_020000/
├── n8n_db.sql.gz          # n8n database dump
├── twenty_db.sql.gz       # Twenty database dump
├── n8n_data.tar.gz        # n8n application data
└── twenty_data.tar.gz     # Twenty application data
```

### Manual Restore
```bash
# Restore n8n database
gunzip < backups/20240910_020000/n8n_db.sql.gz | docker exec -i production-stack_n8n_postgres psql -U n8n_user -d n8n_db

# Restore Twenty database
gunzip < backups/20240910_020000/twenty_db.sql.gz | docker exec -i production-stack_twenty_postgres psql -U twenty_user -d twenty_db
```

### Backup Monitoring
```bash
# Check backup logs
tail -f /var/log/docker-backup.log

# List recent backups
ls -la backups/

# Check backup sizes
du -sh backups/*/

# Verify cron job is running
grep backup /var/log/syslog
```

## 🔍 Monitoring & Health Checks

### Service Status
```bash
docker ps -a
docker network ls
```

### Health Checks
All services include health checks:
- **PostgreSQL**: `pg_isready`
- **Redis**: `redis-cli ping`
- **n8n**: HTTP health endpoint
- **Twenty**: HTTP health endpoint
- **Traefik**: Built-in health check

### Metrics
Traefik exposes Prometheus metrics at `:8080/metrics`

## 🚨 Troubleshooting

### SSL Certificate Issues
```bash
# Check certificate status
docker logs production-stack_traefik | grep -i acme

# Verify domain points to your VPS
nslookup srv1002308.hstgr.cloud

# Ensure ports 80/443 are open
sudo ufw status
```

### Database Connection Issues
```bash
# Check database logs
docker logs production-stack_n8n_postgres
docker logs production-stack_twenty_postgres

# Test database connection
docker exec -it production-stack_n8n_postgres psql -U n8n_user -d n8n_db
```

### Service Not Starting
```bash
# Check service logs
docker logs production-stack_n8n_main
docker logs production-stack_twenty_crm

# Verify environment variables
docker exec production-stack_n8n_main env | grep N8N
```

### Backup Issues
```bash
# Check backup logs
tail -f /var/log/docker-backup.log

# Test manual backup
./scripts/backup.sh

# Check disk space
df -h

# Verify cron service
systemctl status cron
```

### Cron Troubleshooting
```bash
# Check if cron is running
systemctl status cron

# View cron logs
grep CRON /var/log/syslog

# Test cron job manually
cd /path/to/project && ./scripts/backup.sh

# Check cron job syntax
crontab -l
```

## 📋 Requirements

### System Requirements
- Docker Engine 20.10+
- Docker Compose 2.0+
- 2GB+ RAM
- 10GB+ disk space

### Network Requirements
- Ports 80, 443 open to internet
- Domain pointing to VPS IP address
- Stable internet connection for Let's Encrypt

### VPS Requirements
- Ubuntu 20.04+ or similar
- Root or sudo access
- Public IP address
- Cron service enabled

## 🔄 Updates & Maintenance

### Update Services
```bash
# Pull latest images
docker compose pull

# Restart with new images
./scripts/deploy.sh
```

### Backup Strategy
- **Automated**: Daily backups via cron at 2 AM
- **Manual**: Run `./scripts/backup.sh` anytime
- **Storage**: Local backups with 30-day retention
- **Monitoring**: Logs to `/var/log/docker-backup.log`

### Log Rotation
Configure log rotation to prevent disk space issues:
```bash
# Add to /etc/docker/daemon.json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}

# Restart Docker
sudo systemctl restart docker
```

### Backup Log Rotation
```bash
# Create logrotate config for backup logs
sudo tee /etc/logrotate.d/docker-backup << EOF
/var/log/docker-backup.log {
    daily
    rotate 30
    compress
    delaycompress
    missingok
    notifempty
    create 644 root root
}
EOF
```

This production setup provides enterprise-grade reliability, security, and scalability with comprehensive automated backup management for your automation and CRM needs.
