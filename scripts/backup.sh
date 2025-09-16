#!/bin/bash
set -euo pipefail

# Get script directory and load environment variables
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
source "$PROJECT_DIR/.env"

BACKUP_DIR="$PROJECT_DIR/backups/$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"

echo "🗄️ Starting backup to: $BACKUP_DIR"

# Backup n8n database
echo "Backing up n8n database..."
docker exec ${COMPOSE_PROJECT_NAME}_n8n_postgres pg_dump -U n8n_user n8n_db | gzip > "$BACKUP_DIR/n8n_db.sql.gz"

# Backup Twenty database
echo "Backing up Twenty database..."
docker exec ${COMPOSE_PROJECT_NAME}_twenty_postgres pg_dump -U twenty_user twenty_db | gzip > "$BACKUP_DIR/twenty_db.sql.gz"

# Backup n8n data volume
echo "Backing up n8n data volume..."
docker run --rm -v ${COMPOSE_PROJECT_NAME}_n8n_data:/data -v "$BACKUP_DIR:/backup" alpine tar czf /backup/n8n_data.tar.gz -C /data .

# Backup Twenty data volume
echo "Backing up Twenty data volume..."
docker run --rm -v ${COMPOSE_PROJECT_NAME}_twenty_data:/data -v "$BACKUP_DIR:/backup" alpine tar czf /backup/twenty_data.tar.gz -C /data .

# Backup MinIO data volume
echo "Backing up MinIO data volume..."
docker run --rm -v ${COMPOSE_PROJECT_NAME}_minio_data:/data -v "$BACKUP_DIR:/backup" alpine tar czf /backup/minio_data.tar.gz -C /data .

# Clean old backups (keep last 30 days)
find "$PROJECT_DIR/backups" -type d -name "20*" -mtime +${BACKUP_RETENTION_DAYS:-30} -exec rm -rf {} + 2>/dev/null || true

echo "✅ Backup completed: $BACKUP_DIR"
echo "📊 Backup contents:"
ls -lh "$BACKUP_DIR"
