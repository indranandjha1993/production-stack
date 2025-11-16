"""Configuration management for MCP server"""

import os
from typing import Optional


class Config:
    """Centralized configuration management"""

    # MCP Server
    MCP_AUTH_TOKEN: str = os.getenv("MCP_AUTH_TOKEN", "mcp_secure_token_2025_change_in_production")
    MCP_PORT: int = int(os.getenv("MCP_PORT", "8000"))
    MCP_HOST: str = os.getenv("MCP_HOST", "0.0.0.0")
    MCP_LOG_LEVEL: str = os.getenv("MCP_LOG_LEVEL", "info")

    # FastMCP 2.0+ Features
    MASK_ERROR_DETAILS: bool = os.getenv("MASK_ERROR_DETAILS", "false").lower() == "true"

    # Supabase
    SUPABASE_URL: Optional[str] = os.getenv("SUPABASE_URL")
    SUPABASE_SERVICE_KEY: Optional[str] = os.getenv("SUPABASE_SERVICE_KEY")
    SUPABASE_ANON_KEY: Optional[str] = os.getenv("SUPABASE_ANON_KEY")

    # Database
    DATABASE_POOL_SIZE: int = int(os.getenv("DATABASE_POOL_SIZE", "10"))
    DATABASE_TIMEOUT: int = int(os.getenv("DATABASE_TIMEOUT", "30"))

    # Environment
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    DOMAIN_NAME: str = os.getenv("DOMAIN_NAME", "localhost")
    
    @classmethod
    def validate(cls) -> None:
        """Validate required configuration"""
        required = ["SUPABASE_URL", "SUPABASE_SERVICE_KEY"]
        missing = [key for key in required if not getattr(cls, key)]
        if missing:
            raise ValueError(f"Missing required config: {missing}")
    
    @classmethod
    def is_production(cls) -> bool:
        """Check if running in production"""
        return cls.ENVIRONMENT.lower() == "production"
