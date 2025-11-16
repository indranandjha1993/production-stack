#!/usr/bin/env python3
"""
Production-Ready MCP Server Entry Point
Refactored to FastMCP 2.0+ best practices with module-level server pattern
"""

from src.mcp.server import mcp, run


def main():
    """Main entry point for the MCP server"""
    run()


if __name__ == "__main__":
    main()
