#!/bin/bash

# Script to fix import paths after migration
echo "🔧 Fixing import paths..."

# Function to update imports in a file
fix_imports() {
    local file="$1"
    
    # Skip if file doesn't exist or is not readable
    [[ ! -f "$file" ]] && return
    
    # Fix UI component imports
    sed -i '' 's|@/components/ui/|@components/ui/|g' "$file"
    
    # Fix hook imports
    sed -i '' 's|@/hooks/|@hooks/|g' "$file"
    
    # Fix type imports
    sed -i '' 's|@/types/|@types/|g' "$file"
    
    # Fix service imports
    sed -i '' 's|@/services/|@services/|g' "$file"
    
    # Fix config imports
    sed -i '' 's|@/config/|@config/|g' "$file"
    
    # Fix lib imports
    sed -i '' 's|@/lib/|@/lib/|g' "$file"
}

# Fix all TypeScript/TSX files in features
echo "Fixing feature files..."
find src/features -type f \( -name "*.ts" -o -name "*.tsx" \) | while read file; do
    fix_imports "$file"
done

# Fix all TypeScript/TSX files in shared
echo "Fixing shared files..."
find src/shared -type f \( -name "*.ts" -o -name "*.tsx" \) | while read file; do
    fix_imports "$file"
done

# Fix all TypeScript/TSX files in pages
echo "Fixing page files..."
find src/pages -type f \( -name "*.ts" -o -name "*.tsx" \) | while read file; do
    fix_imports "$file"
done

# Fix all TypeScript/TSX files in core
echo "Fixing core files..."
find src/core -type f \( -name "*.ts" -o -name "*.tsx" \) | while read file; do
    fix_imports "$file"
done

echo "✅ Import path fixes complete!"
echo ""
echo "Now manually fix relative imports in feature-specific files:"
echo "- Interview feature files should use @interview/* or relative paths"
echo "- Profile feature files should use @profile/* or relative paths"
echo "- etc."
