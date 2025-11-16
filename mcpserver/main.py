#!/usr/bin/env python3
"""
Production-Ready MCP Server Entry Point
Clean, modular architecture with proper separation of concerns
"""

from src.mcp.server import MCPServer


def main():
    """Main entry point for the MCP server"""
    server = MCPServer()
    server.run()


if __name__ == "__main__":
    main()
