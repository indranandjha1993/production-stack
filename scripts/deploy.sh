#!/bin/bash
set -euo pipefail
source .env.global

echo "🚀 Deploying production stack..."

# Deploy in order
echo "📡 Starting Traefik..."
cd traefik && docker compose --env-file ./.env --env-file ../.env.global up -d --remove-orphans
sleep 10

echo "🤖 Starting n8n..."
cd ../n8n && docker compose --env-file ./.env --env-file ../.env.global up -d --remove-orphans
sleep 10

echo "📊 Starting Twenty CRM..."
cd ../twenty && docker compose --env-file ./.env --env-file ../.env.global up -d --remove-orphans

echo "✅ Deployment complete!"
echo "🌐 Services available at:"
echo "- Traefik Dashboard: https://traefik.${DOMAIN_NAME} (admin/secret)"
echo "- n8n: https://n8n.${DOMAIN_NAME}"  
echo "- Twenty CRM: https://crm.${DOMAIN_NAME}"

echo ""
echo "📋 Check status with:"
echo "docker ps -a"
