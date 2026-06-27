#!/bin/bash

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "🔧 Killing dev ports..."
lsof -t -i:3000 -i:4200 -i:4321 | xargs kill -9 2>/dev/null || true

echo "🚀 Starting development environment..."
pnpm exec run-pty run-pty.json
