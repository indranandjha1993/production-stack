# MCP Conversation Logger - User Manual

Complete guide for using the MCP Conversation Logger in your AI applications.

## 🎯 Overview

The MCP Conversation Logger automatically tracks and stores conversations between users and AI agents, providing:
- **Persistent conversation history**
- **User session management**
- **Message threading and context**
- **Metadata tracking**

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

**Parameters**:
- `conversation_id` (required): Conversation UUID
- `user_message` (required): User's message
- `assistant_response` (required): Assistant's response
- `metadata` (optional): Additional context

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
- `limit` (optional): Max messages to return (default: 50)

**Returns**: Conversation details with message array

### 4. get_user_conversations
**Purpose**: Get all conversations for a user

**Parameters**:
- `user_id` (required): User identifier
- `limit` (optional): Max conversations (default: 20)

**Returns**: Array of user's conversations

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
- Check endpoint URL format
- Verify authentication header
- Ensure server is running

**"Database Connection Failed"**
- Verify Supabase credentials
- Check network connectivity
- Confirm tables exist

**"Unauthorized" Error**
- Check bearer token format
- Verify token in environment
- Ensure token matches server config

**"Tool Not Found"**
- Check tool name spelling
- Verify tool is enabled
- Review available tools list

### Debug Steps
1. Check server health endpoint
2. Review server logs
3. Verify database tables
4. Test with curl commands
5. Check network connectivity

## 📈 Best Practices

### Performance
- Use appropriate limits for history queries
- Include relevant metadata for filtering
- Monitor conversation count per user

### Security
- Rotate auth tokens regularly
- Use HTTPS in production
- Validate user inputs
- Monitor for unusual patterns

### Data Management
- Set up regular backups
- Monitor database growth
- Archive old conversations
- Clean up test data

## 🔗 Integration Examples

### Python Client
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

## 📞 Support

For issues and questions:
1. Check this manual first
2. Review server logs
3. Test with health endpoints
4. Create GitHub issue with details
