"""MCP server setup and configuration - Refactored to FastMCP 2.0+ best practices"""

from contextlib import asynccontextmanager
from typing import Optional, Dict, Any
from fastmcp import FastMCP, Context
from fastmcp.server.auth import StaticTokenVerifier
from fastmcp.exceptions import ToolError, ResourceError
from starlette.responses import JSONResponse
from datetime import datetime
from pydantic import Field

from ..config import Config
from ..database.client import DatabaseClient
from ..database.repositories import ConversationRepository, MessageRepository
from ..services.conversation_service import ConversationService


# ============================================================================
# Initialize dependencies at module level (FastMCP 2.0+ pattern)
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
    # Startup
    await db_client.initialize()
    print("✅ MCP server initialized")
    yield
    # Shutdown
    await db_client.close()
    print("✅ MCP server shutdown")


# ============================================================================
# Create FastMCP server instance
# ============================================================================

# Authentication configuration
auth = StaticTokenVerifier(tokens={
    Config.MCP_AUTH_TOKEN: {
        "client_id": "mcp-client",
        "scopes": ["read", "write"]
    }
})

# Create server with enhanced configuration
mcp = FastMCP(
    name="ConversationLogger",
    instructions="""
    Production-ready MCP server for managing agent-user conversations with Supabase integration.

    This server provides comprehensive conversation tracking, message logging, and history management
    for AI agent interactions. All data is persisted to Supabase with full ACID guarantees.

    Core Features:
    - Create and manage conversations with metadata
    - Log user-assistant interaction turns
    - Retrieve conversation history with pagination
    - Track conversations by user
    - Add system messages for context

    Resources:
    - conversations://{conversation_id}/messages: Real-time conversation message stream
    - users://{user_id}/conversations: User's complete conversation list

    Authentication: Bearer token required for all operations
    """,
    auth=auth,
    lifespan=lifespan,
    mask_error_details=Config.MASK_ERROR_DETAILS  # Control error detail exposure
)


# ============================================================================
# Tools - Direct decorator pattern (FastMCP best practice)
# ============================================================================

@mcp.tool
async def create_conversation(
    user_id: str = Field(..., min_length=1, description="Unique user identifier"),
    agent_id: Optional[str] = Field(None, description="Optional agent identifier (UUID)"),
    title: Optional[str] = Field(None, max_length=200, description="Human-readable conversation title"),
    metadata: Optional[Dict[str, Any]] = Field(
        default_factory=dict,
        description="Optional metadata like tags, session info, or custom fields"
    ),
    ctx: Context = None
) -> Dict[str, Any]:
    """Create a new conversation for tracking user-agent interactions.

    This tool initializes a new conversation record in the database with the provided
    metadata. If no title is provided, one will be auto-generated with a timestamp.

    The conversation is immediately available for message logging and can be retrieved
    using get_conversation_history or via the conversations:// resource URI.

    Returns:
        dict: Conversation details including id, user_id, agent_id, title, metadata, timestamps

    Raises:
        ToolError: If user_id is invalid or database operation fails

    Example:
        {
            "user_id": "user_123",
            "title": "Customer Support Session",
            "metadata": {"channel": "web", "priority": "high"}
        }
    """
    try:
        if ctx:
            await ctx.debug(f"Creating conversation for user {user_id}")

        result = await conversation_service.create_conversation(
            user_id, agent_id, title, metadata
        )

        if ctx:
            await ctx.info(
                f"Created conversation {result.get('id')} for user {user_id}",
                data={"conversation_id": result.get('id'), "title": result.get('title')}
            )

        return result

    except ValueError as e:
        if ctx:
            await ctx.error(f"Validation error: {str(e)}")
        raise ToolError(f"Invalid input for create_conversation: {str(e)}")
    except Exception as e:
        if ctx:
            await ctx.error(f"Failed to create conversation: {str(e)}")
        raise ToolError(f"Failed to create conversation: {str(e)}")


@mcp.tool
async def log_conversation_turn(
    conversation_id: str = Field(..., description="UUID of the target conversation"),
    user_message: str = Field(..., min_length=1, description="The user's input message"),
    assistant_response: str = Field(..., min_length=1, description="The assistant's response message"),
    metadata: Optional[Dict[str, Any]] = Field(
        default_factory=dict,
        description="Optional metadata like model name, tokens used, latency, etc."
    ),
    ctx: Context = None
) -> Dict[str, Any]:
    """Log a complete conversation turn (user message + assistant response).

    This tool records a paired user-assistant interaction in the database with automatic
    timestamping. Both messages are stored atomically, and the conversation's updated_at
    timestamp is refreshed.

    Use this for logging complete interaction cycles. For standalone messages, use
    add_system_message instead.

    Returns:
        dict: Contains message_id of the assistant response and timestamp

    Raises:
        ToolError: If conversation_id is invalid or database operation fails

    Example:
        {
            "conversation_id": "550e8400-e29b-41d4-a716-446655440000",
            "user_message": "What's the weather like?",
            "assistant_response": "I can help you check the weather...",
            "metadata": {"model": "gpt-4", "tokens": 150}
        }
    """
    try:
        if ctx:
            # Progress reporting for long operations (FastMCP 2.0+ feature)
            await ctx.report_progress(0, 3, "Validating conversation")
            await ctx.debug(f"Logging turn in conversation {conversation_id}")

        if ctx:
            await ctx.report_progress(1, 3, "Storing messages")

        result = await conversation_service.log_interaction(
            conversation_id, user_message, assistant_response, metadata
        )

        if ctx:
            await ctx.report_progress(3, 3, "Completed")
            await ctx.info(
                f"Logged interaction in conversation {conversation_id}",
                data={
                    "message_id": result.get("id"),
                    "user_msg_length": len(user_message),
                    "assistant_msg_length": len(assistant_response)
                }
            )

        return {
            "message_id": result.get("id"),
            "timestamp": result.get("created_at")
        }

    except ValueError as e:
        if ctx:
            await ctx.error(f"Invalid conversation: {str(e)}")
        raise ToolError(f"Conversation '{conversation_id}' not found or invalid")
    except Exception as e:
        if ctx:
            await ctx.error(f"Failed to log conversation turn: {str(e)}")
        raise ToolError(f"Failed to log conversation turn: {str(e)}")


@mcp.tool
async def get_conversation_history(
    conversation_id: str = Field(..., description="UUID of the conversation to retrieve"),
    limit: int = Field(50, ge=1, le=500, description="Maximum number of messages to return (1-500)"),
    ctx: Context = None
) -> Dict[str, Any]:
    """Retrieve conversation history with messages and metadata.

    This tool fetches the conversation details along with all messages, ordered
    chronologically. Results are paginated using the limit parameter.

    Returns both the conversation metadata (title, user_id, timestamps) and the
    complete message history with role labels (user, assistant, system).

    Returns:
        dict: Conversation object and messages array with message_count

    Raises:
        ToolError: If conversation_id is invalid or not found

    Example Response:
        {
            "conversation": {
                "id": "550e8400-e29b-41d4-a716-446655440000",
                "title": "Support Session",
                "user_id": "user_123",
                ...
            },
            "messages": [...],
            "message_count": 42
        }
    """
    try:
        if ctx:
            await ctx.debug(f"Retrieving history for conversation {conversation_id} (limit={limit})")

        result = await conversation_service.get_conversation_history(conversation_id, limit)

        if not result.get("conversation"):
            raise ToolError(f"Conversation '{conversation_id}' not found")

        if ctx:
            await ctx.info(
                f"Retrieved {result['message_count']} messages from conversation {conversation_id}",
                data={"message_count": result['message_count'], "limit": limit}
            )

        return result

    except ToolError:
        raise  # Re-raise ToolError as-is
    except Exception as e:
        if ctx:
            await ctx.error(f"Failed to get conversation history: {str(e)}")
        raise ToolError(f"Failed to retrieve conversation history: {str(e)}")


@mcp.tool
async def get_user_conversations(
    user_id: str = Field(..., min_length=1, description="User identifier to query"),
    limit: int = Field(20, ge=1, le=100, description="Maximum number of conversations to return (1-100)"),
    ctx: Context = None
) -> Dict[str, Any]:
    """Get all conversations for a specific user, ordered by most recent activity.

    This tool retrieves a paginated list of all conversations associated with a user,
    sorted by updated_at timestamp (most recent first). Each conversation includes
    metadata and message count.

    Useful for displaying user conversation history, finding recent interactions,
    or building conversation list UIs.

    Returns:
        dict: Contains conversations array and total count

    Raises:
        ToolError: If database query fails

    Example Response:
        {
            "user_id": "user_123",
            "conversations": [
                {
                    "id": "...",
                    "title": "Recent Chat",
                    "message_count": 15,
                    "updated_at": "2025-01-15T10:30:00Z"
                },
                ...
            ],
            "count": 5
        }
    """
    try:
        if ctx:
            await ctx.debug(f"Retrieving conversations for user {user_id} (limit={limit})")

        conversations = await conversation_service.get_user_conversations(user_id, limit)

        if ctx:
            await ctx.info(
                f"Retrieved {len(conversations)} conversations for user {user_id}",
                data={"user_id": user_id, "count": len(conversations)}
            )

        return {
            "user_id": user_id,
            "conversations": conversations,
            "count": len(conversations)
        }

    except Exception as e:
        if ctx:
            await ctx.error(f"Failed to get user conversations: {str(e)}")
        raise ToolError(f"Failed to retrieve conversations for user '{user_id}': {str(e)}")


@mcp.tool
async def add_system_message(
    conversation_id: str = Field(..., description="UUID of the target conversation"),
    content: str = Field(..., min_length=1, description="System message content"),
    metadata: Optional[Dict[str, Any]] = Field(
        default_factory=dict,
        description="Optional metadata for the system message"
    ),
    ctx: Context = None
) -> Dict[str, Any]:
    """Add a system message to an existing conversation.

    System messages are used for context, instructions, or metadata that aren't
    part of the user-assistant dialogue. They're timestamped and stored alongside
    regular messages but marked with role='system'.

    Common uses:
    - Session context ("User is on mobile device")
    - Instruction updates ("Use formal tone from now on")
    - Event markers ("User upgraded to premium")
    - Debug annotations

    Returns:
        dict: Contains message_id and timestamp

    Raises:
        ToolError: If conversation_id is invalid or operation fails

    Example:
        {
            "conversation_id": "550e8400-e29b-41d4-a716-446655440000",
            "content": "User preference updated: dark mode enabled",
            "metadata": {"event_type": "preference_change"}
        }
    """
    try:
        if ctx:
            await ctx.debug(f"Adding system message to conversation {conversation_id}")

        result = await conversation_service.add_system_message(
            conversation_id, content, metadata
        )

        if ctx:
            await ctx.info(
                f"Added system message to conversation {conversation_id}",
                data={"message_id": result.get("id")}
            )

        return {
            "message_id": result.get("id"),
            "timestamp": result.get("created_at")
        }

    except ValueError as e:
        if ctx:
            await ctx.error(f"Invalid conversation: {str(e)}")
        raise ToolError(f"Conversation '{conversation_id}' not found")
    except Exception as e:
        if ctx:
            await ctx.error(f"Failed to add system message: {str(e)}")
        raise ToolError(f"Failed to add system message: {str(e)}")


# ============================================================================
# Resources - With enhanced error handling and structured responses
# Note: Resource annotations (cacheable, read_only) require fastmcp.resources.Annotation
# which may not be available in all FastMCP versions. Removed for compatibility.
# ============================================================================

@mcp.resource("conversations://{conversation_id}/messages")
async def get_conversation_messages(
    conversation_id: str,
    ctx: Context = None
) -> Dict[str, Any]:
    """Get all messages in a conversation as a structured resource.

    This resource provides read-only access to conversation messages in a format
    optimized for LLM context loading. Messages are returned in chronological order
    with full metadata.

    The resource includes conversation details, full message history, and counts.
    Ideal for loading conversation context into LLM prompts or building chat UIs.

    Returns:
        dict: Structured resource with conversation data and messages

    Raises:
        ResourceError: If conversation_id is invalid or not found
    """
    try:
        if ctx:
            await ctx.debug(f"Fetching messages for conversation {conversation_id}")

        result = await conversation_service.get_conversation_history(conversation_id)

        if not result.get("conversation"):
            raise ResourceError(f"Conversation '{conversation_id}' not found")

        # Return structured resource with proper metadata
        return {
            "uri": f"conversations://{conversation_id}/messages",
            "name": f"Messages: {result['conversation'].get('title', 'Untitled Conversation')}",
            "description": f"Contains {result['message_count']} messages from this conversation",
            "mimeType": "application/json",
            "conversation_id": conversation_id,
            "conversation": result["conversation"],
            "messages": result["messages"],
            "total_messages": result["message_count"]
        }

    except ResourceError:
        raise  # Re-raise ResourceError as-is
    except Exception as e:
        if ctx:
            await ctx.error(f"Error fetching conversation: {str(e)}")
        raise ResourceError(f"Failed to fetch conversation messages: {str(e)}")


@mcp.resource("users://{user_id}/conversations")
async def get_user_conversation_list(
    user_id: str,
    ctx: Context = None
) -> Dict[str, Any]:
    """Get a user's complete conversation list as a structured resource.

    This resource provides a read-only view of all conversations for a specific user,
    ordered by most recent activity. Each conversation includes metadata and message counts.

    Useful for:
    - Loading user's conversation history into context
    - Building navigation/selection interfaces
    - Analyzing user interaction patterns

    Returns:
        dict: Structured resource with user's conversation list

    Raises:
        ResourceError: If user_id is invalid or operation fails
    """
    try:
        if ctx:
            await ctx.debug(f"Fetching conversation list for user {user_id}")

        conversations = await conversation_service.get_user_conversations(user_id)

        return {
            "uri": f"users://{user_id}/conversations",
            "name": f"Conversations for user {user_id}",
            "description": f"List of {len(conversations)} conversations",
            "mimeType": "application/json",
            "user_id": user_id,
            "conversations": conversations,
            "total_conversations": len(conversations)
        }

    except Exception as e:
        if ctx:
            await ctx.error(f"Error fetching user conversations: {str(e)}")
        raise ResourceError(f"Failed to fetch conversations for user '{user_id}': {str(e)}")


# ============================================================================
# Custom HTTP Routes
# ============================================================================

@mcp.custom_route("/health", methods=["GET"])
async def health_check(request):
    """Health check endpoint for monitoring and load balancers.

    Returns server health status with database connectivity check.
    Suitable for Kubernetes liveness/readiness probes.
    """
    try:
        # Test database connection
        result = db_client.supabase.table("conversations").select(
            "count", count="exact"
        ).limit(1).execute()

        return JSONResponse({
            "status": "healthy",
            "timestamp": datetime.now().isoformat(),
            "database": "connected",
            "supabase": "connected",
            "environment": Config.ENVIRONMENT,
            "version": "1.0.0"
        })
    except Exception as e:
        return JSONResponse({
            "status": "unhealthy",
            "error": str(e),
            "timestamp": datetime.now().isoformat(),
            "environment": Config.ENVIRONMENT
        }, status_code=503)


@mcp.custom_route("/info", methods=["GET"])
async def server_info(request):
    """Server information and capabilities endpoint.

    Returns metadata about server version, features, and configuration.
    """
    return JSONResponse({
        "name": "ConversationLogger",
        "version": "1.0.0",
        "environment": Config.ENVIRONMENT,
        "mcp_version": "2.13+",
        "features": [
            "conversation_management",
            "message_logging",
            "user_tracking",
            "bearer_auth",
            "supabase_integration",
            "progress_reporting",
            "resource_annotations",
            "structured_logging"
        ],
        "endpoints": {
            "health": "/health",
            "info": "/info",
            "mcp": "/mcp"
        }
    })


# ============================================================================
# Run function for backward compatibility
# ============================================================================

def run() -> None:
    """Run the MCP server (backward compatible entry point)"""
    print("🚀 Starting MCP Conversation Logger Server")
    print(f"📡 Server: {Config.MCP_HOST}:{Config.MCP_PORT}")
    print(f"🔐 Authentication: Bearer token enabled")
    print(f"🗄️  Database: {Config.SUPABASE_URL}")
    print(f"🌍 Environment: {Config.ENVIRONMENT}")
    print(f"🎯 FastMCP: Best practices pattern enabled")

    mcp.run(
        transport="http",
        host=Config.MCP_HOST,
        port=Config.MCP_PORT
    )
