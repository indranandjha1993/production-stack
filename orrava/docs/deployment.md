# Deployment Guide

Production deployment guide for the Orrava platform.

## Overview

Orrava is deployed as a Docker container, managed by Docker Compose, with Traefik handling reverse proxy and SSL termination.

## Deployment Architecture

```
Internet
    ↓
Traefik (Port 80/443)
    ↓ (SSL termination)
Docker Network (traefik-network)
    ↓
Orrava Container (Port 3000)
    ↓
Next.js Server
```

## Prerequisites

### Required
- Docker 20.x or higher
- Docker Compose 2.x or higher
- Domain name configured with DNS
- Environment variables configured

### Optional
- CI/CD pipeline (GitHub Actions, GitLab CI)
- Monitoring solution (Prometheus, Grafana)
- Log aggregation (ELK, Loki)

## Docker Configuration

### Dockerfile

Multi-stage build for optimal image size:

```dockerfile
# Stage 1: Dependencies
FROM node:20-alpine AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app
COPY package*.json ./
RUN npm ci

# Stage 2: Builder
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Stage 3: Runner
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
RUN mkdir .next && chown nextjs:nodejs .next
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
ENV PORT=3000
CMD ["node", "server.js"]
```

**Key Features**:
- Multi-stage for small image size
- Non-root user (nextjs:nodejs, UID 1001)
- Standalone output
- Health checks supported

### docker-compose.yml

```yaml
services:
  orrava:
    build:
      context: ./orrava
      dockerfile: Dockerfile
      args:
        NEXT_PUBLIC_VAPI_API_KEY: ${NEXT_PUBLIC_VAPI_API_KEY}
        NEXT_PUBLIC_VAPI_ASSISTANT_ID: ${NEXT_PUBLIC_VAPI_ASSISTANT_ID}
        NEXT_PUBLIC_CHAT_WIDGET_URL: ${NEXT_PUBLIC_CHAT_WIDGET_URL}
        NEXT_PUBLIC_SESSION_KEY: ${NEXT_PUBLIC_SESSION_KEY}
        NEXT_PUBLIC_CALLBACK_REGISTRY: ${NEXT_PUBLIC_CALLBACK_REGISTRY}
        NEXT_PUBLIC_APP_SOURCE: ${NEXT_PUBLIC_APP_SOURCE:-orrava-web}
        NEXT_PUBLIC_APP_VERSION: ${NEXT_PUBLIC_APP_VERSION:-1.0.0}
        NEXT_PUBLIC_TELEGRAM_BOT: ${NEXT_PUBLIC_TELEGRAM_BOT}
        NEXT_PUBLIC_WHATSAPP_NUMBER: ${NEXT_PUBLIC_WHATSAPP_NUMBER}
        NEXT_PUBLIC_CONTACT_EMAIL: ${NEXT_PUBLIC_CONTACT_EMAIL}
        NEXT_PUBLIC_API_DOCS_URL: ${NEXT_PUBLIC_API_DOCS_URL}

    container_name: ${COMPOSE_PROJECT_NAME}_orrava
    restart: unless-stopped
    networks:
      - traefik-network

    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.orrava.rule=Host(`${DOMAIN_NAME}`)"
      - "traefik.http.routers.orrava.entrypoints=websecure"
      - "traefik.http.routers.orrava.tls=true"
      - "traefik.http.routers.orrava.tls.certresolver=letsencrypt"
      - "traefik.http.routers.orrava.priority=2000"
      - "traefik.http.services.orrava.loadbalancer.server.port=3000"

      # Security headers
      - "traefik.http.middlewares.orrava-headers.headers.customResponseHeaders.X-Frame-Options=DENY"
      - "traefik.http.middlewares.orrava-headers.headers.customResponseHeaders.X-Content-Type-Options=nosniff"

      # No-cache headers
      - "traefik.http.middlewares.orrava-nocache.headers.customResponseHeaders.Cache-Control=no-cache, no-store, must-revalidate"
      - "traefik.http.middlewares.orrava-nocache.headers.customResponseHeaders.Pragma=no-cache"
      - "traefik.http.middlewares.orrava-nocache.headers.customResponseHeaders.Expires=0"

      - "traefik.http.routers.orrava.middlewares=orrava-headers,orrava-nocache,compress"

    healthcheck:
      test: ["CMD", "wget", "--quiet", "--tries=1", "--spider", "http://0.0.0.0:3000"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s

networks:
  traefik-network:
    external: true
```

## Deployment Methods

### Method 1: Docker Compose (Recommended)

**Initial Deployment**:

```bash
# 1. Navigate to project root
cd /path/to/production-stack

# 2. Ensure environment variables are set
cat .env | grep ORRAVA

# 3. Build and start
docker-compose up -d orrava

# 4. Check logs
docker logs -f production-stack_orrava

# 5. Verify health
docker inspect production-stack_orrava --format='{{.State.Health.Status}}'
```

**Updates**:

```bash
# Pull latest code
git pull origin main

# Rebuild and restart
docker-compose up -d --build orrava

# Or use Makefile
make restart-orrava
```

### Method 2: Manual Docker Build

```bash
# Build image
docker build -t orrava:latest \
  --build-arg NEXT_PUBLIC_VAPI_API_KEY=$VAPI_KEY \
  --build-arg NEXT_PUBLIC_VAPI_ASSISTANT_ID=$VAPI_ASSISTANT \
  # ... other args
  ./orrava

# Run container
docker run -d \
  --name orrava \
  --restart unless-stopped \
  --network traefik-network \
  -p 3000:3000 \
  orrava:latest
```

### Method 3: CI/CD Pipeline

**GitHub Actions Example**:

```yaml
name: Deploy Orrava

on:
  push:
    branches: [main]
    paths:
      - 'orrava/**'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_KEY }}
          script: |
            cd /path/to/production-stack
            git pull origin main
            make restart-orrava
```

## Environment Configuration

### Production Environment Variables

Create `/path/to/production-stack/.env`:

```bash
# Domain
DOMAIN_NAME=orrava.example.com
COMPOSE_PROJECT_NAME=production-stack

# VAPI (Production)
NEXT_PUBLIC_VAPI_API_KEY=sk_live_prod_...
NEXT_PUBLIC_VAPI_ASSISTANT_ID=asst_prod_...

# Chat Widget
NEXT_PUBLIC_CHAT_WIDGET_URL=https://chat.example.com/widget.js
NEXT_PUBLIC_SESSION_KEY=prod_session_v1
NEXT_PUBLIC_CALLBACK_REGISTRY=orravaCallbacks

# App Config
NEXT_PUBLIC_APP_SOURCE=orrava-web
NEXT_PUBLIC_APP_VERSION=1.2.0

# Communication Channels
NEXT_PUBLIC_TELEGRAM_BOT=orrava_bot
NEXT_PUBLIC_WHATSAPP_NUMBER=+15551234567
NEXT_PUBLIC_CONTACT_EMAIL=contact@example.com
NEXT_PUBLIC_API_DOCS_URL=https://docs.example.com/api
```

**Security**:
- Never commit `.env` to version control
- Use secrets management (Vault, AWS Secrets Manager)
- Rotate keys regularly

## Health Checks

### Docker Health Check

Configured in `docker-compose.yml`:

```yaml
healthcheck:
  test: ["CMD", "wget", "--quiet", "--tries=1", "--spider", "http://0.0.0.0:3000"]
  interval: 30s
  timeout: 10s
  retries: 3
  start_period: 40s
```

**Check Status**:

```bash
# Container health
docker inspect orrava --format='{{.State.Health.Status}}'

# Should return: healthy

# View health check logs
docker inspect orrava --format='{{json .State.Health}}' | jq
```

### Application Health

**Manual Check**:

```bash
# From server
curl http://localhost:3000

# From external
curl https://orrava.example.com
```

### Monitoring Health

**Uptime Monitoring** (UptimeRobot, StatusCake):
- Monitor `https://orrava.example.com`
- Check interval: 5 minutes
- Alert on failures

**Container Monitoring**:
```bash
# Watch container status
watch docker ps | grep orrava

# Resource usage
docker stats production-stack_orrava
```

## Scaling

### Horizontal Scaling

```yaml
# docker-compose.yml
services:
  orrava:
    deploy:
      replicas: 3

    labels:
      - "traefik.http.services.orrava.loadbalancer.sticky.cookie=true"
```

**Considerations**:
- Orrava is stateless - scales easily
- VAPI connections are client-side
- No shared state between instances

### Vertical Scaling

```yaml
# docker-compose.yml
services:
  orrava:
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 1G
        reservations:
          cpus: '0.5'
          memory: 512M
```

## Backup & Recovery

### Configuration Backup

```bash
# Backup environment variables
cp .env .env.backup.$(date +%Y%m%d)

# Backup docker-compose config
cp docker-compose.yml docker-compose.yml.backup
```

### Recovery

```bash
# Restore from backup
cp .env.backup.20250118 .env

# Rebuild and restart
docker-compose up -d --build orrava
```

### Disaster Recovery

1. **New server setup**:
   - Install Docker & Docker Compose
   - Clone repository
   - Restore `.env` from backup

2. **DNS update**:
   - Point domain to new server IP

3. **Deploy**:
   ```bash
   docker-compose up -d orrava
   ```

## SSL/TLS Configuration

Handled automatically by Traefik with Let's Encrypt:

```yaml
labels:
  - "traefik.http.routers.orrava.tls=true"
  - "traefik.http.routers.orrava.tls.certresolver=letsencrypt"
```

**Certificate Renewal**:
- Automatic renewal by Traefik
- Stored in Traefik volume
- No manual intervention needed

## Security Hardening

### Container Security

```bash
# Run as non-root (already configured)
USER nextjs

# Read-only filesystem (optional)
docker run --read-only orrava

# Limit capabilities
docker run --cap-drop=ALL orrava
```

### Network Security

```bash
# Firewall rules (UFW example)
ufw allow 80/tcp
ufw allow 443/tcp
ufw deny 3000/tcp  # Block direct container access
```

### Updates

```bash
# Update base image
docker pull node:20-alpine

# Rebuild
docker-compose build --no-cache orrava

# Restart
docker-compose up -d orrava
```

## Troubleshooting Deployment

### Build Fails

**Issue**: Environment variables missing

```bash
# Check build args
docker-compose config | grep NEXT_PUBLIC

# Verify .env file
cat .env | grep NEXT_PUBLIC
```

**Issue**: Out of disk space

```bash
# Clean up
docker system prune -a

# Check space
df -h
```

### Container Won't Start

**Check logs**:
```bash
docker logs production-stack_orrava

# Common issues:
# - Port 3000 in use
# - Missing env vars
# - Invalid configuration
```

**Fix port conflict**:
```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>
```

### Health Check Failing

**Debug**:
```bash
# Enter container
docker exec -it production-stack_orrava sh

# Test health endpoint
wget -O- http://localhost:3000

# Check Next.js is running
ps aux | grep node
```

### SSL Issues

**Check Traefik logs**:
```bash
docker logs traefik | grep orrava
```

**Verify certificate**:
```bash
curl -vI https://orrava.example.com 2>&1 | grep "SSL connection"
```

## Rollback Strategy

### Quick Rollback

```bash
# Stop current version
docker-compose stop orrava

# Find previous image
docker images | grep orrava

# Tag and use previous version
docker tag orrava:old production-stack-orrava:latest

# Start
docker-compose up -d orrava
```

### Git-based Rollback

```bash
# Find previous commit
git log --oneline | head -5

# Checkout previous version
git checkout <commit-hash>

# Rebuild and deploy
make restart-orrava

# Return to main if needed
git checkout main
```

## Performance Optimization

### Caching

```yaml
# nginx caching (optional)
labels:
  - "traefik.http.middlewares.cache.plugin.cache.maxTTL=3600"
```

### CDN Integration

For static assets, consider:
- Cloudflare
- AWS CloudFront
- Fastly

### Compression

Already enabled via Traefik:
```yaml
labels:
  - "traefik.http.routers.orrava.middlewares=compress"
```

## Related Documentation

- [Environment Variables](environment-variables.md)
- [Architecture](architecture.md)
- [Security](security.md)
- [Troubleshooting](troubleshooting.md)
