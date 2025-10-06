#!/bin/bash
# Check which .env variables are used vs defined

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

echo -e "${YELLOW}📋 Environment Variables Usage Check${NC}"
echo "=============================================="

# Get variables used in docker-compose.yml
used_vars=$(grep -o '\${[^}]*}' docker-compose.yml | sed 's/\${//g' | sed 's/}//g' | sed 's/:.*//g' | sort | uniq)

# Get variables defined in .env
defined_vars=$(grep -v '^#' .env | grep '=' | cut -d'=' -f1 | sort)

echo -e "\n${GREEN}✅ Used in docker-compose.yml:${NC}"
echo "$used_vars"

echo -e "\n${YELLOW}⚠️  Defined in .env but not used:${NC}"
for var in $defined_vars; do
    if ! echo "$used_vars" | grep -q "^$var$"; then
        echo "$var"
    fi
done

echo -e "\n${RED}❌ Used but not defined in .env:${NC}"
for var in $used_vars; do
    if ! echo "$defined_vars" | grep -q "^$var$"; then
        echo "$var"
    fi
done
