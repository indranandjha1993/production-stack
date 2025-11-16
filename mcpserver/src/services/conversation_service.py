"""Business logic for conversation management"""

from typing import Dict, Any, Optional, List
from datetime import datetime
from ..models import ConversationCreate, ConversationMessage
from ..database.repositories import ConversationRepository, MessageRepository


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
    
    async def log_interaction(
        self, 
        conversation_id: str, 
        user_message: str, 
        assistant_response: str, 
        metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """Log a complete user-assistant interaction"""
        
        if metadata is None:
            metadata = {}
        
        timestamp = datetime.now().isoformat()
        
        # Add user message
        user_msg = ConversationMessage(
            role="user",
            content=user_message,
            metadata={**metadata, "timestamp": timestamp, "type": "user_input"}
        )
        await self.message_repo.add_message(conversation_id, user_msg)
        
        # Add assistant response
        assistant_msg = ConversationMessage(
            role="assistant",
            content=assistant_response,
            metadata={**metadata, "timestamp": timestamp, "type": "assistant_response"}
        )
        result = await self.message_repo.add_message(conversation_id, assistant_msg)
        
        # Update conversation timestamp
        await self.conversation_repo.update_conversation_timestamp(conversation_id)
        
        return result
    
    async def get_conversation_history(
        self, 
        conversation_id: str, 
        limit: int = 50
    ) -> Dict[str, Any]:
        """Get conversation with message history"""
        
        # Get conversation details
        conversation = await self.conversation_repo.get_conversation(conversation_id)
        if not conversation:
            raise ValueError(f"Conversation {conversation_id} not found")
        
        # Get messages
        messages = await self.message_repo.get_conversation_messages(conversation_id, limit)
        
        return {
            "conversation": conversation,
            "messages": messages,
            "message_count": len(messages)
        }
    
    async def get_user_conversations(
        self, 
        user_id: str, 
        limit: int = 20
    ) -> List[Dict[str, Any]]:
        """Get all conversations for a user"""
        
        conversations = await self.conversation_repo.get_user_conversations(user_id, limit)
        
        # Enrich with message counts
        for conv in conversations:
            conv["message_count"] = await self.message_repo.get_message_count(conv["id"])
        
        return conversations
    
    async def add_system_message(
        self, 
        conversation_id: str, 
        content: str, 
        metadata: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """Add a system message to conversation"""
        
        if metadata is None:
            metadata = {}
        
        system_msg = ConversationMessage(
            role="system",
            content=content,
            metadata={**metadata, "timestamp": datetime.now().isoformat(), "type": "system"}
        )
        
        result = await self.message_repo.add_message(conversation_id, system_msg)
        await self.conversation_repo.update_conversation_timestamp(conversation_id)
        
        return result
