#!/usr/bin/env python3
"""
Configuration validation script for MCP Conversation Logger
"""
import os
import sys
from typing import List, Tuple

def validate_config() -> Tuple[bool, List[str]]:
    """Validate environment configuration"""
    errors = []
    warnings = []
    
    # Required variables
    required_vars = [
        "MCP_AUTH_TOKEN",
        "SUPABASE_URL", 
        "SUPABASE_SERVICE_KEY",
        "SUPABASE_ANON_KEY"
    ]
    
    # Check required variables
    for var in required_vars:
        value = os.getenv(var)
        if not value:
            errors.append(f"❌ Missing required environment variable: {var}")
        elif var == "MCP_AUTH_TOKEN":
            if len(value) < 32:
                warnings.append(f"⚠️  {var} should be at least 32 characters for security")
            if not value.startswith("mcp_"):
                warnings.append(f"⚠️  {var} should start with 'mcp_' prefix")
        elif var.startswith("SUPABASE_"):
            if "your-project" in value or "example" in value:
                errors.append(f"❌ {var} contains placeholder value")
    
    # Check optional variables with defaults
    optional_vars = {
        "MCP_PORT": "8000",
        "MCP_HOST": "0.0.0.0", 
        "MCP_LOG_LEVEL": "info",
        "DATABASE_POOL_SIZE": "10",
        "DATABASE_TIMEOUT": "30",
        "ENVIRONMENT": "production"
    }
    
    for var, default in optional_vars.items():
        value = os.getenv(var, default)
        if var == "MCP_PORT":
            try:
                port = int(value)
                if port < 1 or port > 65535:
                    errors.append(f"❌ {var} must be between 1-65535")
            except ValueError:
                errors.append(f"❌ {var} must be a valid integer")
        elif var == "MCP_LOG_LEVEL":
            if value not in ["debug", "info", "warning", "error"]:
                warnings.append(f"⚠️  {var} should be one of: debug, info, warning, error")
    
    # Validate Supabase URL format
    supabase_url = os.getenv("SUPABASE_URL", "")
    if supabase_url and not supabase_url.startswith("https://"):
        errors.append("❌ SUPABASE_URL must start with https://")
    if supabase_url and not ".supabase.co" in supabase_url:
        warnings.append("⚠️  SUPABASE_URL should contain .supabase.co")
    
    return len(errors) == 0, errors + warnings

def main():
    """Main validation function"""
    print("🔍 Validating MCP Server Configuration...")
    print("=" * 50)
    
    # Load .env file if it exists
    env_file = ".env"
    if os.path.exists(env_file):
        print(f"📄 Loading {env_file}")
        with open(env_file) as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    key, value = line.split("=", 1)
                    os.environ[key] = value
    else:
        print(f"⚠️  No {env_file} file found, using system environment")
    
    # Validate configuration
    is_valid, messages = validate_config()
    
    # Print results
    print("\n📋 Validation Results:")
    print("-" * 30)
    
    for message in messages:
        print(message)
    
    if is_valid:
        print("\n✅ Configuration is valid!")
        print("\n🚀 Ready to start MCP server:")
        print("   docker-compose up mcpserver")
        print("   # OR for development:")
        print("   uv run python main.py")
        sys.exit(0)
    else:
        print("\n❌ Configuration has errors!")
        print("\n🔧 Fix the errors above and run validation again:")
        print("   python validate-config.py")
        sys.exit(1)

if __name__ == "__main__":
    main()
