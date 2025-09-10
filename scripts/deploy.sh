#!/bin/bash
set -euo pipefail
source .env.global

echo "🚀 Deploying production stack..."
docker network create ${TRAEFIK_NETWORK} || true

docker compose \
  -f traefik/docker-compose.yml \
  -f n8n/docker-compose.yml \
  -f twenty/docker-compose.yml \
  --env-file .env.global \
  --env-file traefik/.env \
  --env-file n8n/.env \
  --env-file twenty/.env \
  up -d --remove-orphans

echo "✅ Deployment complete!"
echo "🌐 Services available at:"
echo "- Traefik Dashboard: https://traefik.${DOMAIN_NAME} (admin/secret)"
echo "- n8n: https://n8n.${DOMAIN_NAME}"  
echo "- Twenty CRM: https://crm.${DOMAIN_NAME}"

echo ""
echo "📋 Check status with:"
echo "docker ps -a"
