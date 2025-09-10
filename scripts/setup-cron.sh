#!/bin/bash
set -euo pipefail

# Setup automated backups via cron
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKUP_SCRIPT="$SCRIPT_DIR/backup.sh"

echo "🕐 Setting up automated backups..."

# Add cron job for daily backups at 2 AM
(crontab -l 2>/dev/null; echo "0 2 * * * cd $(dirname $SCRIPT_DIR) && $BACKUP_SCRIPT >> /var/log/docker-backup.log 2>&1") | crontab -

echo "✅ Cron job added for daily backups at 2 AM"
echo "📝 Logs will be written to /var/log/docker-backup.log"
echo "🔍 View current cron jobs: crontab -l"
