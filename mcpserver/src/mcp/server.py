"""MCP server setup and configuration"""

from contextlib import asynccontextmanager
from fastmcp import FastMCP, Context
from fastmcp.server.auth import StaticTokenVerifier
from starlette.responses import JSONResponse
from datetime import datetime

from ..config import Config
from ..database.client import DatabaseClient
from ..database.repositories import ConversationRepository, MessageRepository
from ..services.conversation_service import ConversationService
from .tools import ConversationTools
from .resources import ConversationResources


class MCPServer:
    """Main MCP server class"""
    
    def __init__(self):
        self.db_client = DatabaseClient()
        self.conversation_repo = ConversationRepository(self.db_client)
        self.message_repo = MessageRepository(self.db_client)
        self.conversation_service = ConversationService(self.conversation_repo, self.message_repo)
        self.tools = ConversationTools(self.conversation_service)
        self.resources = ConversationResources(self.conversation_service)
        self.mcp = self._create_server()
    
    def _create_server(self) -> FastMCP:
        """Create and configure FastMCP server"""
        
        # Server lifespan management
        @asynccontextmanager
        async def lifespan(app):
            # Startup
            await self.db_client.initialize()
            print("✅ MCP server initialized")
            yield
            # Shutdown
            await self.db_client.close()
            print("✅ MCP server shutdown")
        
        # Create server with auth
        auth = StaticTokenVerifier(tokens={
            Config.MCP_AUTH_TOKEN: {
                "client_id": "mcp-client",
                "scopes": ["read", "write"]
            }
        })
        
        mcp = FastMCP(
            name="ConversationLogger",
            instructions="""
            This server manages agent-user conversations with structured logging to Supabase.
            Use the conversation tools to track interactions and maintain conversation history.
            
            Available tools:
            - create_conversation: Start a new conversation
            - log_conversation_turn: Log user-assistant interaction
            - get_conversation_history: Retrieve conversation messages
            - get_user_conversations: Get all user conversations
            - add_system_message: Add system messages
            
            Available resources:
            - conversations://{conversation_id}/messages: Get conversation messages
            - users://{user_id}/conversations: Get user conversation list
            """,
            auth=auth,
            lifespan=lifespan
        )
        
        # Register tools
        self._register_tools(mcp)
        
        # Register resources
        self._register_resources(mcp)
        
        # Register custom routes
        self._register_routes(mcp)
        
        return mcp
    
    def _register_tools(self, mcp: FastMCP) -> None:
        """Register MCP tools"""
        
        @mcp.tool
        async def create_conversation(
            user_id: str,
            agent_id: str = None,
            title: str = None,
            metadata: dict = None,
            ctx: Context = None
        ):
            """Create a new conversation for tracking user-agent interactions"""
            return await self.tools.create_conversation(user_id, agent_id, title, metadata, ctx)
        
        @mcp.tool
        async def log_conversation_turn(
            conversation_id: str,
            user_message: str,
            assistant_response: str,
            metadata: dict = None,
            ctx: Context = None
        ):
            """Log a complete conversation turn (user message + assistant response)"""
            return await self.tools.log_conversation_turn(
                conversation_id, user_message, assistant_response, metadata, ctx
            )
        
        @mcp.tool
        async def get_conversation_history(
            conversation_id: str,
            limit: int = 50,
            ctx: Context = None
        ):
            """Retrieve conversation history with pagination"""
            return await self.tools.get_conversation_history(conversation_id, limit, ctx)
        
        @mcp.tool
        async def get_user_conversations(
            user_id: str,
            limit: int = 20,
            ctx: Context = None
        ):
            """Get all conversations for a specific user"""
            return await self.tools.get_user_conversations(user_id, limit, ctx)
        
        @mcp.tool
        async def add_system_message(
            conversation_id: str,
            content: str,
            metadata: dict = None,
            ctx: Context = None
        ):
            """Add a system message to conversation"""
            return await self.tools.add_system_message(conversation_id, content, metadata, ctx)
    
    def _register_resources(self, mcp: FastMCP) -> None:
        """Register MCP resources"""
        
        @mcp.resource("conversations://{conversation_id}/messages")
        async def get_conversation_messages(conversation_id: str, ctx: Context = None):
            """Get all messages in a conversation as a resource"""
            return await self.resources.get_conversation_messages(conversation_id, ctx)
        
        @mcp.resource("users://{user_id}/conversations")
        async def get_user_conversation_list(user_id: str, ctx: Context = None):
            """Get user's conversation list as a resource"""
            return await self.resources.get_user_conversation_list(user_id, ctx)
    
    def _register_routes(self, mcp: FastMCP) -> None:
        """Register custom HTTP routes"""
        
        @mcp.custom_route("/health", methods=["GET"])
        async def health_check(request):
            """Health check endpoint for monitoring"""
            try:
                # Test database connection
                result = self.db_client.supabase.table("conversations").select(
                    "count", count="exact"
                ).limit(1).execute()
                
                return JSONResponse({
                    "status": "healthy",
                    "timestamp": datetime.now().isoformat(),
                    "database": "connected",
                    "supabase": "connected",
                    "environment": Config.ENVIRONMENT
                })
            except Exception as e:
                return JSONResponse({
                    "status": "unhealthy",
                    "error": str(e),
                    "timestamp": datetime.now().isoformat()
                }, status_code=503)
        
        @mcp.custom_route("/info", methods=["GET"])
        async def server_info(request):
            """Server information endpoint"""
            return JSONResponse({
                "name": "ConversationLogger",
                "version": "1.0.0",
                "environment": Config.ENVIRONMENT,
                "features": [
                    "conversation_management",
                    "message_logging",
                    "user_tracking",
                    "bearer_auth",
                    "supabase_integration"
                ]
            })
    
    def run(self) -> None:
        """Run the MCP server"""
        print("🚀 Starting MCP Conversation Logger Server")
        print(f"📡 Server will run on {Config.MCP_HOST}:{Config.MCP_PORT}")
        print(f"🔐 Bearer token auth enabled")
        print(f"🗄️  Supabase URL: {Config.SUPABASE_URL}")
        print(f"🌍 Environment: {Config.ENVIRONMENT}")
        
        self.mcp.run(
            transport="http",
            host=Config.MCP_HOST,
            port=Config.MCP_PORT
        )
