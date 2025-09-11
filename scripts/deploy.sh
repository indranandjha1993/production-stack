#!/bin/bash

# =============================================================================
# PRODUCTION STACK DEPLOYMENT SCRIPT
# =============================================================================

set -euo pipefail

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log() { echo -e "${BLUE}[$(date +'%H:%M:%S')]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1" >&2; }
success() { echo -e "${GREEN}[SUCCESS]${NC} $1"; }
warning() { echo -e "${YELLOW}[WARNING]${NC} $1"; }

# Change to project root
cd "$(dirname "$0")/.."

# Check environment files
ENV_FILES=(".env.global" ".env.database" ".env.traefik" ".env.n8n" ".env.twenty")
for env_file in "${ENV_FILES[@]}"; do
    if [[ ! -f "$env_file" ]]; then
        error "Environment file $env_file not found."
        exit 1
    fi
done

log "Starting production stack deployment..."

# Create external network
NETWORK_NAME=$(grep "TRAEFIK_NETWORK=" .env.global | cut -d'=' -f2)
docker network create "$NETWORK_NAME" || true
success "Network $NETWORK_NAME ready"

# Deploy services
log "Deploying services..."
docker compose up -d --remove-orphans

# Wait for health checks
log "Waiting for services to start..."
sleep 15

# Display URLs
DOMAIN=$(grep "DOMAIN_NAME=" .env.global | cut -d'=' -f2)
success "Deployment complete!"
echo ""
echo "🌐 Services available at:"
echo "   • Traefik Dashboard: https://traefik.$DOMAIN (admin/secret)"
echo "   • n8n Automation:    https://n8n.$DOMAIN"
echo "   • Twenty CRM:        https://crm.$DOMAIN"
echo ""
log "Check logs with: docker compose logs -f"
