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

### **Resource Allocation**
| Service | Memory Limit | Current Usage | CPU Limit |
|---------|-------------|---------------|-----------|
| Twenty CRM | 1.5GB | 500MB (33%) | 1.0 CPU |
| Open WebUI | 1GB | 753MB (74%) | 1.0 CPU |
| n8n Main | 1GB | 225MB (22%) | 1.0 CPU |
| n8n Workers | 512MB each | 145MB (28%) | 0.5 CPU |
| Ollama AI | 4GB | 83MB (2%) | - |
| PostgreSQL | 512MB each | 37MB (7%) | 0.5 CPU |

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

### 3. **Deploy Stack**
```bash
# Using elegant Makefile interface
make deploy

# Traditional method
./scripts/deploy.sh
```

### 4. **Verify Deployment**
```bash
make status    # Check all services
make health    # Health verification
make memory    # Resource usage
```

## 🎯 Management Interface

### **Makefile Commands** (Recommended)

**🚀 Deployment & Control**
```bash
make deploy          # Full deployment with health checks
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

**🔧 Maintenance & Operations**
```bash
make update          # Update all services
make backup          # Create full backup
make restore BACKUP=date  # Restore from backup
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
```

### **Service Customization**
- **Subdomains**: `N8N_SUBDOMAIN`, `TWENTY_SUBDOMAIN`, `TRAEFIK_SUBDOMAIN`
- **Versions**: `N8N_VERSION`, `TWENTY_VERSION`, `TRAEFIK_VERSION`
- **Features**: `IS_SIGN_UP_DISABLED`, `SUPPORT_CHAT_ENABLED`, `TELEMETRY_ENABLED`
- **Workers**: `N8N_WORKER_REPLICAS` (default: 2)

## 🛡️ Security Architecture

### **Network Security**
- **SSL/TLS**: Automatic Let's Encrypt certificates with auto-renewal
- **HTTPS Enforcement**: Strict HTTPS with HSTS headers
- **Rate Limiting**: 100 req/min with 200 burst capacity
- **Network Isolation**: Internal networks for database communication
- **Security Headers**: XSS, CSRF, content-type protection

### **Container Security**
- **No Privileged Containers**: All services run with minimal privileges
- **Resource Limits**: Memory and CPU constraints prevent resource exhaustion
- **Health Monitoring**: Continuous health checks with automatic restart
- **Secret Management**: Environment-based secret injection

### **Data Protection**
- **Database Encryption**: PostgreSQL with encrypted connections
- **Redis Security**: Password-protected with memory limits
- **Backup Encryption**: Automated encrypted backups
- **Access Control**: Service-specific authentication

## 📊 Operational Excellence

### **Monitoring & Observability**
- **Health Checks**: All services with custom health endpoints
- **Resource Monitoring**: Real-time CPU, memory, disk tracking
- **Log Aggregation**: Centralized logging with rotation
- **Metrics Collection**: Prometheus-based metrics
- **Alert System**: Health-based alerting

### **Backup & Recovery**
- **Automated Backups**: Daily at 2 AM with 30-day retention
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

### **Scaling Configuration**
```bash
# Scale n8n workers
N8N_WORKER_REPLICAS=4 make deploy

# Increase memory limits
# Edit docker-compose.yml memory limits

# Database scaling
# Configure read replicas in environment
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
- **RAM**: 8GB (16GB recommended)
- **Storage**: 50GB SSD (100GB recommended)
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

- ✅ **Professional Makefile Interface** - Color-coded management commands
- ✅ **Memory Optimization** - Proper resource limits across all services
- ✅ **Emergency Swap** - 2GB swap memory for high-load scenarios
- ✅ **Disk Management** - Automated cleanup and monitoring
- ✅ **AI Integration** - Complete Ollama + Open WebUI setup
- ✅ **Enhanced Security** - Comprehensive security auditing
- ✅ **Real-time Monitoring** - Live resource tracking and alerts

## 📞 Support & Documentation

- **Repository**: [GitHub Repository](https://github.com/indranandjha1993/production-stack)
- **Issues**: Use GitHub Issues for bug reports
- **Documentation**: Complete setup guides in `/docs`
- **Community**: Join our Discord for support

---

**Enterprise Production Stack** - Built for scale, security, and reliability. Perfect for businesses requiring comprehensive automation, CRM, and AI capabilities with professional-grade infrastructure management.
