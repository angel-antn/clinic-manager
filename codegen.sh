#!/bin/bash

# Runs GraphQL code generation for all client apps.
# Run get_api_schema.sh first to update the schema files.
#
# Usage: bash codegen.sh

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "=== Angular GraphQL Codegen ==="
(cd apps/web && pnpm exec graphql-codegen --config codegen.ts)

echo ""
echo "=== Flutter build_runner Codegen ==="
(cd apps/mobile && fvm flutter pub run build_runner build --delete-conflicting-outputs)

echo ""
echo "✅ Codegen complete."
