# =============================================================================
# PRODUCTION STACK MANAGEMENT
# =============================================================================
.PHONY: help deploy status logs backup restore clean monitor security update

# Default target
.DEFAULT_GOAL := help

# Colors for output
RED := \033[31m
GREEN := \033[32m
YELLOW := \033[33m
BLUE := \033[34m
MAGENTA := \033[35m
CYAN := \033[36m
WHITE := \033[37m
RESET := \033[0m

# Project variables
PROJECT_NAME := production-stack
COMPOSE_FILE := docker-compose.yml
ENV_FILE := .env

# =============================================================================
# HELP & INFO
# =============================================================================
help: ## Show this help message
	@echo "$(CYAN)Production Stack Management$(RESET)"
	@echo "$(YELLOW)Usage: make [target] [PULL=true]$(RESET)"
	@echo ""
	@echo "$(GREEN)🚀 DEPLOYMENT$(RESET)"
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## .*🚀/ {printf "  $(CYAN)%-15s$(RESET) %s\n", $$1, $$2}' $(MAKEFILE_LIST)
	@echo ""
	@echo "$(GREEN)🔄 SERVICE RESTARTS$(RESET)"
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## .*🔄/ {printf "  $(CYAN)%-15s$(RESET) %s\n", $$1, $$2}' $(MAKEFILE_LIST)
	@echo ""
	@echo "$(GREEN)📊 MONITORING$(RESET)"
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## .*📊/ {printf "  $(CYAN)%-15s$(RESET) %s\n", $$1, $$2}' $(MAKEFILE_LIST)
	@echo ""
	@echo "$(GREEN)🔧 MAINTENANCE$(RESET)"
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## .*🔧/ {printf "  $(CYAN)%-15s$(RESET) %s\n", $$1, $$2}' $(MAKEFILE_LIST)
	@echo ""
	@echo "$(GREEN)🛡️ SECURITY$(RESET)"
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## .*🛡️/ {printf "  $(CYAN)%-15s$(RESET) %s\n", $$1, $$2}' $(MAKEFILE_LIST)
	@echo ""
	@echo "$(YELLOW)Examples:$(RESET)"
	@echo "  make restart-n8n              # Restart n8n with current images"
	@echo "  make restart-n8n PULL=true    # Restart n8n with latest images"
	@echo "  make restart-crm PULL=true    # Restart CRM with latest images"

info: ## 📊 Show system information
	@echo "$(CYAN)=== SYSTEM INFO ===$(RESET)"
	@echo "$(YELLOW)Host:$(RESET) $$(hostname)"
	@echo "$(YELLOW)Uptime:$(RESET) $$(uptime -p)"
	@echo "$(YELLOW)Memory:$(RESET) $$(free -h | grep Mem | awk '{print $$3 "/" $$2 " (" $$3/$$2*100 "%)"}' | cut -d'(' -f1)"
	@echo "$(YELLOW)Disk:$(RESET) $$(df -h / | tail -1 | awk '{print $$3 "/" $$2 " (" $$5 ")"}')"
	@echo "$(YELLOW)Docker:$(RESET) $$(docker --version | cut -d' ' -f3 | tr -d ',')"

# =============================================================================
# DEPLOYMENT
# =============================================================================
deploy: ## 🚀 Deploy all services
	@echo "$(GREEN)🚀 Deploying production stack...$(RESET)"
	@docker compose pull
	@docker compose up -d
	@echo "$(GREEN)✅ Deployment complete!$(RESET)"
	@make status

start: ## 🚀 Start all services
	@echo "$(GREEN)▶️ Starting services...$(RESET)"
	@docker compose start
	@make status

stop: ## 🚀 Stop all services
	@echo "$(YELLOW)⏹️ Stopping services...$(RESET)"
	@docker compose stop

restart: ## 🚀 Restart all services
	@echo "$(YELLOW)🔄 Restarting services...$(RESET)"
	@docker compose restart
	@make status

down: ## 🚀 Stop and remove containers
	@echo "$(RED)⬇️ Taking down services...$(RESET)"
	@docker compose down

# =============================================================================
# MONITORING
# =============================================================================
status: ## 📊 Show service status
	@echo "$(CYAN)=== SERVICE STATUS ===$(RESET)"
	@docker compose ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}"

health: ## 📊 Check service health
	@echo "$(CYAN)=== HEALTH CHECK ===$(RESET)"
	@docker compose ps --format "table {{.Name}}\t{{.Status}}" | grep -E "(healthy|unhealthy|starting)"

memory: ## 📊 Show memory usage
	@echo "$(CYAN)=== MEMORY USAGE ===$(RESET)"
	@docker stats --no-stream --format "table {{.Name}}\t{{.MemUsage}}\t{{.MemPerc}}" | grep $(PROJECT_NAME) | sort -k3 -hr

resources: ## 📊 Show resource usage
	@echo "$(CYAN)=== RESOURCE USAGE ===$(RESET)"
	@docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}" | grep $(PROJECT_NAME)

disk: ## 📊 Show disk usage
	@echo "$(CYAN)=== DISK USAGE ===$(RESET)"
	@docker system df
	@echo ""
	@echo "$(YELLOW)Volume Usage:$(RESET)"
	@docker volume ls | grep $(PROJECT_NAME) | while read driver name; do \
		size=$$(docker run --rm -v $$name:/data alpine du -sh /data 2>/dev/null | cut -f1 || echo "N/A"); \
		printf "%-40s %s\n" "$$name" "$$size"; \
	done

top: ## 📊 Show top processes in containers
	@echo "$(CYAN)=== CONTAINER PROCESSES ===$(RESET)"
	@docker compose top

# =============================================================================
# LOGS
# =============================================================================
logs: ## 📊 Show all logs (last 100 lines)
	@docker compose logs --tail=100 -f

logs-error: ## 📊 Show error logs only
	@docker compose logs --tail=100 | grep -i error

logs-n8n: ## 📊 Show n8n logs
	@docker compose logs -f n8n

logs-twenty: ## 📊 Show Twenty CRM logs
	@docker compose logs -f twenty

logs-traefik: ## 📊 Show Traefik logs
	@docker compose logs -f traefik

# =============================================================================
# MAINTENANCE
# =============================================================================
update: ## 🔧 Update all services
	@echo "$(YELLOW)🔄 Updating services...$(RESET)"
	@docker compose pull
	@docker compose up -d
	@make clean
	@echo "$(GREEN)✅ Update complete!$(RESET)"

backup: ## 🔧 Create backup
	@echo "$(YELLOW)💾 Creating backup...$(RESET)"
	@./scripts/backup.sh
	@echo "$(GREEN)✅ Backup complete!$(RESET)"

restore: ## 🔧 Restore from backup (usage: make restore BACKUP=20240923_140000)
	@if [ -z "$(BACKUP)" ]; then \
		echo "$(RED)❌ Please specify backup: make restore BACKUP=20240923_140000$(RESET)"; \
		exit 1; \
	fi
	@echo "$(YELLOW)🔄 Restoring from backup $(BACKUP)...$(RESET)"
	@./scripts/restore.sh $(BACKUP)

clean: ## 🔧 Clean unused Docker resources
	@echo "$(YELLOW)🧹 Cleaning unused resources...$(RESET)"
	@docker system prune -f
	@docker volume prune -f
	@echo "$(GREEN)✅ Cleanup complete!$(RESET)"

clean-all: ## 🔧 Clean all unused Docker resources (including images)
	@echo "$(RED)🧹 Deep cleaning all unused resources...$(RESET)"
	@docker system prune -af
	@docker volume prune -f
	@echo "$(GREEN)✅ Deep cleanup complete!$(RESET)"

# =============================================================================
# SECURITY
# =============================================================================
security: ## 🛡️ Run security checks
	@echo "$(CYAN)=== SECURITY SCAN ===$(RESET)"
	@echo "$(YELLOW)Checking for vulnerabilities...$(RESET)"
	@docker scout quickview 2>/dev/null || echo "Docker Scout not available"
	@echo "$(YELLOW)Checking container security...$(RESET)"
	@docker compose ps --format "table {{.Name}}\t{{.Status}}" | grep -v "healthy" | grep -v "STATUS" || echo "All containers healthy"

audit: ## 🛡️ Audit system configuration
	@echo "$(CYAN)=== SYSTEM AUDIT ===$(RESET)"
	@echo "$(YELLOW)Docker daemon security:$(RESET)"
	@docker version --format '{{.Server.Version}}'
	@echo "$(YELLOW)Container privileges:$(RESET)"
	@docker compose config | grep -E "(privileged|user|cap_add)" || echo "No elevated privileges found"

secrets: ## 🛡️ Check for exposed secrets
	@echo "$(CYAN)=== SECRETS CHECK ===$(RESET)"
	@echo "$(YELLOW)Checking environment file...$(RESET)"
	@if [ -f $(ENV_FILE) ]; then \
		grep -E "(PASSWORD|SECRET|KEY)" $(ENV_FILE) | wc -l | xargs echo "Found secrets:"; \
	else \
		echo "No .env file found"; \
	fi

# =============================================================================
# INDIVIDUAL SERVICE RESTARTS
# =============================================================================
restart-n8n: ## 🔄 Restart n8n stack (main + workers) [PULL=true for latest images]
	@echo "$(YELLOW)🔄 Restarting n8n stack...$(RESET)"
	@if [ "$(PULL)" = "true" ]; then \
		echo "$(CYAN)📥 Pulling latest images...$(RESET)"; \
		docker compose pull n8n; \
	fi
	@docker compose up -d --build --force-recreate n8n n8n-worker
	@echo "$(GREEN)✅ n8n stack restarted!$(RESET)"

restart-crm: ## 🔄 Restart Twenty CRM stack (main + workers) [PULL=true for latest images]
	@echo "$(YELLOW)🔄 Restarting Twenty CRM stack...$(RESET)"
	@if [ "$(PULL)" = "true" ]; then \
		echo "$(CYAN)📥 Pulling latest images...$(RESET)"; \
		docker compose pull twenty; \
	fi
	@docker compose up -d --build --force-recreate twenty twenty-worker
	@echo "$(GREEN)✅ Twenty CRM stack restarted!$(RESET)"

restart-n8n-db: ## 🔄 Restart n8n PostgreSQL [PULL=true for latest images]
	@echo "$(YELLOW)🔄 Restarting n8n PostgreSQL...$(RESET)"
	@if [ "$(PULL)" = "true" ]; then \
		echo "$(CYAN)📥 Pulling latest images...$(RESET)"; \
		docker compose pull n8n-postgres; \
	fi
	@docker compose up -d --force-recreate n8n-postgres
	@echo "$(GREEN)✅ n8n PostgreSQL restarted!$(RESET)"

restart-crm-db: ## 🔄 Restart Twenty CRM PostgreSQL [PULL=true for latest images]
	@echo "$(YELLOW)🔄 Restarting Twenty CRM PostgreSQL...$(RESET)"
	@if [ "$(PULL)" = "true" ]; then \
		echo "$(CYAN)📥 Pulling latest images...$(RESET)"; \
		docker compose pull twenty-postgres; \
	fi
	@docker compose up -d --force-recreate twenty-postgres
	@echo "$(GREEN)✅ Twenty CRM PostgreSQL restarted!$(RESET)"

restart-traefik: ## 🔄 Restart Traefik proxy [PULL=true for latest images]
	@echo "$(YELLOW)🔄 Restarting Traefik...$(RESET)"
	@if [ "$(PULL)" = "true" ]; then \
		echo "$(CYAN)📥 Pulling latest images...$(RESET)"; \
		docker compose pull traefik; \
	fi
	@docker compose up -d --force-recreate traefik
	@echo "$(GREEN)✅ Traefik restarted!$(RESET)"

restart-storage: ## 🔄 Restart MinIO storage [PULL=true for latest images]
	@echo "$(YELLOW)🔄 Restarting MinIO storage...$(RESET)"
	@if [ "$(PULL)" = "true" ]; then \
		echo "$(CYAN)📥 Pulling latest images...$(RESET)"; \
		docker compose pull minio; \
	fi
	@docker compose up -d --force-recreate minio
	@echo "$(GREEN)✅ MinIO storage restarted!$(RESET)"

restart-ai: ## 🔄 Restart AI stack (Ollama + WebUI) [PULL=true for latest images]
	@echo "$(YELLOW)🔄 Restarting AI stack...$(RESET)"
	@if [ "$(PULL)" = "true" ]; then \
		echo "$(CYAN)📥 Pulling latest images...$(RESET)"; \
		docker compose pull ollama open-webui; \
	fi
	@docker compose up -d --build --force-recreate ollama open-webui
	@echo "$(GREEN)✅ AI stack restarted!$(RESET)"

restart-monitoring: ## 🔄 Restart monitoring stack [PULL=true for latest images]
	@echo "$(YELLOW)🔄 Restarting monitoring stack...$(RESET)"
	@if [ "$(PULL)" = "true" ]; then \
		echo "$(CYAN)📥 Pulling latest images...$(RESET)"; \
		docker compose pull cadvisor prometheus grafana node-exporter postgres-exporter redis-exporter; \
	fi
	@docker compose up -d --force-recreate cadvisor prometheus grafana node-exporter postgres-exporter redis-exporter
	@echo "$(GREEN)✅ Monitoring stack restarted!$(RESET)"

restart-redis: ## 🔄 Restart Redis instances [PULL=true for latest images]
	@echo "$(YELLOW)🔄 Restarting Redis instances...$(RESET)"
	@if [ "$(PULL)" = "true" ]; then \
		echo "$(CYAN)📥 Pulling latest images...$(RESET)"; \
		docker compose pull n8n-redis twenty-redis; \
	fi
	@docker compose up -d --force-recreate n8n-redis twenty-redis
	@echo "$(GREEN)✅ Redis instances restarted!$(RESET)"

restart-orrava: ## 🔄 Restart Orrava platform [PULL=true for latest images]
	@echo "$(YELLOW)🔄 Restarting Orrava platform...$(RESET)"
	@if [ "$(PULL)" = "true" ]; then \
		echo "$(CYAN)📥 Pulling latest images...$(RESET)"; \
		docker compose pull orrava; \
	fi
	@docker compose up -d --build --force-recreate orrava
	@echo "$(GREEN)✅ Orrava platform restarted!$(RESET)"

# =============================================================================
# DEVELOPMENT
# =============================================================================
shell-n8n: ## 🔧 Open shell in n8n container
	@docker compose exec n8n /bin/sh

shell-twenty: ## 🔧 Open shell in Twenty CRM container
	@docker compose exec twenty /bin/sh

shell-postgres: ## 🔧 Open PostgreSQL shell
	@docker compose exec n8n-postgres psql -U n8n_user -d n8n_db

# =============================================================================
# NETWORK
# =============================================================================
network: ## 📊 Show network information
	@echo "$(CYAN)=== NETWORK INFO ===$(RESET)"
	@docker network ls | grep $(PROJECT_NAME)
	@echo ""
	@echo "$(YELLOW)Service URLs:$(RESET)"
	@echo "Traefik: https://traefik.$$(grep DOMAIN_NAME .env | cut -d'=' -f2)"
	@echo "n8n: https://n8n.$$(grep DOMAIN_NAME .env | cut -d'=' -f2)"
	@echo "Twenty CRM: https://crm.$$(grep DOMAIN_NAME .env | cut -d'=' -f2)"

ports: ## 📊 Show exposed ports
	@echo "$(CYAN)=== EXPOSED PORTS ===$(RESET)"
	@docker compose ps --format "table {{.Name}}\t{{.Ports}}" | grep -v "PORTS"

# =============================================================================
# QUICK ACTIONS
# =============================================================================
quick-status: ## 📊 Quick status check
	@echo "$(GREEN)Services:$(RESET) $$(docker compose ps --services | wc -l) total"
	@echo "$(GREEN)Running:$(RESET) $$(docker compose ps | grep -c "Up")"
	@echo "$(GREEN)Memory:$(RESET) $$(docker stats --no-stream --format "{{.MemUsage}}" | grep -o '[0-9.]*GiB' | head -1)"
	@echo "$(GREEN)Uptime:$(RESET) $$(docker compose ps --format "{{.Status}}" | head -1 | grep -o 'Up.*')"

watch: ## 📊 Watch resource usage (Ctrl+C to stop)
	@watch -n 2 'make quick-status && echo "" && docker stats --no-stream | head -10'
