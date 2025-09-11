#!/bin/bash
set -euo pipefail

# Setup automated backups via cron
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKUP_SCRIPT="$SCRIPT_DIR/backup.sh"

# Load environment variables
source "$(dirname $SCRIPT_DIR)/.env"

echo "🕐 Setting up automated backups..."

# Add cron job using BACKUP_SCHEDULE from .env
(crontab -l 2>/dev/null; echo "$BACKUP_SCHEDULE cd $(dirname $SCRIPT_DIR) && $BACKUP_SCRIPT >> /var/log/docker-backup.log 2>&1") | crontab -

echo "✅ Cron job added with schedule: $BACKUP_SCHEDULE"
echo "📝 Logs will be written to /var/log/docker-backup.log"
echo "🔍 View current cron jobs: crontab -l"
