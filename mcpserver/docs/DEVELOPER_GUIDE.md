# MCP Conversation Logger - Developer Guide

Technical documentation for developers working on the MCP Conversation Logger.

## 🏗️ Architecture Overview

### Design Principles
- **Clean Architecture**: Separation of concerns with clear boundaries
- **Dependency Injection**: Loose coupling between components
- **Repository Pattern**: Data access abstraction
- **Service Layer**: Business logic encapsulation

### Component Structure
```
src/
├── config.py              # Configuration management
├── models.py              # Pydantic data models
├── database/
│   ├── client.py          # Database connection management
│   └── repositories.py    # Data access layer
├── services/
│   └── conversation_service.py  # Business logic
└── mcp/
    ├── server.py          # MCP server setup & routing
    ├── tools.py           # MCP tool implementations
    └── resources.py       # MCP resource providers
```

## 🚀 Development Setup

### Prerequisites
- Python 3.13+
- uv (Python package manager)
- Docker & Docker Compose
- Supabase account

### Local Development
```bash
# Clone repository
git clone <repo-url>
cd mcpserver

# Install dependencies
uv sync

# Set up environment
cp .env.example .env
# Edit .env with your Supabase credentials

# Run locally
uv run python main.py

# Run tests
uv run pytest

# Format code
uv run black src/
uv run ruff check src/
```

### Docker Development
```bash
# Build image
docker build -t mcp-server .

# Run container
docker run -p 8000:8000 --env-file .env mcp-server

# Development with volume mount
docker run -p 8000:8000 -v $(pwd)/src:/app/src --env-file .env mcp-server
```

## 🔧 Core Components

### 1. Configuration (config.py)
Centralized configuration management using environment variables.

```python
class Config:
    # MCP Server settings
    MCP_AUTH_TOKEN: str = os.getenv("MCP_AUTH_TOKEN", "default-token")
    MCP_PORT: int = int(os.getenv("MCP_PORT", "8000"))
    
    # Supabase settings
    SUPABASE_URL: Optional[str] = os.getenv("SUPABASE_URL")
    SUPABASE_SERVICE_KEY: Optional[str] = os.getenv("SUPABASE_SERVICE_KEY")
    
    @classmethod
    def validate(cls) -> None:
        """Validate required configuration"""
        required = ["SUPABASE_URL", "SUPABASE_SERVICE_KEY"]
        missing = [key for key in required if not getattr(cls, key)]
        if missing:
            raise ValueError(f"Missing required config: {missing}")
```

### 2. Data Models (models.py)
Pydantic models for type safety and validation.

```python
class ConversationCreate(BaseModel):
    user_id: str = Field(..., description="User identifier")
    agent_id: Optional[str] = Field(None, description="Agent identifier")
    title: Optional[str] = Field(None, description="Conversation title")
    metadata: Dict[str, Any] = Field(default_factory=dict)

class ConversationMessage(BaseModel):
    role: str = Field(..., description="Message role: user, assistant, or system")
    content: str = Field(..., description="Message content")
    metadata: Dict[str, Any] = Field(default_factory=dict)
```

### 3. Database Layer

#### Client (database/client.py)
Manages Supabase connection and schema setup.

```python
class DatabaseClient:
    def __init__(self):
        self.client: Optional[Client] = None
    
    async def initialize(self) -> None:
        """Initialize database connection"""
        Config.validate()
        self.client = create_client(
            Config.SUPABASE_URL,
            Config.SUPABASE_SERVICE_KEY
        )
        await self._ensure_schema()
    
    @property
    def supabase(self) -> Client:
        """Get Supabase client"""
        if not self.client:
            raise RuntimeError("Database not initialized")
        return self.client
```

#### Repositories (database/repositories.py)
Data access layer with CRUD operations.

```python
class ConversationRepository:
    def __init__(self, db_client: DatabaseClient):
        self.db = db_client
    
    async def create_conversation(self, data: ConversationCreate) -> Dict[str, Any]:
        """Create new conversation"""
        result = self.db.supabase.table("conversations").insert({
            "user_id": data.user_id,
            "agent_id": data.agent_id,
            "title": data.title,
            "metadata": data.metadata
        }).execute()
        return result.data[0] if result.data else {}
```

### 4. Service Layer (services/conversation_service.py)
Business logic and orchestration.

```python
class ConversationService:
    def __init__(self, conversation_repo: ConversationRepository, message_repo: MessageRepository):
        self.conversation_repo = conversation_repo
        self.message_repo = message_repo
    
    async def log_interaction(
        self, 
        conversation_id: str, 
        user_message: str, 
        assistant_response: str, 
        metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """Log a complete user-assistant interaction"""
        # Add user message
        user_msg = ConversationMessage(
            role="user",
            content=user_message,
            metadata={**metadata, "type": "user_input"}
        )
        await self.message_repo.add_message(conversation_id, user_msg)
        
        # Add assistant response
        assistant_msg = ConversationMessage(
            role="assistant",
            content=assistant_response,
            metadata={**metadata, "type": "assistant_response"}
        )
        result = await self.message_repo.add_message(conversation_id, assistant_msg)
        
        # Update conversation timestamp
        await self.conversation_repo.update_conversation_timestamp(conversation_id)
        
        return result
```

### 5. MCP Layer

#### Server (mcp/server.py)
FastMCP server setup with authentication and routing.

```python
class MCPServer:
    def __init__(self):
        self.db_client = DatabaseClient()
        self.conversation_repo = ConversationRepository(self.db_client)
        self.message_repo = MessageRepository(self.db_client)
        self.conversation_service = ConversationService(self.conversation_repo, self.message_repo)
        self.tools = ConversationTools(self.conversation_service)
        self.mcp = self._create_server()
    
    def _create_server(self) -> FastMCP:
        """Create and configure FastMCP server"""
        # Authentication
        auth = StaticTokenVerifier(tokens={
            Config.MCP_AUTH_TOKEN: {
                "client_id": "mcp-client",
                "scopes": ["read", "write"]
            }
        })
        
        # Server with lifespan management
        mcp = FastMCP(
            name="ConversationLogger",
            instructions="MCP server for conversation logging",
            auth=auth,
            lifespan=self._lifespan
        )
        
        self._register_tools(mcp)
        self._register_resources(mcp)
        self._register_routes(mcp)
        
        return mcp
```

#### Tools (mcp/tools.py)
MCP tool implementations.

```python
class ConversationTools:
    def __init__(self, conversation_service: ConversationService):
        self.service = conversation_service
    
    async def create_conversation(
        self,
        user_id: str,
        agent_id: Optional[str] = None,
        title: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None,
        ctx: Optional[Context] = None
    ) -> Dict[str, Any]:
        """Create a new conversation for tracking user-agent interactions"""
        try:
            result = await self.service.create_conversation(user_id, agent_id, title, metadata)
            
            if ctx:
                await ctx.info(f"Created conversation {result.get('id')} for user {user_id}")
            
            return {
                "success": True,
                "conversation": result
            }
        except Exception as e:
            if ctx:
                await ctx.error(f"Failed to create conversation: {str(e)}")
            return {"success": False, "error": str(e)}
```

## 🧪 Testing

### Unit Tests
```python
# tests/test_conversation_service.py
import pytest
from src.services.conversation_service import ConversationService

@pytest.mark.asyncio
async def test_create_conversation():
    # Mock repositories
    conv_repo = Mock()
    msg_repo = Mock()
    service = ConversationService(conv_repo, msg_repo)
    
    # Test conversation creation
    result = await service.create_conversation("test_user")
    
    assert result is not None
    conv_repo.create_conversation.assert_called_once()
```

### Integration Tests
```python
# tests/test_integration.py
@pytest.mark.asyncio
async def test_full_conversation_flow():
    # Setup real database client
    db_client = DatabaseClient()
    await db_client.initialize()
    
    # Test complete flow
    service = ConversationService(
        ConversationRepository(db_client),
        MessageRepository(db_client)
    )
    
    # Create conversation
    conv = await service.create_conversation("test_user")
    conv_id = conv["id"]
    
    # Log interaction
    await service.log_interaction(
        conv_id, 
        "Hello", 
        "Hi there!"
    )
    
    # Verify history
    history = await service.get_conversation_history(conv_id)
    assert len(history["messages"]) == 2
```

### Load Testing
```python
# tests/test_load.py
import asyncio
import aiohttp

async def test_concurrent_conversations():
    """Test server under load"""
    async def create_conversation(session, user_id):
        async with session.post(
            "http://localhost:8000/mcp",
            headers={"Authorization": "Bearer test-token"},
            json={
                "jsonrpc": "2.0",
                "method": "tools/call",
                "params": {
                    "name": "create_conversation",
                    "arguments": {"user_id": user_id}
                }
            }
        ) as response:
            return await response.json()
    
    async with aiohttp.ClientSession() as session:
        tasks = [
            create_conversation(session, f"user_{i}")
            for i in range(100)
        ]
        results = await asyncio.gather(*tasks)
        
    # Verify all succeeded
    assert all(r.get("result", {}).get("success") for r in results)
```

## 🔒 Security Considerations

### Authentication
- Bearer token validation
- Token rotation support
- Scope-based access control

### Input Validation
- Pydantic model validation
- SQL injection prevention
- XSS protection

### Rate Limiting
```python
# Add to server setup
from fastmcp.server.middleware import RateLimitMiddleware

mcp.add_middleware(RateLimitMiddleware, 
    calls_per_minute=100,
    burst_size=10
)
```

## 📊 Monitoring & Observability

### Logging
```python
import logging
import structlog

# Structured logging setup
structlog.configure(
    processors=[
        structlog.stdlib.filter_by_level,
        structlog.stdlib.add_logger_name,
        structlog.stdlib.add_log_level,
        structlog.stdlib.PositionalArgumentsFormatter(),
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.StackInfoRenderer(),
        structlog.processors.format_exc_info,
        structlog.processors.UnicodeDecoder(),
        structlog.processors.JSONRenderer()
    ],
    context_class=dict,
    logger_factory=structlog.stdlib.LoggerFactory(),
    wrapper_class=structlog.stdlib.BoundLogger,
    cache_logger_on_first_use=True,
)

logger = structlog.get_logger()
```

### Metrics
```python
# Add Prometheus metrics
from prometheus_client import Counter, Histogram, start_http_server

conversation_counter = Counter('conversations_created_total', 'Total conversations created')
message_counter = Counter('messages_logged_total', 'Total messages logged')
request_duration = Histogram('request_duration_seconds', 'Request duration')

# In service methods
conversation_counter.inc()
with request_duration.time():
    # Process request
    pass
```

### Health Checks
```python
async def health_check():
    """Comprehensive health check"""
    checks = {
        "database": await check_database_connection(),
        "supabase": await check_supabase_connection(),
        "memory": check_memory_usage(),
        "disk": check_disk_space()
    }
    
    overall_status = "healthy" if all(checks.values()) else "unhealthy"
    
    return {
        "status": overall_status,
        "checks": checks,
        "timestamp": datetime.now().isoformat()
    }
```

## 🚀 Deployment

### Docker Production
```dockerfile
FROM python:3.13-slim

# Security: non-root user
RUN useradd --create-home --shell /bin/bash mcpuser
USER mcpuser

# Install dependencies
COPY --chown=mcpuser:mcpuser pyproject.toml uv.lock ./
RUN uv sync --frozen

# Copy application
COPY --chown=mcpuser:mcpuser src/ ./src/
COPY --chown=mcpuser:mcpuser main.py ./

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:${MCP_PORT:-8000}/health || exit 1

CMD ["uv", "run", "main.py"]
```

### Kubernetes Deployment
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mcp-conversation-logger
spec:
  replicas: 3
  selector:
    matchLabels:
      app: mcp-conversation-logger
  template:
    metadata:
      labels:
        app: mcp-conversation-logger
    spec:
      containers:
      - name: mcp-server
        image: mcp-conversation-logger:latest
        ports:
        - containerPort: 8000
        env:
        - name: SUPABASE_URL
          valueFrom:
            secretKeyRef:
              name: mcp-secrets
              key: supabase-url
        - name: SUPABASE_SERVICE_KEY
          valueFrom:
            secretKeyRef:
              name: mcp-secrets
              key: supabase-service-key
        livenessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /health
            port: 8000
          initialDelaySeconds: 5
          periodSeconds: 5
```

## 🔄 CI/CD Pipeline

### GitHub Actions
```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up Python
      uses: actions/setup-python@v4
      with:
        python-version: '3.13'
    
    - name: Install uv
      run: pip install uv
    
    - name: Install dependencies
      run: uv sync
    
    - name: Run tests
      run: uv run pytest
    
    - name: Run linting
      run: |
        uv run black --check src/
        uv run ruff check src/
  
  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Build Docker image
      run: docker build -t mcp-conversation-logger .
    
    - name: Run security scan
      run: docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
        aquasec/trivy image mcp-conversation-logger
```

## 🐛 Debugging

### Common Issues

**Database Connection Errors**
```python
# Debug database connectivity
async def debug_database():
    try:
        db_client = DatabaseClient()
        await db_client.initialize()
        
        # Test query
        result = db_client.supabase.table("conversations").select("count", count="exact").execute()
        print(f"Database accessible: {result.count} conversations")
        
    except Exception as e:
        print(f"Database error: {e}")
        # Check credentials, network, etc.
```

**Authentication Issues**
```python
# Debug token validation
def debug_auth():
    from src.mcp.server import MCPServer
    server = MCPServer()
    
    # Check token configuration
    print(f"Auth token configured: {bool(Config.MCP_AUTH_TOKEN)}")
    print(f"Token length: {len(Config.MCP_AUTH_TOKEN)}")
```

### Development Tools

**Database Inspection**
```python
# scripts/inspect_db.py
async def inspect_database():
    db_client = DatabaseClient()
    await db_client.initialize()
    
    # Show table stats
    for table in ["conversations", "messages", "agents"]:
        result = db_client.supabase.table(table).select("count", count="exact").execute()
        print(f"{table}: {result.count} records")
    
    # Show recent conversations
    recent = db_client.supabase.table("conversations").select("*").order("created_at", desc=True).limit(5).execute()
    for conv in recent.data:
        print(f"Conversation: {conv['title']} by {conv['user_id']}")
```

**Performance Profiling**
```python
# Use cProfile for performance analysis
import cProfile
import pstats

def profile_conversation_creation():
    profiler = cProfile.Profile()
    profiler.enable()
    
    # Run conversation creation
    asyncio.run(create_test_conversations(100))
    
    profiler.disable()
    stats = pstats.Stats(profiler)
    stats.sort_stats('cumulative')
    stats.print_stats(10)
```

## 📈 Performance Optimization

### Database Optimization
- Use connection pooling
- Add appropriate indexes
- Implement query caching
- Monitor slow queries

### Application Optimization
- Async/await throughout
- Connection reuse
- Response caching
- Batch operations

### Monitoring
- Track response times
- Monitor memory usage
- Database connection metrics
- Error rates and patterns

## 🤝 Contributing

### Code Style
- Use Black for formatting
- Follow PEP 8 guidelines
- Type hints required
- Docstrings for public methods

### Pull Request Process
1. Fork repository
2. Create feature branch
3. Write tests for new features
4. Ensure all tests pass
5. Update documentation
6. Submit pull request

### Architecture Guidelines
- Maintain separation of concerns
- Use dependency injection
- Follow existing patterns
- Add comprehensive tests
