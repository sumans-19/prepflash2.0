#!/bin/bash

echo "🔧 Fixing all remaining import errors across the entire project..."

# Fix all @/ prefix imports that should use aliases
echo "Step 1: Fixing @/ imports..."
find src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i '' \
    -e 's|from '\''@/components/ui/|from '\''@components/ui/|g' \
    -e 's|from "@/components/ui/|from "@components/ui/|g' \
    -e 's|from '\''@/hooks/|from '\''@hooks/|g' \
    -e 's|from "@/hooks/|from "@hooks/|g' \
    -e 's|from '\''@/lib/|from '\''@/lib/|g' \
    -e 's|from "@/lib/|from "@/lib/|g' \
    {} \;

# Ensure all type imports use @/types (which re-exports from core/types)
echo "Step 2: Standardizing type imports..."
find src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i '' \
    -e 's|from '\''@core/types'\''|from '\''@/types'\''|g' \
    -e 's|from "@core/types"|from "@/types"|g' \
    -e 's|from '\''@types'\''|from '\''@/types'\''|g' \
    -e 's|from "@types"|from "@/types"|g' \
    {} \;

# Fix relative imports in old src/components files (if any remain)
echo "Step 3: Checking for unmigrated files..."
if [ -d "src/components" ]; then
    find src/components -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i '' \
        -e 's|from '\''\.\./hooks/|from '\''@hooks/|g' \
        -e 's|from "\.\./hooks/|from "@hooks/|g' \
        -e 's|from '\''\.\./config/|from '\''@config/|g' \
        -e 's|from "\.\./config/|from "@config/|g' \
        -e 's|from '\''\.\./types/|from '\''@/types/|g' \
        -e 's|from "\.\./types/|from "@/types/|g' \
        {} \;
fi

# Fix type imports specifically
echo "Step 4: Fixing specific type paths..."
find src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i '' \
    -e 's|from '\''@/types/profile'\''|from '\''@/types/profile'\''|g' \
    -e 's|from "@/types/profile"|from "@/types/profile"|g' \
    -e 's|from '\''@/types/index'\''|from '\''@/types'\''|g' \
    -e 's|from "@/types/index"|from "@/types"|g' \
    {} \;

# Fix any remaining relative paths that should be absolute
echo "Step 5: Converting remaining relative imports..."
find src/features -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i '' \
    -e 's|from '\''\.\./\.\./hooks/|from '\''@hooks/|g' \
    -e 's|from "\.\./\.\./hooks/|from "@hooks/|g' \
    -e 's|from '\''\.\./\.\./config/|from '\''@config/|g' \
    -e 's|from "\.\./\.\./config/|from "@config/|g' \
    -e 's|from '\''\.\./\.\./lib/|from '\''@/lib/|g' \
    -e 's|from "\.\./\.\./lib/|from "@/lib/|g' \
    {} \;

# Fix double slashes in paths
echo "Step 6: Cleaning up path inconsistencies..."
find src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i '' \
    -e 's|@components//|@components/|g' \
    -e 's|@hooks//|@hooks/|g' \
    -e 's|@/lib//|@/lib/|g' \
    {} \;

echo "✅ All import fixes applied!"
echo ""
echo "📊 Summary:"
echo "   - Fixed @/components/ui imports → @components/ui"  
echo "   - Fixed @/hooks imports → @hooks"
echo "   - Standardized all type imports → @/types"
echo "   - Fixed relative imports in features"
echo "   - Cleaned up path inconsistencies"
echo ""
echo "🔄 Server should auto-reload. Check for any remaining errors."
