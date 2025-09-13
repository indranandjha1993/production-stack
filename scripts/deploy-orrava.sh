#!/bin/bash

set -e

echo "🚀 Deploying Orrava website..."

# Build and deploy Orrava service
docker compose build orrava
docker compose up -d orrava

echo "✅ Orrava website deployed successfully!"
echo "🌐 Available at: https://${DOMAIN_NAME:-orrava.in}"
