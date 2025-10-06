# Enterprise Production Stack

**Complete business automation platform** combining CRM, workflow automation, AI capabilities, and infrastructure management with enterprise-grade security and monitoring.

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              TRAEFIK REVERSE PROXY                         │
│                    SSL/TLS • Load Balancing • Rate Limiting                │
└─────────────────────────────────────────────────────────────────────────────┘
                                        │
        ┌───────────────────┬───────────┼───────────┬───────────────────┐
        │                   │           │           │                   │
┌───────▼────────┐ ┌────────▼────────┐ │  ┌────────▼────────┐ ┌────────▼────────┐
│   TWENTY CRM   │ │   N8N WORKFLOW  │ │  │   AI PLATFORM   │ │  INFRASTRUCTURE │
│                │ │   AUTOMATION    │ │  │                 │ │                 │
│ • Web UI       │ │ • Web UI        │ │  │ • Open WebUI    │ │ • MinIO Storage │
│ • API Server   │ │ • API Server    │ │  │ • Ollama AI     │ │ • Prometheus    │
│ • Queue Worker │ │ • Queue Workers │ │  │ • Chat Interface│ │ • Monitoring    │
│ • PostgreSQL   │ │ • PostgreSQL    │ │  │ • Model Mgmt    │ │ • Orrava Proxy  │
│ • Redis Cache  │ │ • Redis Queue   │ │  └─────────────────┘ │ • Health Checks │
└────────────────┘ └─────────────────┘                       └─────────────────┘
```

## 🚀 Complete Service Stack

### **Core Business Applications**
- **Twenty CRM** - Modern customer relationship management
- **n8n Automation** - Workflow automation and integration platform
- **Open WebUI + Ollama** - AI chat interface with local LLM models

### **Infrastructure Services**
- **Traefik** - Reverse proxy with automatic SSL/TLS
- **PostgreSQL** - Primary databases (2 instances)
- **Redis** - Caching and queue management (2 instances)
- **MinIO** - S3-compatible object storage
- **Prometheus** - Metrics collection and monitoring
- **Orrava** - Custom proxy service

### **Custom Docker Images**
All services now use **custom-built Docker images** with enhanced functionality:

| Service | Custom Features | Image Size |
|---------|----------------|------------|
| **N8N** | Python packages (pandas, numpy, requests, etc.) | 1.32GB |
| **Twenty CRM** | Sharp, AWS SDK, enhanced tools | 1.51GB |
| **Ollama** | HuggingFace Hub, Transformers, AI tools | 3.79GB |
| **Open WebUI** | LangChain, ChromaDB, ML libraries | 5.33GB |
| **PostgreSQL** | Enhanced monitoring, backup tools | 309MB |
| **Redis** | Custom configs, monitoring | 53.6MB |
| **Traefik** | SSL tools, health checks | 192MB |
| **MinIO** | Backup directories, health checks | 175MB |

### **Resource Allocation**
| Service | Memory Limit | CPU Limit | Status |
|---------|-------------|-----------|---------|
| Twenty CRM | 1.5GB | 1.0 CPU | ✅ Healthy |
| Open WebUI | 1GB | 0.2 CPU | ✅ Healthy |
| n8n Main | 800MB | 0.4 CPU | ✅ Healthy |
| n8n Workers | 200MB each | 0.1 CPU | ✅ Running |
| Ollama AI | 3GB | 0.6 CPU | ✅ Healthy |
| Cadvisor | 256MB | 0.3 CPU | ✅ Optimized |
| PostgreSQL | 512MB each | 0.25 CPU | ✅ Healthy |

## ⚡ Quick Start

### 1. **Environment Setup**
```bash
# Clone repository
git clone <your-repo-url>
cd production-stack

# Configure domain and SSL
cp .env.example .env
# Edit DOMAIN_NAME and SSL_EMAIL in .env
```

### 2. **Generate Security Keys**
```bash
# Generate all required secrets
openssl rand -hex 32  # N8N_ENCRYPTION_KEY
openssl rand -hex 32  # N8N_JWT_SECRET
openssl rand -hex 32  # APP_SECRET
openssl rand -hex 32  # ACCESS_TOKEN_SECRET
openssl rand -hex 32  # LOGIN_TOKEN_SECRET
openssl rand -hex 32  # REFRESH_TOKEN_SECRET
```

### 3. **Build & Deploy Stack**
```bash
# Build custom Docker images
make build

# Deploy with custom images
make deploy

# Or build and deploy in one step
make deploy-build
```

### 4. **Verify Deployment**
```bash
make status    # Check all services
make health    # Health verification
make memory    # Resource usage
```

## 🎯 Management Interface

### **Makefile Commands** (Recommended)

**🏗️ Build & Deployment**
```bash
make build           # Build all custom Docker images
make deploy          # Deploy all services
make deploy-build    # Build images and deploy
make validate        # Validate data integrity
make verify-data-safety  # Verify no data loss
```

**🚀 Deployment & Control**
```bash
make start           # Start all services
make stop            # Graceful shutdown
make restart         # Rolling restart
make down            # Complete teardown
```

**📊 Monitoring & Analytics**
```bash
make status          # Service status overview
make memory          # Memory usage by service
make resources       # CPU, memory, network stats
make health          # Health check status
make logs            # Centralized logging
make watch           # Real-time monitoring dashboard
make quick-status    # Rapid health summary
```

**🗄️ Backup & Recovery**
```bash
make backup          # Create complete system backup
make backup-schedule # Setup automated backups (daily 2AM, keep 3)
make backup-list     # List available backups
make backup-config   # Configure backup settings
make restore BACKUP=date  # Restore from backup
```

**🔧 Maintenance & Operations**
```bash
make update          # Update all services
make clean           # Clean unused resources
make clean-all       # Deep system cleanup
```

**🛡️ Security & Auditing**
```bash
make security        # Vulnerability scanning
make audit           # Configuration audit
make secrets         # Secret exposure check
```

**🔍 Development & Debugging**
```bash
make shell-twenty    # Access Twenty CRM container
make shell-n8n       # Access n8n container
make shell-postgres  # PostgreSQL shell access
make logs-twenty     # Twenty CRM specific logs
make logs-n8n        # n8n specific logs
make logs-traefik    # Traefik access logs
```

## 🌐 Service Access Points

After deployment, access your services at:

| Service | URL | Credentials |
|---------|-----|-------------|
| **Traefik Dashboard** | `https://traefik.orrava.in` | admin/secret |
| **Twenty CRM** | `https://crm.orrava.in` | Setup required |
| **n8n Automation** | `https://n8n.orrava.in` | Setup required |
| **AI Interface** | `https://ai.orrava.in` | Open access |
| **MinIO Console** | `https://storage-console.orrava.in` | admin/SecureMinIO2025 |
| **MinIO API** | `https://storage.orrava.in` | API access |

## ⚙️ Configuration Management

### **Environment Variables**
```bash
# Domain & SSL Configuration
DOMAIN_NAME=orrava.in
SSL_EMAIL=admin@orrava.in

# Database Security
DB_PASSWORD=SecurePass2025
REDIS_PASSWORD=SecurePass2025

# n8n Security Keys
N8N_ENCRYPTION_KEY=<64-char-hex>
N8N_JWT_SECRET=<64-char-hex>

# Twenty CRM Security Keys
APP_SECRET=<64-char-hex>
ACCESS_TOKEN_SECRET=<64-char-hex>
LOGIN_TOKEN_SECRET=<64-char-hex>
REFRESH_TOKEN_SECRET=<64-char-hex>

# Storage Configuration
MINIO_ROOT_USER=admin
MINIO_ROOT_PASSWORD=SecureMinIO2025

# Version Control
TRAEFIK_VERSION=v3.1
POSTGRES_VERSION=16-alpine
REDIS_VERSION=7-alpine
MINIO_VERSION=latest
TWENTY_VERSION=latest
```

### **Service Customization**
- **Subdomains**: `N8N_SUBDOMAIN`, `TWENTY_SUBDOMAIN`, `TRAEFIK_SUBDOMAIN`
- **Features**: `IS_SIGN_UP_DISABLED`, `SUPPORT_CHAT_ENABLED`, `TELEMETRY_ENABLED`
- **Workers**: `N8N_WORKER_REPLICAS` (default: 2), `TWENTY_WORKER_REPLICAS` (default: 1)

## 🛡️ Security Architecture

### **Network Security**
- **SSL/TLS**: Automatic Let's Encrypt certificates with auto-renewal
- **HTTPS Enforcement**: Strict HTTPS with HSTS headers
- **Rate Limiting**: 100 req/min with 200 burst capacity
- **Network Isolation**: Internal networks for database communication
- **Security Headers**: XSS, CSRF, content-type protection

### **Container Security**
- **Custom Images**: Enhanced security with minimal attack surface
- **No Privileged Containers**: All services run with minimal privileges
- **Resource Limits**: Memory and CPU constraints prevent resource exhaustion
- **Health Monitoring**: Continuous health checks with automatic restart
- **Secret Management**: Environment-based secret injection

### **Data Protection**
- **Database Encryption**: PostgreSQL with encrypted connections
- **Redis Security**: Password-protected with memory limits
- **Backup Encryption**: Automated encrypted backups (daily, keep 3)
- **Access Control**: Service-specific authentication

## 📊 Operational Excellence

### **Monitoring & Observability**
- **Health Checks**: All services with custom health endpoints
- **Resource Monitoring**: Real-time CPU, memory, disk tracking
- **Log Aggregation**: Centralized logging with rotation
- **Metrics Collection**: Prometheus-based metrics
- **Alert System**: Health-based alerting

### **Backup & Recovery**
- **Automated Backups**: Daily at 2 AM with 3-backup retention
- **Database Dumps**: PostgreSQL and Redis data
- **Volume Backups**: Application data and configurations
- **Point-in-Time Recovery**: Granular restore capabilities
- **Disaster Recovery**: Complete stack restoration

### **Performance Optimization**
- **Memory Management**: Optimized limits with reservations
- **CPU Allocation**: Balanced CPU distribution
- **Disk Optimization**: SSD-optimized configurations
- **Network Tuning**: Internal network optimization
- **Cache Strategy**: Redis-based caching layers

## 🔧 Advanced Operations

### **Custom Image Management**
```bash
# Build specific service
docker build -t production-stack_n8n ./n8n/

# View built images
docker images | grep production-stack

# Clean build cache
docker builder prune
```

### **Scaling Configuration**
```bash
# Scale n8n workers
N8N_WORKER_REPLICAS=4 make deploy

# Scale twenty workers
TWENTY_WORKER_REPLICAS=2 make deploy

# Increase memory limits
# Edit docker-compose.yml memory limits
```

### **Storage Management**
```bash
# MinIO operations
./scripts/minio-client.sh ls                    # List buckets
./scripts/minio-client.sh mb my-bucket          # Create bucket
./scripts/minio-client.sh cp file.txt minio/   # Upload file
./scripts/minio-client.sh policy-set public    # Set policy
```

### **Database Operations**
```bash
# PostgreSQL maintenance
make shell-postgres
# Inside container:
# \l                    # List databases
# \dt                   # List tables
# \q                    # Quit

# Redis operations
docker exec -it production-stack_n8n_redis redis-cli -a $REDIS_PASSWORD
```

## 🚨 Troubleshooting Guide

### **Quick Diagnostics**
```bash
make info            # System information
make health          # Service health status
make resources       # Resource utilization
make logs-error      # Error log analysis
```

### **Common Issues**

**Build Failures**
```bash
# Check build logs
make build 2>&1 | tee build.log
# Clean and rebuild
docker system prune -f && make build
```

**SSL Certificate Problems**
```bash
# Check certificate status
docker logs production-stack_traefik | grep -i acme
# Verify DNS resolution
nslookup orrava.in
```

**Memory Issues**
```bash
# Check memory usage
make memory
free -h
# Clean resources
make clean
```

**Service Connectivity**
```bash
# Network diagnostics
make network
make ports
# Container inspection
docker inspect production-stack_service_name
```

**Database Issues**
```bash
# Check database health
make shell-postgres
# Verify connections
docker logs production-stack_n8n_postgres
docker logs production-stack_twenty_postgres
```

## 📋 System Requirements

### **Minimum Requirements**
- **OS**: Ubuntu 20.04+ / CentOS 8+ / Debian 11+
- **CPU**: 4 cores (8 recommended)
- **RAM**: 8GB (16GB recommended for custom images)
- **Storage**: 100GB SSD (200GB recommended)
- **Network**: 1Gbps connection

### **Software Dependencies**
- **Docker Engine**: 20.10+
- **Docker Compose**: 2.0+
- **Make**: GNU Make 4.0+
- **OpenSSL**: For key generation
- **Git**: For repository management

### **Network Requirements**
- **Ports**: 80, 443 open to internet
- **DNS**: Domain pointing to server IP
- **Firewall**: Configured for Docker networks

## 🔄 Updates & Maintenance

### **Regular Updates**
```bash
# Weekly update routine
make update          # Pull latest images
make backup          # Create backup before update
make clean           # Clean unused resources
```

### **Security Updates**
```bash
# Security audit
make security        # Vulnerability scan
make audit           # Configuration review
make secrets         # Secret exposure check
```

### **Performance Tuning**
```bash
# Resource monitoring
make watch           # Real-time monitoring
make resources       # Resource analysis
# Adjust limits in docker-compose.yml as needed
```

## 🎯 Recent Enhancements

- ✅ **Custom Docker Images** - All services with enhanced functionality
- ✅ **Professional Makefile Interface** - Color-coded management commands
- ✅ **Memory Optimization** - Proper resource limits across all services
- ✅ **Enhanced N8N** - Python packages (pandas, numpy, requests, etc.)
- ✅ **AI Integration** - Complete Ollama + Open WebUI with ML libraries
- ✅ **Automated Backups** - Daily backups with 3-backup retention
- ✅ **Enhanced Security** - Comprehensive security auditing
- ✅ **Real-time Monitoring** - Live resource tracking and alerts

## 📞 Support & Documentation

- **Repository**: [GitHub Repository](https://github.com/indranandjha1993/production-stack)
- **Issues**: Use GitHub Issues for bug reports
- **Documentation**: Complete setup guides in `/docs`
- **Custom Dockerfiles**: See `CUSTOM-DOCKERFILES.md` for details

---

**Enterprise Production Stack** - Built for scale, security, and reliability. Perfect for businesses requiring comprehensive automation, CRM, and AI capabilities with professional-grade infrastructure management and custom-enhanced Docker images.
