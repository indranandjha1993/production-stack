#!/bin/bash
set -e

echo "🚀 Building Orrava App..."

# Install dependencies
npm ci --silent

# Build the application
npm run build

echo "✅ Build completed successfully!"
echo "📊 Build output:"
ls -la dist/
