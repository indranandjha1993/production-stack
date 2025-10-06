#!/bin/bash
# =============================================================================
# DATA VALIDATION SCRIPT
# =============================================================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

PROJECT_NAME=${COMPOSE_PROJECT_NAME:-production-stack}

echo -e "${BLUE}🔍 Validating Data Integrity for ${PROJECT_NAME}${NC}"
echo "============================================================================="

# Function to check volume exists and has data
check_volume() {
    local volume_name=$1
    local description=$2
    
    echo -e "\n${YELLOW}📦 Checking ${description}...${NC}"
    
    if docker volume inspect "${volume_name}" >/dev/null 2>&1; then
        local size=$(docker run --rm -v "${volume_name}:/data" alpine du -sh /data 2>/dev/null | cut -f1 || echo "0")
        echo -e "${GREEN}✅ Volume exists: ${volume_name} (${size})${NC}"
        return 0
    else
        echo -e "${RED}❌ Volume missing: ${volume_name}${NC}"
        return 1
    fi
}

# Function to check container data directory
check_container_data() {
    local container_name=$1
    local data_path=$2
    local description=$3
    
    echo -e "\n${YELLOW}🐳 Checking ${description} in ${container_name}...${NC}"
    
    if docker ps -q -f name="${container_name}" | grep -q .; then
        if docker exec "${container_name}" test -d "${data_path}" 2>/dev/null; then
            local size=$(docker exec "${container_name}" du -sh "${data_path}" 2>/dev/null | cut -f1 || echo "0")
            echo -e "${GREEN}✅ Data directory exists: ${data_path} (${size})${NC}"
            return 0
        else
            echo -e "${RED}❌ Data directory missing: ${data_path}${NC}"
            return 1
        fi
    else
        echo -e "${YELLOW}⚠️  Container not running: ${container_name}${NC}"
        return 1
    fi
}

# Check critical data volumes
echo -e "\n${BLUE}📊 Checking Data Volumes...${NC}"

check_volume "${PROJECT_NAME}_n8n_data" "N8N Application Data"
check_volume "${PROJECT_NAME}_n8n_postgres_data" "N8N Database Data"
check_volume "${PROJECT_NAME}_n8n_redis_data" "N8N Redis Data"
check_volume "${PROJECT_NAME}_twenty_data" "Twenty CRM Data"
check_volume "${PROJECT_NAME}_twenty_postgres_data" "Twenty Database Data"
check_volume "${PROJECT_NAME}_twenty_redis_data" "Twenty Redis Data"
check_volume "${PROJECT_NAME}_minio_data" "MinIO Storage Data"
check_volume "${PROJECT_NAME}_ollama_data" "Ollama AI Models"
check_volume "${PROJECT_NAME}_open_webui_data" "Open WebUI Data"
check_volume "${PROJECT_NAME}_grafana_data" "Grafana Data"
check_volume "${PROJECT_NAME}_prometheus_data" "Prometheus Data"

# Check container data directories (if containers are running)
echo -e "\n${BLUE}🐳 Checking Container Data Directories...${NC}"

check_container_data "${PROJECT_NAME}_n8n_main" "/home/node/.n8n" "N8N Configuration"
check_container_data "${PROJECT_NAME}_twenty_crm" "/app/packages/twenty-server/uploads" "Twenty Uploads"
check_container_data "${PROJECT_NAME}_minio" "/data" "MinIO Data"
check_container_data "${PROJECT_NAME}_ollama" "/root/.ollama" "Ollama Models"
check_container_data "${PROJECT_NAME}_open_webui" "/app/backend/data" "Open WebUI Data"

# Check database connectivity
echo -e "\n${BLUE}🗄️  Checking Database Connectivity...${NC}"

# N8N Database
if docker ps -q -f name="${PROJECT_NAME}_n8n_postgres" | grep -q .; then
    if docker exec "${PROJECT_NAME}_n8n_postgres" pg_isready -U n8n_user >/dev/null 2>&1; then
        echo -e "${GREEN}✅ N8N Database is accessible${NC}"
    else
        echo -e "${RED}❌ N8N Database connection failed${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  N8N Database container not running${NC}"
fi

# Twenty Database
if docker ps -q -f name="${PROJECT_NAME}_twenty_postgres" | grep -q .; then
    if docker exec "${PROJECT_NAME}_twenty_postgres" pg_isready -U twenty_user >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Twenty Database is accessible${NC}"
    else
        echo -e "${RED}❌ Twenty Database connection failed${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  Twenty Database container not running${NC}"
fi

# Check Redis connectivity
echo -e "\n${BLUE}🔴 Checking Redis Connectivity...${NC}"

# N8N Redis
if docker ps -q -f name="${PROJECT_NAME}_n8n_redis" | grep -q .; then
    if docker exec "${PROJECT_NAME}_n8n_redis" redis-cli ping >/dev/null 2>&1; then
        echo -e "${GREEN}✅ N8N Redis is accessible${NC}"
    else
        echo -e "${RED}❌ N8N Redis connection failed${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  N8N Redis container not running${NC}"
fi

# Twenty Redis
if docker ps -q -f name="${PROJECT_NAME}_twenty_redis" | grep -q .; then
    if docker exec "${PROJECT_NAME}_twenty_redis" redis-cli ping >/dev/null 2>&1; then
        echo -e "${GREEN}✅ Twenty Redis is accessible${NC}"
    else
        echo -e "${RED}❌ Twenty Redis connection failed${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  Twenty Redis container not running${NC}"
fi

# Check service health
echo -e "\n${BLUE}🏥 Checking Service Health...${NC}"

# Get health status from docker compose
docker compose ps --format "table {{.Name}}\t{{.Status}}" | while read -r line; do
    if echo "$line" | grep -q "healthy"; then
        service_name=$(echo "$line" | awk '{print $1}')
        echo -e "${GREEN}✅ ${service_name} is healthy${NC}"
    elif echo "$line" | grep -q "unhealthy"; then
        service_name=$(echo "$line" | awk '{print $1}')
        echo -e "${RED}❌ ${service_name} is unhealthy${NC}"
    elif echo "$line" | grep -q "starting"; then
        service_name=$(echo "$line" | awk '{print $1}')
        echo -e "${YELLOW}⏳ ${service_name} is starting${NC}"
    fi
done

# Summary
echo -e "\n${BLUE}📋 Validation Summary${NC}"
echo "============================================================================="

# Count volumes
total_volumes=$(docker volume ls -q | grep -c "${PROJECT_NAME}" || echo "0")
echo -e "${CYAN}Total Data Volumes: ${total_volumes}${NC}"

# Count running containers
running_containers=$(docker ps -q -f name="${PROJECT_NAME}" | wc -l)
echo -e "${CYAN}Running Containers: ${running_containers}${NC}"

# Disk usage
echo -e "\n${YELLOW}💾 Disk Usage by Service:${NC}"
docker system df --format "table {{.Type}}\t{{.TotalCount}}\t{{.Size}}\t{{.Reclaimable}}"

echo -e "\n${GREEN}🎉 Data validation complete!${NC}"
echo -e "${YELLOW}💡 Note: All data volumes are preserved during image rebuilds${NC}"
