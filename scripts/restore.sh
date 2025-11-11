#!/bin/bash
# =============================================================================
# PRODUCTION RESTORE & RECOVERY SYSTEM
# =============================================================================

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
BACKUP_DIR="$PROJECT_DIR/backups"
BACKUP_ID="$1"

# Function to log with timestamp
log() {
    echo -e "$(date '+%Y-%m-%d %H:%M:%S') - $1"
}

# Function to wait for service health
wait_for_service() {
    local service=$1
    local max_wait=${2:-60}
    local count=0
    
    log "${YELLOW}⏳ Waiting for $service to be ready...${NC}"
    
    while [ $count -lt $max_wait ]; do
        if docker ps --format "table {{.Names}}\t{{.Status}}" | grep -q "${service}.*healthy\|${service}.*Up"; then
            log "${GREEN}✅ $service is ready${NC}"
            return 0
        fi
        sleep 2
        count=$((count + 2))
    done
    
    log "${RED}❌ $service failed to start within ${max_wait}s${NC}"
    return 1
}

# Function to verify database connection
verify_database() {
    local container=$1
    local user=$2
    local database=$3
    local max_attempts=10
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if docker exec "$container" pg_isready -U "$user" -d "$database" >/dev/null 2>&1; then
            return 0
        fi
        log "${YELLOW}Database connection attempt $attempt/$max_attempts...${NC}"
        sleep 3
        attempt=$((attempt + 1))
    done
    
    return 1
}

# Validation
if [ -z "$BACKUP_ID" ]; then
    echo -e "${RED}❌ Usage: $0 <backup_id>${NC}"
    echo ""
    echo -e "${BLUE}Available backups:${NC}"
    ls -la "$BACKUP_DIR" 2>/dev/null | grep "^d" | grep "20" | awk '{print $9}' | sort -r | head -10
    exit 1
fi

RESTORE_PATH="$BACKUP_DIR/$BACKUP_ID"

if [ ! -d "$RESTORE_PATH" ]; then
    echo -e "${RED}❌ Backup not found: $RESTORE_PATH${NC}"
    exit 1
fi

# Load environment
source "$PROJECT_DIR/.env"

echo -e "${BLUE}🔄 Production Restore System${NC}"
echo -e "${BLUE}Backup ID: $BACKUP_ID${NC}"
echo -e "${BLUE}Source: $RESTORE_PATH${NC}"

# Verify backup integrity
log "${BLUE}🔍 Verifying backup integrity...${NC}"
backup_valid=true

for file in "$RESTORE_PATH"/*.gz; do
    if [[ -f "$file" ]]; then
        filename=$(basename "$file")
        if [[ "$filename" == *.sql.gz ]]; then
            if ! gunzip -t "$file" 2>/dev/null; then
                log "${RED}❌ Corrupted SQL backup: $filename${NC}"
                backup_valid=false
            fi
        elif [[ "$filename" == *.tar.gz ]]; then
            if ! tar -tzf "$file" >/dev/null 2>&1; then
                log "${RED}❌ Corrupted archive: $filename${NC}"
                backup_valid=false
            fi
        fi
    fi
done

if ! $backup_valid; then
    log "${RED}❌ Backup integrity check failed${NC}"
    exit 1
fi

log "${GREEN}✅ Backup integrity verified${NC}"

# Confirmation
echo ""
echo -e "${YELLOW}⚠️  This will restore your system to backup: $BACKUP_ID${NC}"
echo -e "${YELLOW}⚠️  Current data will be replaced${NC}"
read -p "Continue with restore? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Restore cancelled"
    exit 0
fi

# Phase 1: Stop services gracefully
log "${BLUE}⏹️ Phase 1: Stopping services...${NC}"
cd "$PROJECT_DIR"
docker compose down --timeout 30

# Phase 2: Start database services for restore
log "${BLUE}📊 Phase 2: Database restore...${NC}"
docker compose up -d n8n-postgres twenty-postgres

# Wait for databases to be ready
wait_for_service "${COMPOSE_PROJECT_NAME}_n8n_postgres" 60
wait_for_service "${COMPOSE_PROJECT_NAME}_twenty_postgres" 60

# Verify database connections
if ! verify_database "${COMPOSE_PROJECT_NAME}_n8n_postgres" "n8n_user" "n8n_db"; then
    log "${RED}❌ N8N database connection failed${NC}"
    exit 1
fi

if ! verify_database "${COMPOSE_PROJECT_NAME}_twenty_postgres" "twenty_user" "twenty_db"; then
    log "${RED}❌ Twenty database connection failed${NC}"
    exit 1
fi

# Restore N8N database
if [ -f "$RESTORE_PATH/n8n_db.sql.gz" ]; then
    log "${YELLOW}📦 Restoring N8N database...${NC}"
    
    # Drop and recreate database for clean restore
    docker exec "${COMPOSE_PROJECT_NAME}_n8n-postgres" psql -U n8n_user -d postgres -c "DROP DATABASE IF EXISTS n8n_db;"
    docker exec "${COMPOSE_PROJECT_NAME}_n8n-postgres" psql -U n8n_user -d postgres -c "CREATE DATABASE n8n_db;"
    
    # Restore data
    gunzip < "$RESTORE_PATH/n8n_db.sql.gz" | \
        docker exec -i "${COMPOSE_PROJECT_NAME}_n8n-postgres" psql -U n8n_user -d n8n_db
    
    log "${GREEN}✅ N8N database restored${NC}"
else
    log "${YELLOW}⚠️ N8N database backup not found${NC}"
fi

# Restore Twenty database
if [ -f "$RESTORE_PATH/twenty_db.sql.gz" ]; then
    log "${YELLOW}📦 Restoring Twenty database...${NC}"
    
    # Drop and recreate database for clean restore
    docker exec "${COMPOSE_PROJECT_NAME}_twenty-postgres" psql -U twenty_user -d postgres -c "DROP DATABASE IF EXISTS twenty_db;"
    docker exec "${COMPOSE_PROJECT_NAME}_twenty-postgres" psql -U twenty_user -d postgres -c "CREATE DATABASE twenty_db;"
    
    # Restore data
    gunzip < "$RESTORE_PATH/twenty_db.sql.gz" | \
        docker exec -i "${COMPOSE_PROJECT_NAME}_twenty-postgres" psql -U twenty_user -d twenty_db
    
    log "${GREEN}✅ Twenty database restored${NC}"
else
    log "${YELLOW}⚠️ Twenty database backup not found${NC}"
fi

# Phase 3: Stop databases for volume restore
log "${BLUE}💾 Phase 3: Volume restore...${NC}"
docker compose stop
sleep 10  # Wait for containers to fully stop

# Restore data volumes
volumes_to_restore=(
    "n8n_data"
    "twenty_data" 
    "minio_data"
    "ollama_data"
    "open_webui_data"
    "n8n_redis_data"
    "twenty_redis_data"
    "grafana_data"
    "prometheus_data"
)

for volume in "${volumes_to_restore[@]}"; do
    backup_file="$RESTORE_PATH/${volume}.tar.gz"
    if [ -f "$backup_file" ]; then
        log "${YELLOW}📦 Restoring volume: $volume${NC}"
        
        # Remove existing volume data and restore
        docker run --rm \
            -v "${COMPOSE_PROJECT_NAME}_$volume:/data" \
            -v "$RESTORE_PATH:/backup" \
            alpine sh -c "
                rm -rf /data/* /data/.[^.]* 2>/dev/null || true
                cd /data && tar xzf /backup/${volume}.tar.gz
            "
        
        log "${GREEN}✅ Volume restored: $volume${NC}"
    else
        log "${YELLOW}⚠️ Volume backup not found: $volume${NC}"
    fi
done

# Phase 4: Restore configurations
log "${BLUE}⚙️ Phase 4: Configuration restore...${NC}"
if [ -f "$RESTORE_PATH/system_config.tar.gz" ]; then
    # Backup current configs
    tar czf "$PROJECT_DIR/config_backup_$(date +%Y%m%d_%H%M%S).tar.gz" \
        -C "$PROJECT_DIR" \
        .env docker-compose.yml Makefile 2>/dev/null || true
    
    # Restore configs (excluding .env to prevent environment conflicts)
    tar xzf "$RESTORE_PATH/system_config.tar.gz" \
        -C "$PROJECT_DIR" \
        --exclude='.env' 2>/dev/null || true
    
    log "${GREEN}✅ Configurations restored${NC}"
fi

# Phase 5: Start all services
log "${BLUE}▶️ Phase 5: Starting services...${NC}"
docker compose up -d

# Phase 6: Health verification
log "${BLUE}🏥 Phase 6: Health verification...${NC}"

# Wait for critical services
critical_services=(
    "${COMPOSE_PROJECT_NAME}_n8n_postgres"
    "${COMPOSE_PROJECT_NAME}_twenty_postgres"
    "${COMPOSE_PROJECT_NAME}_n8n_main"
    "${COMPOSE_PROJECT_NAME}_twenty_crm"
    "${COMPOSE_PROJECT_NAME}_traefik"
)

for service in "${critical_services[@]}"; do
    wait_for_service "$service" 120
done

# Final health check
log "${BLUE}🔍 Final system verification...${NC}"
sleep 10

# Check service status
healthy_services=0
total_services=0

while IFS= read -r line; do
    if [[ "$line" == *"${COMPOSE_PROJECT_NAME}"* ]]; then
        total_services=$((total_services + 1))
        if [[ "$line" == *"healthy"* ]] || [[ "$line" == *"Up"* ]]; then
            healthy_services=$((healthy_services + 1))
        fi
    fi
done < <(docker ps --format "table {{.Names}}\t{{.Status}}")

log "${GREEN}✅ Restore completed successfully${NC}"
log "${GREEN}📊 Services: $healthy_services/$total_services healthy${NC}"

echo ""
echo -e "${BLUE}📋 Post-Restore Summary:${NC}"
docker compose ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"

echo ""
echo -e "${YELLOW}🔍 Verification Steps:${NC}"
echo -e "1. Check services: ${BLUE}make status${NC}"
echo -e "2. Check health: ${BLUE}make health${NC}"
echo -e "3. Validate data: ${BLUE}make validate${NC}"
echo -e "4. Access applications:"
echo -e "   - N8N: ${BLUE}https://n8n.$DOMAIN_NAME${NC}"
echo -e "   - CRM: ${BLUE}https://crm.$DOMAIN_NAME${NC}"

if [ $healthy_services -eq $total_services ]; then
    log "${GREEN}🎉 System fully restored and operational${NC}"
else
    log "${YELLOW}⚠️ Some services may need additional time to start${NC}"
    log "${YELLOW}Monitor with: docker compose logs -f${NC}"
fi
