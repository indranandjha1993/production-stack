"""MCP resources for conversation data access"""

from typing import Dict, Any, Optional
from fastmcp import Context
from ..services.conversation_service import ConversationService


class ConversationResources:
    """MCP resources for conversation data"""
    
    def __init__(self, conversation_service: ConversationService):
        self.service = conversation_service
    
    async def get_conversation_messages(
        self, 
        conversation_id: str, 
        ctx: Optional[Context] = None
    ) -> Dict[str, Any]:
        """Get all messages in a conversation as a resource"""
        try:
            result = await self.service.get_conversation_history(conversation_id)
            return {
                "conversation_id": conversation_id,
                "conversation": result["conversation"],
                "messages": result["messages"],
                "total_messages": result["message_count"]
            }
        except Exception as e:
            return {"error": str(e), "conversation_id": conversation_id}
    
    async def get_user_conversation_list(
        self, 
        user_id: str, 
        ctx: Optional[Context] = None
    ) -> Dict[str, Any]:
        """Get user's conversation list as a resource"""
        try:
            conversations = await self.service.get_user_conversations(user_id)
            return {
                "user_id": user_id,
                "conversations": conversations,
                "total_conversations": len(conversations)
            }
        except Exception as e:
            return {"error": str(e), "user_id": user_id}
