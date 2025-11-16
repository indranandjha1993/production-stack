# MCP Conversation Logger - User Manual

Complete guide for using the MCP Conversation Logger in your AI applications.

## 🎯 Overview

The MCP Conversation Logger is a **FastMCP 2.0+** server that automatically tracks and stores conversations between users and AI agents, providing:
- **Persistent conversation history** - Never lose chat context
- **User session management** - Track multiple conversations per user
- **Message threading and context** - Maintain conversation flow
- **Metadata tracking** - Attach custom data to conversations and messages
- **Real-time progress reporting** - Monitor long-running operations
- **Structured logging** - Debug with rich contextual data
- **Input validation** - Automatic parameter validation with helpful errors

## 🚀 Getting Started

### Step 1: Server Setup

1. **Configure Environment**
   ```bash
   # Required settings in .env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_KEY=your-service-key
   MCP_AUTH_TOKEN=your-secure-token
   ```

2. **Create Database Tables**
   - Open Supabase SQL Editor
   - Run the schema from README.md
   - Verify tables are created

3. **Start Server**
   ```bash
   make restart-mcp
   ```

### Step 2: Client Integration

#### N8N Integration
1. Add **MCP Client Tool** node to workflow
2. Configure connection:
   - **Endpoint**: `https://your-domain.com/mcp`
   - **Transport**: `HTTP Streamable`
   - **Authentication**: `Bearer your-auth-token`
3. Select tools: `create_conversation`, `log_conversation_turn`

#### Other Clients
Use any MCP-compatible client with:
```json
{
  "transport": "http",
  "endpoint": "https://your-domain.com/mcp",
  "headers": {
    "Authorization": "Bearer your-auth-token"
  }
}
```

## 🛠️ Available Tools

### 1. create_conversation
**Purpose**: Start a new conversation session

**Parameters**:
- `user_id` (required): Unique identifier for the user
- `agent_id` (optional): Agent identifier
- `title` (optional): Conversation title
- `metadata` (optional): Additional data

**Example**:
```json
{
  "name": "create_conversation",
  "arguments": {
    "user_id": "user_123",
    "title": "Customer Support Chat",
    "metadata": {"channel": "web", "priority": "high"}
  }
}
```

**Returns**: Conversation object with ID

### 2. log_conversation_turn
**Purpose**: Log a complete user-assistant interaction

**Features**: ✨ **Real-time progress reporting** for monitoring

**Parameters**:
- `conversation_id` (required): Conversation UUID
- `user_message` (required): User's message (min 1 character)
- `assistant_response` (required): Assistant's response (min 1 character)
- `metadata` (optional): Additional context (model info, tokens, latency)

**Example**:
```json
{
  "name": "log_conversation_turn",
  "arguments": {
    "conversation_id": "conv-uuid-here",
    "user_message": "What's the weather like?",
    "assistant_response": "I'll check the weather for you...",
    "metadata": {"intent": "weather_query", "confidence": 0.95}
  }
}
```

### 3. get_conversation_history
**Purpose**: Retrieve conversation messages

**Parameters**:
- `conversation_id` (required): Conversation UUID
- `limit` (optional): Max messages to return (1-500, default: 50)

**Returns**: Conversation details with message array

**Note**: Results are paginated for performance

### 4. get_user_conversations
**Purpose**: Get all conversations for a user

**Parameters**:
- `user_id` (required): User identifier (min 1 character)
- `limit` (optional): Max conversations (1-100, default: 20)

**Returns**: Array of user's conversations, sorted by most recent activity

**Note**: Each conversation includes message count

### 5. add_system_message
**Purpose**: Add system/admin messages

**Parameters**:
- `conversation_id` (required): Conversation UUID
- `content` (required): System message content
- `metadata` (optional): Additional data

## 📊 Usage Patterns

### Basic Conversation Flow
```
1. create_conversation(user_id="user123")
   → Returns: {conversation: {id: "conv-abc"}}

2. log_conversation_turn(
     conversation_id="conv-abc",
     user_message="Hello",
     assistant_response="Hi there!"
   )

3. get_conversation_history(conversation_id="conv-abc")
   → Returns: All messages in conversation
```

### Multi-Session User
```
1. get_user_conversations(user_id="user123")
   → Check if user has existing conversations

2. If no conversations:
   create_conversation(user_id="user123")
   
3. If conversations exist:
   Continue with existing conversation_id
```

### System Notifications
```
add_system_message(
  conversation_id="conv-abc",
  content="Agent transferred to human support",
  metadata={"event": "escalation", "timestamp": "..."}
)
```

## 🔍 Monitoring & Debugging

### Health Checks
```bash
# Check server health
curl -H "Authorization: Bearer your-token" \
  https://your-domain.com/health

# Expected response:
{
  "status": "healthy",
  "database": "connected",
  "supabase": "connected"
}
```

### Server Information
```bash
curl -H "Authorization: Bearer your-token" \
  https://your-domain.com/info
```

### View Logs
```bash
# Server logs
make logs-mcp

# Follow logs in real-time
docker logs -f production-stack_mcpserver
```

## 🗄️ Data Structure

### Conversations Table
```sql
id          UUID PRIMARY KEY
user_id     TEXT NOT NULL
agent_id    UUID (optional)
title       TEXT (optional)
metadata    JSONB
created_at  TIMESTAMPTZ
updated_at  TIMESTAMPTZ
```

### Messages Table
```sql
id              UUID PRIMARY KEY
conversation_id UUID (foreign key)
role            TEXT ('user', 'assistant', 'system')
content         TEXT NOT NULL
metadata        JSONB
created_at      TIMESTAMPTZ
```

## 🚨 Troubleshooting

### Common Issues

**"Not Found" Error**
- Check endpoint URL format (must end with `/mcp`)
- Verify authentication header format: `Bearer your-token`
- Ensure server is running (check health endpoint)

**"Database Connection Failed"**
- Verify Supabase credentials in `.env`
- Check network connectivity to Supabase
- Confirm tables exist in database

**"Unauthorized" Error**
- Check bearer token format: `Bearer your-token`
- Verify token in environment matches server
- Ensure no whitespace in token

**"Tool Not Found"**
- Check tool name spelling (case-sensitive)
- Verify server is running properly
- Check `/info` endpoint for available tools

**"Invalid Input" / Validation Errors**
- Check parameter constraints (min/max values)
- Ensure required fields are provided
- Review error message for specific requirement
- Example: `limit` must be between 1-500 for history

### Debug Steps
1. Check server health endpoint
2. Review server logs
3. Verify database tables
4. Test with curl commands
5. Check network connectivity

## 📈 Best Practices

### Performance
- Use appropriate limits for history queries (default 50 is optimal)
- Paginate large result sets instead of increasing limit
- Include relevant metadata for filtering instead of fetching all messages
- Monitor conversation count per user
- Cache conversation IDs to avoid repeated lookups

### Security
- Rotate auth tokens regularly (at least every 90 days)
- Use HTTPS in production (required for sensitive data)
- Never log auth tokens or sensitive metadata
- Monitor for unusual patterns (excessive API calls, unauthorized access)
- Set `MASK_ERROR_DETAILS=true` in production to hide internal errors

### Data Management
- Set up regular Supabase backups (daily recommended)
- Monitor database growth and conversation count
- Archive old conversations (>90 days inactive)
- Clean up test data regularly
- Use metadata for categorization and filtering

## 🔗 Integration Examples

### Python with FastMCP Client (Recommended)
```python
from fastmcp import Client

async def create_and_log_conversation(user_id: str):
    async with Client("https://your-domain.com/mcp") as client:
        # Create conversation
        result = await client.call_tool(
            "create_conversation",
            arguments={"user_id": user_id, "title": "Support Chat"}
        )
        conv_id = result["id"]

        # Log interaction
        await client.call_tool(
            "log_conversation_turn",
            arguments={
                "conversation_id": conv_id,
                "user_message": "Hello!",
                "assistant_response": "Hi! How can I help?"
            }
        )

        # Get history
        history = await client.call_tool(
            "get_conversation_history",
            arguments={"conversation_id": conv_id}
        )
        return history
```

### Python with HTTP (Alternative)
```python
import httpx

async def create_conversation(user_id: str):
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://your-domain.com/mcp",
            headers={
                "Authorization": "Bearer your-token",
                "Content-Type": "application/json",
                "Accept": "application/json, text/event-stream"
            },
            json={
                "jsonrpc": "2.0",
                "id": 1,
                "method": "tools/call",
                "params": {
                    "name": "create_conversation",
                    "arguments": {"user_id": user_id}
                }
            }
        )
        return response.json()
```

### JavaScript/Node.js
```javascript
const response = await fetch('https://your-domain.com/mcp', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer your-token',
    'Content-Type': 'application/json',
    'Accept': 'application/json, text/event-stream'
  },
  body: JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'tools/call',
    params: {
      name: 'create_conversation',
      arguments: { user_id: 'user123' }
    }
  })
});
```

## 🆕 What's New in FastMCP 2.0+

This server has been upgraded to FastMCP 2.0+ with enhanced features:

- ✨ **Real-time Progress** - Monitor `log_conversation_turn` operations
- 🎯 **Better Validation** - Clear error messages with specific constraints
- 📊 **Structured Logging** - Rich contextual data in server logs
- 🔒 **Enhanced Security** - Configurable error detail masking
- 📝 **LLM-Friendly Docs** - Comprehensive tool descriptions

## 📞 Support

For issues and questions:
1. Check this manual first
2. Review [Developer Guide](DEVELOPER_GUIDE.md) for technical details
3. Review server logs: `make logs-mcp`
4. Test with health endpoints: `curl http://localhost:8000/health`
5. Create GitHub issue with error logs and reproduction steps
