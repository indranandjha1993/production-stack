# MCP Conversation Logger

Production-ready Model Context Protocol (MCP) server for logging and managing AI agent conversations with Supabase integration.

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

-- Insert default agent
INSERT INTO agents (name, description, config) 
VALUES ('Default Agent', 'Default conversation agent', '{"version": "1.0"}');
```

### 3. Deploy
```bash
# Build and start
make restart-mcp

# Check status
make status

# View logs
make logs-mcp
```

## 🔧 Usage

### N8N Integration
Configure MCP Client Tool Node:
- **Endpoint**: `https://your-domain.com/mcp`
- **Transport**: HTTP Streamable
- **Auth**: `Bearer your-auth-token`
- **Tools**: Select `create_conversation`, `log_conversation_turn`

### Available Tools
- `create_conversation` - Start new conversations
- `log_conversation_turn` - Log user-assistant interactions
- `get_conversation_history` - Retrieve conversation messages
- `get_user_conversations` - Get all user conversations
- `add_system_message` - Add system messages

### Health Check
```bash
curl -H "Authorization: Bearer your-token" https://your-domain.com/health
```

## 📁 Architecture

```
mcpserver/
├── src/
│   ├── config.py              # Configuration management
│   ├── models.py              # Pydantic data models
│   ├── database/
│   │   ├── client.py          # Database connection
│   │   └── repositories.py    # Data access layer
│   ├── services/
│   │   └── conversation_service.py  # Business logic
│   └── mcp/
│       ├── server.py          # MCP server setup
│       ├── tools.py           # MCP tools
│       └── resources.py       # MCP resources
├── main.py                    # Entry point
├── Dockerfile                 # Container definition
└── pyproject.toml            # Dependencies
```

## 📚 Documentation

- [User Manual](docs/USER_MANUAL.md) - End-user guide
- [Developer Guide](docs/DEVELOPER_GUIDE.md) - Development setup

## 🔒 Security

- Bearer token authentication
- Environment-based configuration
- Non-root container execution
- Input validation and sanitization

## 📊 Monitoring

- Health check endpoint: `/health`
- Server info endpoint: `/info`
- Structured logging
- Database connection monitoring

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes following the architecture
4. Test thoroughly
5. Submit pull request

## 📄 License

MIT License - see LICENSE file for details.
