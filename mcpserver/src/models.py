"""Data models for MCP server"""

from datetime import datetime
from typing import Optional, Dict, Any
from pydantic import BaseModel, Field
from uuid import UUID


class ConversationMessage(BaseModel):
    """Message within a conversation"""
    role: str = Field(..., description="Message role: user, assistant, or system")
    content: str = Field(..., description="Message content")
    metadata: Dict[str, Any] = Field(default_factory=dict)


class ConversationCreate(BaseModel):
    """Request to create a new conversation"""
    user_id: str = Field(..., description="User identifier")
    agent_id: Optional[str] = Field(None, description="Agent identifier")
    title: Optional[str] = Field(None, description="Conversation title")
    metadata: Dict[str, Any] = Field(default_factory=dict)


class ConversationResponse(BaseModel):
    """Conversation response model"""
    id: str
    user_id: str
    agent_id: Optional[str]
    title: Optional[str]
    metadata: Dict[str, Any]
    created_at: datetime
    updated_at: datetime


class MessageResponse(BaseModel):
    """Message response model"""
    id: str
    conversation_id: str
    role: str
    content: str
    metadata: Dict[str, Any]
    created_at: datetime


class Agent(BaseModel):
    """Agent model"""
    id: Optional[str] = None
    name: str
    description: Optional[str] = None
    config: Dict[str, Any] = Field(default_factory=dict)
    created_at: Optional[datetime] = None
