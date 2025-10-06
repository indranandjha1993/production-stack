#!/bin/bash
# =============================================================================
# BACKUP CONFIGURATION MANAGER
# =============================================================================

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
ENV_FILE="$PROJECT_DIR/.env"

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

show_config() {
    echo -e "${BLUE}📋 Current Backup Configuration${NC}"
    echo "=================================="
    
    if [ -f "$ENV_FILE" ]; then
        echo -e "${YELLOW}Retention Days:${NC} $(grep "^BACKUP_RETENTION_DAYS=" "$ENV_FILE" | cut -d'=' -f2 || echo "30 (default)")"
        echo -e "${YELLOW}Schedule:${NC} $(grep "^BACKUP_SCHEDULE=" "$ENV_FILE" | cut -d'=' -f2 | tr -d '"' || echo "0 2 * * * (default)")"
        echo -e "${YELLOW}Max Count:${NC} $(grep "^BACKUP_MAX_COUNT=" "$ENV_FILE" | cut -d'=' -f2 || echo "50 (default)")"
    else
        echo -e "${RED}❌ .env file not found${NC}"
        exit 1
    fi
    
    echo ""
    echo -e "${BLUE}📊 Current Backups:${NC}"
    backup_count=$(ls -1d "$PROJECT_DIR/backups"/20* 2>/dev/null | wc -l || echo "0")
    echo -e "${YELLOW}Total backups:${NC} $backup_count"
    
    if [ "$backup_count" -gt 0 ]; then
        oldest=$(ls -1d "$PROJECT_DIR/backups"/20* 2>/dev/null | head -1 | xargs basename)
        newest=$(ls -1d "$PROJECT_DIR/backups"/20* 2>/dev/null | tail -1 | xargs basename)
        echo -e "${YELLOW}Oldest:${NC} $oldest"
        echo -e "${YELLOW}Newest:${NC} $newest"
    fi
}

update_config() {
    local key=$1
    local value=$2
    
    if grep -q "^${key}=" "$ENV_FILE"; then
        sed -i "s/^${key}=.*/${key}=${value}/" "$ENV_FILE"
    else
        echo "${key}=${value}" >> "$ENV_FILE"
    fi
    
    echo -e "${GREEN}✅ Updated ${key}=${value}${NC}"
}

case "${1:-show}" in
    "show"|"")
        show_config
        ;;
    "retention")
        if [ -z "$2" ]; then
            echo -e "${RED}❌ Usage: $0 retention <days>${NC}"
            exit 1
        fi
        update_config "BACKUP_RETENTION_DAYS" "$2"
        ;;
    "schedule")
        if [ -z "$2" ]; then
            echo -e "${RED}❌ Usage: $0 schedule \"<cron_expression>\"${NC}"
            echo -e "${YELLOW}Examples:${NC}"
            echo '  "0 2 * * *"    # Daily at 2 AM'
            echo '  "0 */6 * * *"  # Every 6 hours'
            echo '  "0 2 * * 0"    # Weekly on Sunday at 2 AM'
            exit 1
        fi
        update_config "BACKUP_SCHEDULE" "\"$2\""
        ;;
    "maxcount")
        if [ -z "$2" ]; then
            echo -e "${RED}❌ Usage: $0 maxcount <number>${NC}"
            exit 1
        fi
        update_config "BACKUP_MAX_COUNT" "$2"
        ;;
    *)
        echo -e "${BLUE}Backup Configuration Manager${NC}"
        echo "Usage: $0 [command] [value]"
        echo ""
        echo "Commands:"
        echo "  show                    Show current configuration"
        echo "  retention <days>        Set retention period in days"
        echo "  schedule \"<cron>\"       Set backup schedule (cron format)"
        echo "  maxcount <number>       Set maximum number of backups to keep"
        echo ""
        echo "Examples:"
        echo "  $0 retention 15"
        echo "  $0 schedule \"0 3 * * *\""
        echo "  $0 maxcount 25"
        ;;
esac
