# MCP Conversation Logger - Developer Guide

Technical documentation for developers working on the MCP Conversation Logger.

## 🏗️ Architecture Overview

### FastMCP 2.0+ Module-Level Pattern

This server follows **FastMCP 2.0+ best practices** using the modern module-level pattern:

**Design Principles:**
- **Module-Level Server** - Single `server.py` with all MCP definitions
- **Direct Decorators** - `@mcp.tool` and `@mcp.resource` without wrapper classes
- **Separation of Concerns** - Clear boundaries between layers
- **Repository Pattern** - Data access abstraction
- **Service Layer** - Business logic encapsulation
- **Enhanced Error Handling** - `ToolError` and `ResourceError` exceptions
- **Progress Reporting** - Real-time operation progress
- **Structured Logging** - Machine-readable contextual logs

### Component Structure
```
mcpserver/
├── src/
│   ├── config.py              # Configuration management
│   ├── models.py              # Pydantic data models
│   ├── database/
│   │   ├── client.py          # Supabase connection management
│   │   └── repositories.py    # Data access layer (Repository pattern)
│   ├── services/
│   │   └── conversation_service.py  # Business logic layer
│   └── mcp/
│       └── server.py          # FastMCP server (ALL MCP definitions)
├── main.py                    # Entry point
├── validate-config.py         # Configuration validation utility
├── Dockerfile                 # Container definition
├── pyproject.toml             # Dependencies (uv format)
└── docs/                      # Documentation
```

### Layer Responsibilities

**1. MCP Layer** (`src/mcp/server.py`)
- Module-level FastMCP server instance
- Tool definitions with `@mcp.tool`
- Resource definitions with `@mcp.resource`
- Custom HTTP routes (`/health`, `/info`)
- Authentication configuration
- Lifespan management
- Direct integration with service layer

**2. Service Layer** (`src/services/`)
- Business logic implementation
- Orchestrates repository calls
- Validates business rules
- Returns domain-specific errors

**3. Repository Layer** (`src/database/`)
- Database access abstraction
- CRUD operations
- Query building
- Data mapping

**4. Model Layer** (`src/models.py`)
- Pydantic models for validation
- Type safety
- Data contracts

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

# Install dependencies with uv
uv sync

# Set up environment
cp .env.example .env
# Edit .env with your Supabase credentials

# Validate configuration
python validate-config.py

# Run locally
uv run python main.py

# Run tests (when available)
uv run pytest

# Format code
uv run black src/
uv run ruff check src/
```

### Docker Development
```bash
# Build and run with compose
docker compose up mcpserver --build

# View logs
docker logs -f production-stack_mcpserver

# Shell access
docker exec -it production-stack_mcpserver bash

# Rebuild after code changes
make restart-mcp
```

## 🔧 Core Components

### 1. Configuration (config.py)
Centralized configuration management using environment variables.

```python
class Config:
    """Centralized configuration management"""

    # MCP Server
    MCP_AUTH_TOKEN: str = os.getenv("MCP_AUTH_TOKEN", "...")
    MCP_PORT: int = int(os.getenv("MCP_PORT", "8000"))
    MCP_HOST: str = os.getenv("MCP_HOST", "0.0.0.0")

    # FastMCP 2.0+ Features
    MASK_ERROR_DETAILS: bool = os.getenv("MASK_ERROR_DETAILS", "false").lower() == "true"

    # Supabase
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
from pydantic import BaseModel, Field

class ConversationMessage(BaseModel):
    """Message within a conversation"""
    role: str = Field(..., description="Message role: user, assistant, or system")
    content: str = Field(..., description="Message content")
    metadata: Dict[str, Any] = Field(default_factory=dict)

class ConversationCreate(BaseModel):
    """Request to create a new conversation"""
    user_id: str = Field(..., description="User identifier")
    agent_id: Optional[str] = Field(None, description="Agent identifier")
    title: Optional[str] = Field(None, description="Conversation title")
    metadata: Dict[str, Any] = Field(default_factory=dict)
```

### 3. Database Layer (database/)

**Client** (`database/client.py`):
```python
class DatabaseClient:
    """Supabase database client wrapper"""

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

**Repositories** (`database/repositories.py`):
```python
class ConversationRepository:
    """Repository for conversation data access"""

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

### 4. Service Layer (services/)

Business logic orchestration:

```python
class ConversationService:
    """High-level conversation management service"""

    def __init__(self, conversation_repo: ConversationRepository, message_repo: MessageRepository):
        self.conversation_repo = conversation_repo
        self.message_repo = message_repo

    async def create_conversation(
        self,
        user_id: str,
        agent_id: Optional[str] = None,
        title: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """Create a new conversation"""
        if not title:
            title = f"Conversation {datetime.now().strftime('%Y-%m-%d %H:%M')}"

        if metadata is None:
            metadata = {}

        # Add system metadata
        metadata.update({
            "created_by": "mcp_server",
            "version": "1.0",
            "created_at": datetime.now().isoformat()
        })

        data = ConversationCreate(
            user_id=user_id,
            agent_id=agent_id,
            title=title,
            metadata=metadata
        )

        return await self.conversation_repo.create_conversation(data)
```

### 5. MCP Server (mcp/server.py)

**Module-Level Pattern** (FastMCP 2.0+ best practice):

```python
# ============================================================================
# Initialize dependencies at module level
# ============================================================================

db_client = DatabaseClient()
conversation_repo = ConversationRepository(db_client)
message_repo = MessageRepository(db_client)
conversation_service = ConversationService(conversation_repo, message_repo)

# ============================================================================
# Lifespan management
# ============================================================================

@asynccontextmanager
async def lifespan(app):
    """Manage server lifecycle"""
    await db_client.initialize()
    print("✅ MCP server initialized")
    yield
    await db_client.close()
    print("✅ MCP server shutdown")

# ============================================================================
# Create FastMCP server instance
# ============================================================================

auth = StaticTokenVerifier(tokens={
    Config.MCP_AUTH_TOKEN: {
        "client_id": "mcp-client",
        "scopes": ["read", "write"]
    }
})

mcp = FastMCP(
    name="ConversationLogger",
    instructions="...",
    auth=auth,
    lifespan=lifespan,
    mask_error_details=Config.MASK_ERROR_DETAILS
)

# ============================================================================
# Tools - Direct decorator pattern
# ============================================================================

@mcp.tool
async def create_conversation(
    user_id: str = Field(..., min_length=1, description="Unique user identifier"),
    agent_id: Optional[str] = Field(None, description="Optional agent identifier (UUID)"),
    title: Optional[str] = Field(None, max_length=200, description="Human-readable conversation title"),
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict),
    ctx: Context = None
) -> Dict[str, Any]:
    """Create a new conversation for tracking user-agent interactions.

    Comprehensive docstring with examples for LLM consumption...
    """
    try:
        if ctx:
            await ctx.debug(f"Creating conversation for user {user_id}")

        result = await conversation_service.create_conversation(
            user_id, agent_id, title, metadata
        )

        if ctx:
            await ctx.info(
                f"Created conversation {result.get('id')}",
                data={"conversation_id": result.get('id'), "title": result.get('title')}
            )

        return result

    except ValueError as e:
        if ctx:
            await ctx.error(f"Validation error: {str(e)}")
        raise ToolError(f"Invalid input: {str(e)}")
    except Exception as e:
        if ctx:
            await ctx.error(f"Failed to create conversation: {str(e)}")
        raise ToolError(f"Failed to create conversation: {str(e)}")
```

## 🎯 FastMCP 2.0+ Features

### Enhanced Error Handling
```python
from fastmcp.exceptions import ToolError, ResourceError

# In tools - raise ToolError for user-facing errors
raise ToolError(f"Conversation '{conversation_id}' not found")

# In resources - raise ResourceError
raise ResourceError(f"Failed to fetch conversation messages: {str(e)}")
```

### Progress Reporting
```python
@mcp.tool
async def log_conversation_turn(..., ctx: Context = None):
    if ctx:
        await ctx.report_progress(0, 3, "Validating conversation")
        # ... operation ...
        await ctx.report_progress(1, 3, "Storing messages")
        # ... operation ...
        await ctx.report_progress(3, 3, "Completed")
```

### Structured Logging
```python
if ctx:
    await ctx.info(
        f"Created conversation {result.get('id')}",
        data={
            "conversation_id": result.get('id'),
            "user_id": user_id,
            "title": result.get('title')
        }
    )
```

### Input Validation with Pydantic
```python
@mcp.tool
async def get_conversation_history(
    conversation_id: str = Field(..., description="UUID of the conversation"),
    limit: int = Field(50, ge=1, le=500, description="Max messages (1-500)"),
    ctx: Context = None
) -> Dict[str, Any]:
    # Pydantic automatically validates constraints before execution
    ...
```

## 🧪 Testing

### Manual Testing
```bash
# Test health endpoint
curl http://localhost:8000/health

# Test info endpoint
curl http://localhost:8000/info

# Test MCP protocol
docker exec production-stack_mcpserver curl -X POST http://localhost:8000/mcp \
  -H "Content-Type: application/json" \
  -d '{"method": "tools/list"}'
```

### Unit Testing (Future)
```python
import pytest
from fastmcp.testing import in_memory_client

@pytest.mark.asyncio
async def test_create_conversation():
    """Test conversation creation"""
    from src.mcp.server import mcp

    async with in_memory_client(mcp) as client:
        result = await client.call_tool(
            "create_conversation",
            arguments={"user_id": "test_user_123"}
        )

        assert result["user_id"] == "test_user_123"
        assert "id" in result
```

## 🔍 Code Quality

### Formatting
```bash
# Format with black
uv run black src/

# Check with ruff
uv run ruff check src/

# Fix ruff issues
uv run ruff check --fix src/
```

### Type Checking (Future)
```bash
uv run mypy src/
```

## 📊 Performance Optimization

### Database Queries
- Use indexes for common queries (`user_id`, `conversation_id`)
- Limit result sets appropriately
- Paginate large datasets

### Connection Pooling
```python
# Database client manages connections
DATABASE_POOL_SIZE: int = int(os.getenv("DATABASE_POOL_SIZE", "10"))
DATABASE_TIMEOUT: int = int(os.getenv("DATABASE_TIMEOUT", "30"))
```

### Caching (Future Enhancement)
- Add FastMCP 2.13+ caching middleware
- Cache frequently accessed conversations
- Implement TTL for cache invalidation

## 🐛 Debugging

### Server Logs
```bash
# View all logs
docker logs production-stack_mcpserver

# Follow logs in real-time
docker logs -f production-stack_mcpserver

# Last 100 lines
docker logs --tail 100 production-stack_mcpserver
```

### Debug Logging
```python
# Set log level in .env
MCP_LOG_LEVEL=debug

# Use context logging
if ctx:
    await ctx.debug(f"Debug info: {data}")
    await ctx.info(f"Info message")
    await ctx.warning(f"Warning message")
    await ctx.error(f"Error occurred")
```

### Database Debugging
```python
# Check Supabase dashboard for query logs
# Enable RLS (Row Level Security) policies if needed
# Monitor query performance
```

## 🚀 Deployment

### Docker Compose
```bash
# Production deployment
make restart-mcp

# Check status
make status

# View logs
make logs-mcp
```

### Environment Configuration
```bash
# Production .env
ENVIRONMENT=production
MASK_ERROR_DETAILS=true  # Hide internal errors
MCP_AUTH_TOKEN=<strong-random-token>
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=<service-key>
```

### Health Checks
```yaml
# docker-compose.yml
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
  interval: 30s
  timeout: 10s
  start_period: 5s
  retries: 3
```

## 📚 Additional Resources

- [FastMCP Documentation](https://gofastmcp.com)
- [FastMCP GitHub](https://github.com/jlowin/fastmcp)
- [MCP Protocol Specification](https://modelcontextprotocol.io)
- [Supabase Documentation](https://supabase.com/docs)

## 🤝 Contributing

### Code Style
- Follow FastMCP 2.0+ best practices
- Use module-level server pattern
- Direct decorators, no wrapper classes
- Comprehensive docstrings with examples
- Type hints on all functions
- Pydantic Field for parameter validation

### Pull Request Process
1. Create feature branch
2. Follow existing code patterns
3. Add/update tests
4. Update documentation
5. Run formatters (black, ruff)
6. Test thoroughly
7. Submit PR with clear description

### Architecture Guidelines
- Keep MCP layer thin (delegate to services)
- Business logic in service layer only
- Database access only in repositories
- No business logic in repositories
- Use Pydantic models for data contracts
- Raise appropriate exceptions (ToolError, ResourceError)

## 🆕 Migration from Old Pattern

### Before (Class-Based Wrapper Pattern)
```python
class MCPServer:
    def _register_tools(self, mcp):
        @mcp.tool
        async def create_conversation(...):
            return await self.tools.create_conversation(...)
```

### After (Module-Level Direct Pattern)
```python
# Module-level dependencies
conversation_service = ConversationService(...)

# Direct decorator
@mcp.tool
async def create_conversation(...):
    result = await conversation_service.create_conversation(...)
    return result
```

**Benefits:**
- ~40% less boilerplate code
- More Pythonic and readable
- Easier to test and debug
- Better aligned with FastMCP documentation
- Enhanced error handling and logging

---

**Built with [FastMCP 2.0+](https://gofastmcp.com)** 🚀
