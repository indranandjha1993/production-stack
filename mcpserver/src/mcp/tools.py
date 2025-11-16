"""MCP tools for conversation management"""

from typing import Dict, Any, Optional
from fastmcp import Context
from ..services.conversation_service import ConversationService


class ConversationTools:
    """MCP tools for conversation operations"""
    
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
    
    async def log_conversation_turn(
        self,
        conversation_id: str,
        user_message: str,
        assistant_response: str,
        metadata: Optional[Dict[str, Any]] = None,
        ctx: Optional[Context] = None
    ) -> Dict[str, Any]:
        """Log a complete conversation turn (user message + assistant response)"""
        try:
            result = await self.service.log_interaction(
                conversation_id, user_message, assistant_response, metadata
            )
            
            if ctx:
                await ctx.info(f"Logged interaction in conversation {conversation_id}")
            
            return {
                "success": True,
                "message_id": result.get("id"),
                "timestamp": result.get("created_at")
            }
        except Exception as e:
            if ctx:
                await ctx.error(f"Failed to log conversation: {str(e)}")
            return {"success": False, "error": str(e)}
    
    async def get_conversation_history(
        self,
        conversation_id: str,
        limit: int = 50,
        ctx: Optional[Context] = None
    ) -> Dict[str, Any]:
        """Retrieve conversation history with pagination"""
        try:
            result = await self.service.get_conversation_history(conversation_id, limit)
            
            if ctx:
                await ctx.info(f"Retrieved {result['message_count']} messages from conversation {conversation_id}")
            
            return {
                "success": True,
                "conversation_id": conversation_id,
                **result
            }
        except Exception as e:
            if ctx:
                await ctx.error(f"Failed to get conversation history: {str(e)}")
            return {"success": False, "error": str(e)}
    
    async def get_user_conversations(
        self,
        user_id: str,
        limit: int = 20,
        ctx: Optional[Context] = None
    ) -> Dict[str, Any]:
        """Get all conversations for a specific user"""
        try:
            conversations = await self.service.get_user_conversations(user_id, limit)
            
            if ctx:
                await ctx.info(f"Retrieved {len(conversations)} conversations for user {user_id}")
            
            return {
                "success": True,
                "user_id": user_id,
                "conversations": conversations,
                "count": len(conversations)
            }
        except Exception as e:
            if ctx:
                await ctx.error(f"Failed to get user conversations: {str(e)}")
            return {"success": False, "error": str(e)}
    
    async def add_system_message(
        self,
        conversation_id: str,
        content: str,
        metadata: Optional[Dict[str, Any]] = None,
        ctx: Optional[Context] = None
    ) -> Dict[str, Any]:
        """Add a system message to conversation"""
        try:
            result = await self.service.add_system_message(conversation_id, content, metadata)
            
            if ctx:
                await ctx.info(f"Added system message to conversation {conversation_id}")
            
            return {
                "success": True,
                "message_id": result.get("id"),
                "timestamp": result.get("created_at")
            }
        except Exception as e:
            if ctx:
                await ctx.error(f"Failed to add system message: {str(e)}")
            return {"success": False, "error": str(e)}
