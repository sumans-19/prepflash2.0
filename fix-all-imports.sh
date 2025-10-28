#!/bin/bash

# Comprehensive import fixer script
echo "🔧 Fixing all import paths across the project..."

# Fix @types/index to @core/types/index
echo "Fixing type imports..."
find src -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "@types/index"|from "@core/types/index"|g' {} +
find src -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "@types/legacy"|from "@core/types/legacy"|g' {} +

# Fix interview feature relative imports
echo "Fixing interview feature imports..."
find src/features/interview -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./services/|from "@interview/services/|g' {} +
find src/features/interview -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./types/|from "@core/types/|g' {} +
find src/features/interview -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./hooks/|from "@interview/hooks/|g' {} +

# Fix profile feature relative imports
echo "Fixing profile feature imports..."
find src/features/profile -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./services/|from "@profile/services/|g' {} +
find src/features/profile -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./hooks/|from "@hooks/|g' {} +
find src/features/profile -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./config/|from "@profile/config/|g' {} +

# Fix aptitude feature relative imports
echo "Fixing aptitude feature imports..."
find src/features/aptitude -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./services/|from "@aptitude/services/|g' {} +
find src/features/aptitude -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./types/|from "@core/types/|g' {} +

# Fix community feature relative imports
echo "Fixing community feature imports..."
find src/features/community -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./services/|from "@community/services/|g' {} +
find src/features/community -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./types/|from "@core/types/|g' {} +

# Fix learning feature relative imports
echo "Fixing learning feature imports..."
find src/features/learning -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./services/|from "@learning/services/|g' {} +

# Fix jobs feature relative imports
echo "Fixing jobs feature imports..."
find src/features/jobs -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./services/|from "@jobs/services/|g' {} +

# Fix projects feature relative imports
echo "Fixing projects feature imports..."
find src/features/projects -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./services/|from "@projects/services/|g' {} +

# Fix resume feature relative imports
echo "Fixing resume feature imports..."
find src/features/resume -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./services/|from "@resume/services/|g' {} +

# Fix prep-kit feature relative imports
echo "Fixing prep-kit feature imports..."
find src/features/prep-kit -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./services/|from "@prep-kit/services/|g' {} +
find src/features/prep-kit -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./types/|from "@core/types/|g' {} +

# Fix behavioral feature relative imports
echo "Fixing behavioral feature imports..."
find src/features/behavioral -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./services/|from "@behavioral/services/|g' {} +

# Fix chat-practice feature relative imports
echo "Fixing chat-practice feature imports..."
find src/features/chat-practice -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./services/|from "@chat-practice/services/|g' {} +

# Fix news feature relative imports
echo "Fixing news feature imports..."
find src/features/news -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\.\./services/|from "@news/services/|g' {} +

# Fix contexts imports
echo "Fixing context imports..."
find src -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\./contexts/|from "@core/contexts/legacy/|g' {} +
find src -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "@/contexts/|from "@core/contexts/legacy/|g' {} +

# Fix ProtectedRoute imports
echo "Fixing ProtectedRoute imports..."
find src -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "\./components/ProtectedRoute"|from "@layouts/ProtectedRoute"|g' {} +
find src -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "@/components/ProtectedRoute"|from "@layouts/ProtectedRoute"|g' {} +

# Fix DashboardNav imports
echo "Fixing DashboardNav imports..."
find src -type f \( -name "*.ts" -o -name "*.tsx" \) -exec sed -i '' 's|from "@/components/DashboardNav"|from "@layouts/DashboardNav"|g' {} +

echo "✅ All import paths fixed!"
echo ""
echo "📝 Next steps:"
echo "1. Run: npm run dev"
echo "2. Check for any remaining errors"
echo "3. Fix any manual adjustments needed"
