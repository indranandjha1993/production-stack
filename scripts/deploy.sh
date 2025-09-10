#!/bin/bash
set -euo pipefail

cd "$(dirname "$0")/.."

echo "🚀 Deploying production stack..."
docker network create traefik-network || true

docker compose up -d --remove-orphans

echo "✅ Deployment complete!"
echo "🌐 Services available at:"
echo "- Traefik Dashboard: https://traefik.srv1002308.hstgr.cloud (admin/secret)"
echo "- n8n: https://n8n.srv1002308.hstgr.cloud"  
echo "- Twenty CRM: https://crm.srv1002308.hstgr.cloud"
