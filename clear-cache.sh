#!/bin/bash

echo "🔄 Clearing VS Code cache and restarting TypeScript server..."

# Remove VS Code cache if it exists
if [ -d ".vscode" ]; then
    echo "Cleaning .vscode directory..."
    rm -rf .vscode/.cache 2>/dev/null || true
fi

# Remove TypeScript build info
echo "Removing TypeScript build cache..."
rm -f tsconfig.tsbuildinfo 2>/dev/null || true
rm -f src/tsconfig.tsbuildinfo 2>/dev/null || true

# Remove any stale components folder
if [ -d "src/components" ]; then
    if [ -z "$(ls -A src/components 2>/dev/null)" ]; then
        echo "Removing empty src/components folder..."
        rmdir src/components 2>/dev/null || true
    fi
fi

# Clear node_modules cache
echo "Clearing node modules cache..."
rm -rf node_modules/.vite 2>/dev/null || true
rm -rf node_modules/.cache 2>/dev/null || true

echo "✅ Cache cleared!"
echo ""
echo "📝 Next steps:"
echo "   1. In VS Code, press Cmd+Shift+P (Mac) or Ctrl+Shift+P (Windows/Linux)"
echo "   2. Type: 'TypeScript: Restart TS Server'"
echo "   3. Press Enter"
echo ""
echo "This will reload the TypeScript language server and clear all cached errors."
