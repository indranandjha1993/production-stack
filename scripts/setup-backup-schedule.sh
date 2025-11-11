#!/bin/bash
# =============================================================================
# BACKUP SCHEDULER SETUP
# =============================================================================

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

# Load environment
source "$PROJECT_DIR/.env"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${BLUE}⏰ Setting up backup schedule${NC}"

# Check if AUTO_BACKUP is enabled
if [ "${AUTO_BACKUP:-false}" != "true" ]; then
    echo -e "${YELLOW}ℹ️ AUTO_BACKUP is disabled in .env${NC}"
    echo -e "${YELLOW}📝 To enable automatic backups, set AUTO_BACKUP=true${NC}"
    
    # Remove existing backup cron jobs
    crontab -l 2>/dev/null | grep -v "backup" | crontab - 2>/dev/null || true
    echo -e "${GREEN}✅ Removed any existing backup schedules${NC}"
    exit 0
fi

# Get current schedule
SCHEDULE="${BACKUP_SCHEDULE:-0 2 * * *}"
RETENTION="${BACKUP_RETENTION_DAYS:-30}"
MAX_COUNT="${BACKUP_MAX_COUNT:-50}"

echo -e "${YELLOW}Schedule: $SCHEDULE${NC}"
echo -e "${YELLOW}Retention: $RETENTION days${NC}"
echo -e "${YELLOW}Max count: $MAX_COUNT backups${NC}"

# Create cron job
CRON_JOB="$SCHEDULE cd $PROJECT_DIR && $PROJECT_DIR/scripts/backup.sh >> /var/log/backup-system.log 2>&1"

# Remove existing backup cron jobs
crontab -l 2>/dev/null | grep -v "backup" | crontab - 2>/dev/null || true

# Add new cron job
(crontab -l 2>/dev/null; echo "$CRON_JOB") | crontab -

echo -e "${GREEN}✅ Backup schedule configured${NC}"
echo -e "${GREEN}📅 Next backup: $(date -d "$(echo "$SCHEDULE" | awk '{print $2":"$1}') tomorrow" 2>/dev/null || echo "Check cron")${NC}"

# Show current cron jobs
echo -e "\n${BLUE}Current cron jobs:${NC}"
crontab -l | grep -E "(backup|Backup)" || echo "No backup jobs found"
