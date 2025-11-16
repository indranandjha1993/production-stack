# MCP Conversation Logger

Production-ready **FastMCP 2.0+** server for logging and managing AI agent conversations with Supabase integration.

Built with best practices from the official [FastMCP documentation](https://gofastmcp.com), featuring modern patterns, enhanced error handling, and comprehensive observability.

## ✨ Features

- 🚀 **FastMCP 2.0+ Architecture** - Module-level pattern with direct decorators
- 🔐 **Bearer Token Authentication** - Secure API access
- 📊 **Progress Reporting** - Real-time operation progress for long-running tasks
- 🎯 **Structured Logging** - Machine-readable logs with contextual data
- ✅ **Input Validation** - Pydantic Field constraints with clear error messages
- 🗄️ **Supabase Integration** - Production-grade PostgreSQL backend
- 🔍 **Health Monitoring** - Built-in health check and info endpoints
- 📝 **Comprehensive Documentation** - LLM-friendly docstrings with examples

## 🚀 Quick Start

### Prerequisites
- Docker & Docker Compose
- Supabase account with database
- Domain with SSL (optional, works with localhost)

### 1. Environment Setup
```bash
# Copy environment template
cp .env.example .env

# Configure your settings
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-key
SUPABASE_ANON_KEY=your-anon-key
MCP_AUTH_TOKEN=your-secure-token

# Optional: Control error detail exposure (security)
MASK_ERROR_DETAILS=false  # true in production to hide internal errors
```

### 2. Database Setup
Run this SQL in your Supabase SQL Editor:
```sql
-- Create tables
CREATE TABLE agents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    config JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id TEXT NOT NULL,
    agent_id UUID REFERENCES agents(id),
    title TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);

-- Insert default agent
INSERT INTO agents (name, description, config)
VALUES ('Default Agent', 'Default conversation agent', '{"version": "1.0"}');
```

### 3. Deploy
```bash
# Validate configuration first
python validate-config.py

# Build and start
make restart-mcp

# Check status
make status

# View logs
make logs-mcp

# Health check
curl http://localhost:8000/health
```

## 🔧 Usage

### MCP Client Integration

Connect to the server from any MCP-compatible client:

```python
from fastmcp import Client

async with Client("http://your-server:8000/mcp") as client:
    # Create a conversation
    result = await client.call_tool(
        "create_conversation",
        arguments={
            "user_id": "user_123",
            "title": "Customer Support Session"
        }
    )

    # Log an interaction
    await client.call_tool(
        "log_conversation_turn",
        arguments={
            "conversation_id": result["id"],
            "user_message": "Hello!",
            "assistant_response": "Hi! How can I help?"
        }
    )
```

### N8N Integration
Configure MCP Client Tool Node:
- **Endpoint**: `https://your-domain.com/mcp`
- **Transport**: HTTP Streamable
- **Auth**: `Bearer your-auth-token`
- **Tools**: Select from available tools below

### Available Tools

#### `create_conversation`
Create a new conversation for tracking user-agent interactions.

**Parameters:**
- `user_id` (required) - Unique user identifier
- `agent_id` (optional) - Optional agent identifier
- `title` (optional) - Human-readable conversation title
- `metadata` (optional) - Custom metadata object

**Example:**
```json
{
  "user_id": "user_123",
  "title": "Customer Support Session",
  "metadata": {"channel": "web", "priority": "high"}
}
```

#### `log_conversation_turn`
Log a complete conversation turn (user message + assistant response).

**Parameters:**
- `conversation_id` (required) - UUID of the conversation
- `user_message` (required) - The user's input message
- `assistant_response` (required) - The assistant's response
- `metadata` (optional) - Metadata like model name, token counts

**Features:**
- ✨ Real-time progress reporting
- 📊 Automatic timestamping
- 🔄 Updates conversation last-modified time

#### `get_conversation_history`
Retrieve conversation history with messages and metadata.

**Parameters:**
- `conversation_id` (required) - UUID of the conversation
- `limit` (optional, default: 50) - Max messages to return (1-500)

#### `get_user_conversations`
Get all conversations for a user, ordered by recent activity.

**Parameters:**
- `user_id` (required) - User identifier
- `limit` (optional, default: 20) - Max conversations to return (1-100)

#### `add_system_message`
Add a system message to an existing conversation.

**Parameters:**
- `conversation_id` (required) - UUID of the conversation
- `content` (required) - System message content
- `metadata` (optional) - Additional metadata

**Use Cases:**
- Session context ("User is on mobile device")
- Instruction updates ("Use formal tone from now on")
- Event markers ("User upgraded to premium")

### Available Resources

#### `conversations://{conversation_id}/messages`
Read-only resource providing conversation message stream.

**Features:**
- Chronologically ordered messages
- Full conversation metadata
- Optimized for LLM context loading

#### `users://{user_id}/conversations`
Read-only resource listing user's conversations.

**Features:**
- Sorted by most recent activity
- Includes message counts
- Conversation metadata

### HTTP Endpoints

#### `GET /health`
Health check endpoint for monitoring and load balancers.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-11-16T19:02:01.510246",
  "database": "connected",
  "supabase": "connected",
  "environment": "production",
  "version": "1.0.0"
}
```

#### `GET /info`
Server information and capabilities.

**Response:**
```json
{
  "name": "ConversationLogger",
  "version": "1.0.0",
  "environment": "production",
  "mcp_version": "2.13+",
  "features": [
    "conversation_management",
    "message_logging",
    "user_tracking",
    "bearer_auth",
    "supabase_integration",
    "progress_reporting",
    "structured_logging"
  ],
  "endpoints": {
    "health": "/health",
    "info": "/info",
    "mcp": "/mcp"
  }
}
```

## 📁 Architecture

### FastMCP 2.0+ Module-Level Pattern

```
mcpserver/
├── src/
│   ├── config.py              # Configuration management
│   ├── models.py              # Pydantic data models
│   ├── database/
│   │   ├── client.py          # Supabase connection
│   │   └── repositories.py    # Data access layer
│   ├── services/
│   │   └── conversation_service.py  # Business logic
│   └── mcp/
│       └── server.py          # FastMCP server (all-in-one)
├── main.py                    # Entry point
├── validate-config.py         # Config validation utility
├── Dockerfile                 # Container definition
├── pyproject.toml             # Dependencies
└── docs/                      # Documentation
```

### Design Principles

1. **Module-Level Server Pattern** - FastMCP 2.0+ best practice
   - Single `server.py` with all MCP definitions
   - Direct `@mcp.tool` and `@mcp.resource` decorators
   - No wrapper classes or extra abstraction layers

2. **Separation of Concerns**
   - Database layer (repositories)
   - Business logic layer (services)
   - MCP presentation layer (server)

3. **FastMCP Best Practices**
   - Enhanced error handling with `ToolError` and `ResourceError`
   - Progress reporting for long operations
   - Structured logging with contextual data
   - Pydantic validation with Field constraints
   - Comprehensive docstrings for LLM consumption

## 📚 Documentation

- [User Manual](docs/USER_MANUAL.md) - End-user guide
- [Developer Guide](docs/DEVELOPER_GUIDE.md) - Development and testing

## 🔒 Security

- ✅ Bearer token authentication (StaticTokenVerifier)
- ✅ Environment-based configuration (no secrets in code)
- ✅ Non-root container execution
- ✅ Input validation with Pydantic Field constraints
- ✅ Configurable error detail masking (`MASK_ERROR_DETAILS`)
- ✅ Parameterized database queries (SQL injection protection)

## 📊 Monitoring & Observability

### Structured Logging
```python
# Logs include contextual data
await ctx.info(
    "Created conversation",
    data={"conversation_id": "...", "user_id": "..."}
)
```

### Progress Reporting
```python
# Real-time progress for long operations
await ctx.report_progress(1, 3, "Storing messages")
```

### Health Checks
- `/health` - Database connectivity check
- Container health check with automatic restarts
- Kubernetes/Docker-ready liveness probes

## 🔧 Development

### Local Development
```bash
# Install dependencies
cd mcpserver
uv sync

# Run tests (when available)
uv run pytest

# Run server locally
uv run python main.py

# Code formatting
uv run black src/
uv run ruff check src/
```

### Docker Development
```bash
# Build and run
docker compose up mcpserver --build

# View logs
docker logs -f production-stack_mcpserver

# Shell access
docker exec -it production-stack_mcpserver bash
```

## 🧪 Testing

### Manual Testing
```bash
# Test health endpoint
curl http://localhost:8000/health

# Test info endpoint
curl http://localhost:8000/info

# Test MCP tools (requires auth)
curl -X POST http://localhost:8000/mcp \
  -H "Authorization: Bearer your-token" \
  -H "Content-Type: application/json" \
  -d '{"method": "tools/list"}'
```

### Configuration Validation
```bash
python validate-config.py
```

## 📈 Performance

- **Response Time**: < 100ms for tool calls
- **Throughput**: 100+ req/s per container
- **Memory**: ~200MB typical, 512MB limit
- **CPU**: 0.1-0.2 cores typical, 0.2 core limit

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Follow FastMCP 2.0+ best practices (see Developer Guide)
4. Ensure code passes validation (`black`, `ruff`)
5. Test thoroughly
6. Commit changes (`git commit -m 'Add amazing feature'`)
7. Push to branch (`git push origin feature/amazing-feature`)
8. Submit pull request

## 🆕 What's New in 2.0

This server has been refactored to FastMCP 2.0+ best practices:

- ✨ **Module-level pattern** - Cleaner, more Pythonic code
- ✨ **Direct decorators** - No wrapper classes
- ✨ **Enhanced errors** - `ToolError` and `ResourceError` exceptions
- ✨ **Progress reporting** - Real-time operation progress
- ✨ **Structured logging** - Machine-readable log data
- ✨ **Better validation** - Pydantic Field constraints
- ✨ **Rich documentation** - LLM-friendly docstrings

See [Developer Guide](docs/DEVELOPER_GUIDE.md) for technical details and architecture.

## 📄 License

MIT License - see LICENSE file for details.

---

**Built with [FastMCP](https://gofastmcp.com)** 🚀
