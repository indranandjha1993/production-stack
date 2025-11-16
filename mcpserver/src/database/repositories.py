"""Database repositories for data access"""

from typing import List, Dict, Any, Optional
from datetime import datetime
from ..models import ConversationCreate, ConversationMessage
from .client import DatabaseClient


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
    
    async def get_conversation(self, conversation_id: str) -> Optional[Dict[str, Any]]:
        """Get conversation by ID"""
        result = self.db.supabase.table("conversations").select("*").eq(
            "id", conversation_id
        ).single().execute()
        
        return result.data if result.data else None
    
    async def get_user_conversations(self, user_id: str, limit: int = 20) -> List[Dict[str, Any]]:
        """Get user's conversations"""
        result = self.db.supabase.table("conversations").select(
            "*, messages(count)"
        ).eq("user_id", user_id).order("updated_at", desc=True).limit(limit).execute()
        
        return result.data or []
    
    async def update_conversation_timestamp(self, conversation_id: str) -> None:
        """Update conversation's updated_at timestamp"""
        self.db.supabase.table("conversations").update({
            "updated_at": datetime.now().isoformat()
        }).eq("id", conversation_id).execute()


class MessageRepository:
    """Repository for message data access"""
    
    def __init__(self, db_client: DatabaseClient):
        self.db = db_client
    
    async def add_message(self, conversation_id: str, message: ConversationMessage) -> Dict[str, Any]:
        """Add message to conversation"""
        result = self.db.supabase.table("messages").insert({
            "conversation_id": conversation_id,
            "role": message.role,
            "content": message.content,
            "metadata": message.metadata
        }).execute()
        
        return result.data[0] if result.data else {}
    
    async def get_conversation_messages(self, conversation_id: str, limit: int = 50) -> List[Dict[str, Any]]:
        """Get messages for a conversation"""
        result = self.db.supabase.table("messages").select("*").eq(
            "conversation_id", conversation_id
        ).order("created_at", desc=False).limit(limit).execute()
        
        return result.data or []
    
    async def get_message_count(self, conversation_id: str) -> int:
        """Get message count for conversation"""
        result = self.db.supabase.table("messages").select(
            "count", count="exact"
        ).eq("conversation_id", conversation_id).execute()
        
        return result.count or 0


class AgentRepository:
    """Repository for agent data access"""
    
    def __init__(self, db_client: DatabaseClient):
        self.db = db_client
    
    async def get_agent(self, agent_id: str) -> Optional[Dict[str, Any]]:
        """Get agent by ID"""
        result = self.db.supabase.table("agents").select("*").eq(
            "id", agent_id
        ).single().execute()
        
        return result.data if result.data else None
    
    async def list_agents(self, limit: int = 50) -> List[Dict[str, Any]]:
        """List all agents"""
        result = self.db.supabase.table("agents").select("*").limit(limit).execute()
        
        return result.data or []
    
    async def create_agent(self, name: str, description: str = None, config: Dict[str, Any] = None) -> Dict[str, Any]:
        """Create new agent"""
        result = self.db.supabase.table("agents").insert({
            "name": name,
            "description": description,
            "config": config or {}
        }).execute()
        
        return result.data[0] if result.data else {}
