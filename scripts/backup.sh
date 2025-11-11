#!/bin/bash
# =============================================================================
# PRODUCTION BACKUP & RECOVERY MANAGEMENT SYSTEM
# =============================================================================

set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Get script directory and load environment variables
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
source "$PROJECT_DIR/.env"

BACKUP_TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="$PROJECT_DIR/backups/$BACKUP_TIMESTAMP"
METADATA_FILE="$BACKUP_DIR/backup_manifest.json"

mkdir -p "$BACKUP_DIR"

echo -e "${BLUE}🗄️ Production Backup System - $BACKUP_TIMESTAMP${NC}"

# Function to log with timestamp
log() {
    echo -e "$(date '+%Y-%m-%d %H:%M:%S') - $1"
}

# Function to check service health
check_service_health() {
    local service=$1
    # Convert service name to actual container name format
    local container_name="${COMPOSE_PROJECT_NAME}_${service//-/_}"
    if docker ps --format "table {{.Names}}\t{{.Status}}" | grep -q "${container_name}.*healthy\|${container_name}.*Up"; then
        return 0
    else
        return 1
    fi
}

# Function to backup database with verification
backup_database() {
    local container=$1
    local user=$2
    local database=$3
    local output_file=$4
    
    log "${YELLOW}📦 Database backup: $database${NC}"
    
    # Create backup with connection timeout
    timeout 300 docker exec "$container" pg_dump -U "$user" "$database" --no-password | gzip > "$output_file"
    
    # Verify backup integrity
    if gunzip -t "$output_file" 2>/dev/null; then
        local size=$(du -h "$output_file" | cut -f1)
        log "${GREEN}✅ Database verified: $database ($size)${NC}"
        return 0
    else
        log "${RED}❌ Database backup failed: $database${NC}"
        return 1
    fi
}

# Function to backup volume with verification
backup_volume() {
    local volume=$1
    local output_file=$2
    local description=$3
    
    log "${YELLOW}📦 Volume backup: $description${NC}"
    
    # Create backup with timeout
    timeout 600 docker run --rm \
        -v "$volume:/data:ro" \
        -v "$BACKUP_DIR:/backup" \
        alpine tar czf "/backup/$(basename "$output_file")" -C /data .
    
    # Verify backup integrity
    if tar -tzf "$output_file" >/dev/null 2>&1; then
        local size=$(du -h "$output_file" | cut -f1)
        log "${GREEN}✅ Volume verified: $description ($size)${NC}"
        return 0
    else
        log "${RED}❌ Volume backup failed: $description${NC}"
        return 1
    fi
}

# Create backup manifest
create_manifest() {
    cat > "$METADATA_FILE" << EOF
{
  "backup_id": "$BACKUP_TIMESTAMP",
  "created_at": "$(date -Iseconds)",
  "backup_type": "complete",
  "system_info": {
    "hostname": "$(hostname)",
    "docker_version": "$(docker --version | cut -d' ' -f3 | tr -d ',')",
    "compose_version": "$(docker compose version --short)"
  },
  "application": {
    "domain": "$DOMAIN_NAME",
    "project": "$COMPOSE_PROJECT_NAME",
    "environment": "$ENVIRONMENT"
  },
  "components": {
    "databases": ["n8n_db", "twenty_db"],
    "volumes": [
      "n8n_data", "n8n_postgres_data", "n8n_redis_data",
      "twenty_data", "twenty_postgres_data", "twenty_redis_data", 
      "minio_data", "ollama_data", "open_webui_data",
      "grafana_data", "prometheus_data"
    ],
    "configurations": ["docker-compose.yml", ".env", "traefik", "monitoring"]
  },
  "restore_order": [
    "stop_services",
    "restore_databases", 
    "restore_volumes",
    "restore_configs",
    "start_services",
    "verify_health"
  ]
}
EOF
}

# Pre-backup health check
log "${BLUE}🔍 System health verification...${NC}"
backup_ready=true

for service in n8n_postgres twenty_postgres; do
    if ! check_service_health "$service"; then
        log "${RED}❌ Critical service down: $service${NC}"
        backup_ready=false
    fi
done

if ! $backup_ready; then
    log "${RED}❌ System not ready for backup${NC}"
    exit 1
fi

# Create manifest
create_manifest

# Backup critical databases
log "${BLUE}📊 Database backup phase...${NC}"
backup_database "${COMPOSE_PROJECT_NAME}_n8n_postgres" "n8n_user" "n8n_db" "$BACKUP_DIR/n8n_db.sql.gz"
backup_database "${COMPOSE_PROJECT_NAME}_twenty_postgres" "twenty_user" "twenty_db" "$BACKUP_DIR/twenty_db.sql.gz"

# Backup application data
log "${BLUE}💾 Application data backup...${NC}"
backup_volume "${COMPOSE_PROJECT_NAME}_n8n_data" "$BACKUP_DIR/n8n_data.tar.gz" "N8N Data"
backup_volume "${COMPOSE_PROJECT_NAME}_twenty_data" "$BACKUP_DIR/twenty_data.tar.gz" "Twenty Data"
backup_volume "${COMPOSE_PROJECT_NAME}_minio_data" "$BACKUP_DIR/minio_data.tar.gz" "Storage Data"
backup_volume "${COMPOSE_PROJECT_NAME}_ollama_data" "$BACKUP_DIR/ollama_data.tar.gz" "AI Models"
backup_volume "${COMPOSE_PROJECT_NAME}_open_webui_data" "$BACKUP_DIR/open_webui_data.tar.gz" "WebUI Data"

# Backup cache and session data
log "${BLUE}🔴 Cache backup...${NC}"
backup_volume "${COMPOSE_PROJECT_NAME}_n8n_redis_data" "$BACKUP_DIR/n8n_redis_data.tar.gz" "N8N Cache"
backup_volume "${COMPOSE_PROJECT_NAME}_twenty_redis_data" "$BACKUP_DIR/twenty_redis_data.tar.gz" "Twenty Cache"

# Backup monitoring data
log "${BLUE}📈 Monitoring backup...${NC}"
backup_volume "${COMPOSE_PROJECT_NAME}_grafana_data" "$BACKUP_DIR/grafana_data.tar.gz" "Grafana" || true
backup_volume "${COMPOSE_PROJECT_NAME}_prometheus_data" "$BACKUP_DIR/prometheus_data.tar.gz" "Prometheus" || true

# Backup configurations
log "${BLUE}⚙️ Configuration backup...${NC}"
tar czf "$BACKUP_DIR/system_config.tar.gz" \
    -C "$PROJECT_DIR" \
    .env \
    docker-compose.yml \
    Makefile \
    traefik/ \
    n8n/ \
    twenty/ \
    postgres/ \
    redis/ \
    minio/ \
    ollama/ \
    open-webui/ \
    monitoring/ \
    scripts/ \
    2>/dev/null || true

# Create restore script
cat > "$BACKUP_DIR/restore.sh" << 'EOF'
#!/bin/bash
# Auto-generated restore script
set -e

BACKUP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$(dirname "$BACKUP_DIR")")"

echo "🔄 Starting restore from: $(basename "$BACKUP_DIR")"

# Stop services
echo "⏹️ Stopping services..."
cd "$PROJECT_DIR" && docker compose down

# Restore databases
echo "📊 Restoring databases..."
docker compose up -d n8n-postgres twenty-postgres
sleep 15

if [ -f "$BACKUP_DIR/n8n_db.sql.gz" ]; then
    echo "Restoring N8N database..."
    gunzip < "$BACKUP_DIR/n8n_db.sql.gz" | \
        docker exec -i production-stack_n8n-postgres psql -U n8n_user -d n8n_db
fi

if [ -f "$BACKUP_DIR/twenty_db.sql.gz" ]; then
    echo "Restoring Twenty database..."
    gunzip < "$BACKUP_DIR/twenty_db.sql.gz" | \
        docker exec -i production-stack_twenty-postgres psql -U twenty_user -d twenty_db
fi

# Stop databases for volume restore
docker compose stop n8n-postgres twenty-postgres

# Restore volumes
echo "💾 Restoring volumes..."
for volume_backup in "$BACKUP_DIR"/*_data.tar.gz; do
    if [ -f "$volume_backup" ]; then
        volume_name=$(basename "$volume_backup" .tar.gz)
        echo "Restoring volume: $volume_name"
        docker run --rm \
            -v "production-stack_$volume_name:/data" \
            -v "$BACKUP_DIR:/backup" \
            alpine sh -c "cd /data && tar xzf /backup/$(basename "$volume_backup")"
    fi
done

# Start all services
echo "▶️ Starting services..."
docker compose up -d

# Wait for health checks
echo "🏥 Waiting for services to be healthy..."
sleep 30

echo "✅ Restore completed!"
echo "🔍 Check service status: make status"
EOF

chmod +x "$BACKUP_DIR/restore.sh"

# Create verification report
{
    echo "# Backup Verification Report"
    echo "Backup ID: $BACKUP_TIMESTAMP"
    echo "Created: $(date)"
    echo "System: $(hostname)"
    echo ""
    echo "## Backup Contents:"
    ls -lh "$BACKUP_DIR"
    echo ""
    echo "## Integrity Status:"
    for file in "$BACKUP_DIR"/*.gz; do
        if [[ -f "$file" ]]; then
            filename=$(basename "$file")
            if [[ "$filename" == *.sql.gz ]]; then
                if gunzip -t "$file" 2>/dev/null; then
                    echo "✅ $filename - Valid SQL backup"
                else
                    echo "❌ $filename - Corrupted SQL backup"
                fi
            elif [[ "$filename" == *.tar.gz ]]; then
                if tar -tzf "$file" >/dev/null 2>&1; then
                    echo "✅ $filename - Valid archive"
                else
                    echo "❌ $filename - Corrupted archive"
                fi
            fi
        fi
    done
    echo ""
    echo "## Restore Instructions:"
    echo "1. Run: ./restore.sh"
    echo "2. Or: cd $PROJECT_DIR && ./scripts/restore-complete.sh $BACKUP_TIMESTAMP"
} > "$BACKUP_DIR/verification.txt"

# Cleanup old backups with configurable retention (only if AUTO_BACKUP is enabled)
if [ "${AUTO_BACKUP:-false}" = "true" ]; then
    log "${BLUE}🧹 Cleanup old backups...${NC}"

    # Cleanup by days (default: 30 days)
    if [ -n "${BACKUP_RETENTION_DAYS:-}" ] && [ "${BACKUP_RETENTION_DAYS}" -gt 0 ]; then
        find "$PROJECT_DIR/backups" -type d -name "20*" -mtime +${BACKUP_RETENTION_DAYS} -exec rm -rf {} + 2>/dev/null || true
        log "${GREEN}✅ Cleaned backups older than ${BACKUP_RETENTION_DAYS} days${NC}"
    fi

    # Cleanup by count (keep only N most recent)
    if [ -n "${BACKUP_MAX_COUNT:-}" ] && [ "${BACKUP_MAX_COUNT}" -gt 0 ]; then
        backup_count=$(ls -1d "$PROJECT_DIR/backups"/20* 2>/dev/null | wc -l)
        if [ "$backup_count" -gt "${BACKUP_MAX_COUNT}" ]; then
            excess=$((backup_count - BACKUP_MAX_COUNT))
            ls -1d "$PROJECT_DIR/backups"/20* 2>/dev/null | sort | head -n "$excess" | xargs rm -rf
            log "${GREEN}✅ Kept only ${BACKUP_MAX_COUNT} most recent backups${NC}"
        fi
    fi
else
    log "${YELLOW}ℹ️ AUTO_BACKUP disabled - keeping all backups${NC}"
fi

# Final summary
total_size=$(du -sh "$BACKUP_DIR" | cut -f1)
log "${GREEN}✅ Backup completed successfully${NC}"
log "${GREEN}📁 Location: $BACKUP_DIR${NC}"
log "${GREEN}📊 Size: $total_size${NC}"

echo ""
echo -e "${BLUE}📋 Backup Summary:${NC}"
ls -lh "$BACKUP_DIR"

echo ""
echo -e "${YELLOW}🔄 Restore Options:${NC}"
echo -e "   Quick: ${BLUE}cd $BACKUP_DIR && ./restore.sh${NC}"
echo -e "   Full:  ${BLUE}./scripts/restore-complete.sh $BACKUP_TIMESTAMP${NC}"
