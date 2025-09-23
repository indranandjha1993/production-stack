#!/bin/bash

# =============================================================================
# PRODUCTION STACK RESTORE SCRIPT
# =============================================================================

set -e

BACKUP_DIR="./backups"
BACKUP_NAME="$1"

if [ -z "$BACKUP_NAME" ]; then
    echo "❌ Usage: $0 <backup_name>"
    echo "Available backups:"
    ls -la "$BACKUP_DIR" 2>/dev/null || echo "No backups found"
    exit 1
fi

RESTORE_PATH="$BACKUP_DIR/$BACKUP_NAME"

if [ ! -d "$RESTORE_PATH" ]; then
    echo "❌ Backup not found: $RESTORE_PATH"
    exit 1
fi

echo "🔄 Restoring from backup: $BACKUP_NAME"

# Stop services
echo "⏹️ Stopping services..."
docker compose down

# Restore n8n database
if [ -f "$RESTORE_PATH/n8n_db.sql.gz" ]; then
    echo "📦 Restoring n8n database..."
    docker compose up -d n8n-postgres
    sleep 10
    gunzip < "$RESTORE_PATH/n8n_db.sql.gz" | \
        docker exec -i production-stack_n8n_postgres psql -U n8n_user -d n8n_db
fi

# Restore Twenty database
if [ -f "$RESTORE_PATH/twenty_db.sql.gz" ]; then
    echo "📦 Restoring Twenty database..."
    docker compose up -d twenty-postgres
    sleep 10
    gunzip < "$RESTORE_PATH/twenty_db.sql.gz" | \
        docker exec -i production-stack_twenty_postgres psql -U twenty_user -d twenty_db
fi

# Start all services
echo "▶️ Starting all services..."
docker compose up -d

echo "✅ Restore complete!"
