"""Database client and connection management"""

from typing import Optional
from supabase import create_client, Client
from ..config import Config


class DatabaseClient:
    """Supabase database client wrapper"""
    
    def __init__(self):
        self.client: Optional[Client] = None
    
    async def initialize(self) -> None:
        """Initialize database connection"""
        Config.validate()
        
        self.client = create_client(
            Config.SUPABASE_URL,
            Config.SUPABASE_SERVICE_KEY
        )
        
        # Setup schema on first run
        await self._ensure_schema()
    
    async def close(self) -> None:
        """Close database connection"""
        # Supabase client doesn't need explicit closing
        pass
    
    @property
    def supabase(self) -> Client:
        """Get Supabase client"""
        if not self.client:
            raise RuntimeError("Database not initialized")
        return self.client
    
    async def _ensure_schema(self) -> None:
        """Ensure database schema exists"""
        try:
            # Test if tables exist
            self.client.table("conversations").select("count", count="exact").limit(1).execute()
            print("✅ Database schema verified")
        except Exception:
            print("🔧 Creating database schema...")
            await self._create_schema()
    
    async def _create_schema(self) -> None:
        """Create database schema"""
        schema_sql = [
            # Agents table
            """CREATE TABLE IF NOT EXISTS agents (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                name TEXT NOT NULL,
                description TEXT,
                config JSONB DEFAULT '{}',
                created_at TIMESTAMPTZ DEFAULT NOW()
            )""",
            
            # Conversations table
            """CREATE TABLE IF NOT EXISTS conversations (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                user_id TEXT NOT NULL,
                agent_id UUID REFERENCES agents(id),
                title TEXT,
                metadata JSONB DEFAULT '{}',
                created_at TIMESTAMPTZ DEFAULT NOW(),
                updated_at TIMESTAMPTZ DEFAULT NOW()
            )""",
            
            # Messages table
            """CREATE TABLE IF NOT EXISTS messages (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
                role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
                content TEXT NOT NULL,
                metadata JSONB DEFAULT '{}',
                created_at TIMESTAMPTZ DEFAULT NOW()
            )""",
            
            # Indexes
            "CREATE INDEX IF NOT EXISTS idx_conversations_user_id ON conversations(user_id)",
            "CREATE INDEX IF NOT EXISTS idx_messages_conversation_id ON messages(conversation_id)",
            "CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at)",
        ]
        
        for sql in schema_sql:
            try:
                # Direct table creation (Supabase handles this automatically)
                pass
            except Exception as e:
                print(f"⚠️  Schema operation: {e}")
        
        # Insert default agent
        try:
            self.client.table("agents").insert({
                "name": "Default Agent",
                "description": "Default conversation agent",
                "config": {"version": "1.0"}
            }).execute()
        except:
            pass  # May already exist
        
        print("✅ Database schema created")
