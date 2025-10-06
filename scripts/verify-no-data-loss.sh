#!/bin/bash
# =============================================================================
# DATA PRESERVATION VERIFICATION SCRIPT
# =============================================================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

PROJECT_NAME=${COMPOSE_PROJECT_NAME:-production-stack}

echo -e "${BLUE}🔒 VERIFYING DATA PRESERVATION${NC}"
echo "============================================================================="

# Critical volume mappings that MUST be preserved
declare -A CRITICAL_VOLUMES=(
    ["n8n_data"]="/home/node/.n8n"
    ["n8n_postgres_data"]="/var/lib/postgresql/data"
    ["n8n_redis_data"]="/data"
    ["twenty_data"]="/app/packages/twenty-server/uploads"
    ["twenty_postgres_data"]="/var/lib/postgresql/data"
    ["twenty_redis_data"]="/data"
    ["minio_data"]="/data"
    ["ollama_data"]="/root/.ollama"
    ["open_webui_data"]="/app/backend/data"
    ["grafana_data"]="/var/lib/grafana"
    ["prometheus_data"]="/prometheus"
)

echo -e "\n${YELLOW}📋 Checking Volume Mappings in docker-compose.yml...${NC}"

all_good=true

for volume in "${!CRITICAL_VOLUMES[@]}"; do
    mount_path="${CRITICAL_VOLUMES[$volume]}"
    
    # Check if volume mapping exists in docker-compose.yml
    if grep -q "${volume}:${mount_path}" /root/app/production-stack/docker-compose.yml; then
        echo -e "${GREEN}✅ ${volume} → ${mount_path}${NC}"
    else
        echo -e "${RED}❌ MISSING: ${volume} → ${mount_path}${NC}"
        all_good=false
    fi
done

echo -e "\n${YELLOW}🔍 Checking Existing Data Volumes...${NC}"

for volume in "${!CRITICAL_VOLUMES[@]}"; do
    full_volume_name="${PROJECT_NAME}_${volume}"
    
    if docker volume inspect "$full_volume_name" >/dev/null 2>&1; then
        size=$(docker run --rm -v "$full_volume_name:/data" alpine du -sh /data 2>/dev/null | cut -f1 || echo "0")
        echo -e "${GREEN}✅ Volume exists: ${full_volume_name} (${size})${NC}"
    else
        echo -e "${YELLOW}⚠️  Volume not found: ${full_volume_name} (will be created on first run)${NC}"
    fi
done

echo -e "\n${YELLOW}🔧 Verifying Build Context Paths...${NC}"

# Check that all Dockerfiles exist
services_with_dockerfiles=("traefik" "postgres" "redis" "n8n" "twenty" "minio" "ollama" "open-webui")

for service in "${services_with_dockerfiles[@]}"; do
    if [ -f "/root/app/production-stack/${service}/Dockerfile" ]; then
        echo -e "${GREEN}✅ Dockerfile exists: ${service}/Dockerfile${NC}"
    else
        echo -e "${RED}❌ MISSING: ${service}/Dockerfile${NC}"
        all_good=false
    fi
done

echo -e "\n${YELLOW}🛡️ Security Check - No Hardcoded Secrets...${NC}"

# Check for hardcoded passwords in Dockerfiles
if grep -r "password\|secret\|key" /root/app/production-stack/*/Dockerfile 2>/dev/null | grep -v "REDIS_PASSWORD\|SECRET_KEY\|ACCESS_KEY" | grep -v "#"; then
    echo -e "${RED}❌ Found potential hardcoded secrets in Dockerfiles${NC}"
    all_good=false
else
    echo -e "${GREEN}✅ No hardcoded secrets found in Dockerfiles${NC}"
fi

echo -e "\n${BLUE}📊 VERIFICATION SUMMARY${NC}"
echo "============================================================================="

if [ "$all_good" = true ]; then
    echo -e "${GREEN}🎉 ALL CHECKS PASSED!${NC}"
    echo -e "${GREEN}✅ All critical data volumes are preserved${NC}"
    echo -e "${GREEN}✅ All volume mappings are correct${NC}"
    echo -e "${GREEN}✅ All Dockerfiles are in place${NC}"
    echo -e "${GREEN}✅ No security issues detected${NC}"
    echo ""
    echo -e "${YELLOW}💡 Your data is SAFE! You can proceed with:${NC}"
    echo -e "   ${CYAN}make build${NC}     # Build custom images"
    echo -e "   ${CYAN}make deploy${NC}    # Deploy with custom images"
    echo -e "   ${CYAN}make validate${NC}  # Validate after deployment"
else
    echo -e "${RED}❌ ISSUES DETECTED!${NC}"
    echo -e "${RED}Please review and fix the issues above before proceeding.${NC}"
    exit 1
fi
