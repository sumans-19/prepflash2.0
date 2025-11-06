#!/bin/bash

# Gemini API Configuration Migration Script
# This script helps identify files that need to be updated to use the centralized config

echo "🔍 Scanning project for Gemini API usage..."
echo ""
echo "================================================"
echo "FILES USING GEMINI API"
echo "================================================"
echo ""

# Find files with API key references
echo "📝 Files with API key references:"
grep -r "VITE_GEMINI_API_KEY\|process.env.GEMINI_API_KEY" src/ --include="*.ts" --include="*.tsx" | cut -d: -f1 | sort -u | while read file; do
  echo "   • $file"
done

echo ""
echo "🎯 Files with model specifications:"
grep -r "gemini-2\.0-flash\|gemini-1\.5-flash\|gemini-pro" src/ --include="*.ts" --include="*.tsx" | cut -d: -f1 | sort -u | while read file; do
  echo "   • $file"
done

echo ""
echo "================================================"
echo "CENTRALIZED CONFIG LOCATION"
echo "================================================"
echo ""
echo "✅ Configuration file created at:"
echo "   src/core/config/gemini.config.ts"
echo ""
echo "📖 Documentation created at:"
echo "   GEMINI_API_CONFIGURATION.md"
echo ""

echo "================================================"
echo "TO CHANGE API KEY"
echo "================================================"
echo ""
echo "Option 1 (Recommended): Update .env file"
echo "   VITE_GEMINI_API_KEY=your_new_api_key"
echo ""
echo "Option 2: Update config file directly"
echo "   Edit: src/core/config/gemini.config.ts (line 17)"
echo ""

echo "================================================"
echo "UPDATED FILES"
echo "================================================"
echo ""
echo "✅ Already migrated to centralized config:"
echo "   • src/core/services/GeminiService3.ts"
echo ""
echo "⚠️  Files that should be migrated:"
echo "   • src/lib/gemini.sdk.ts"
echo "   • src/lib/gemini2.sdk.ts"
echo "   • src/lib/interviewServices.ts"
echo "   • src/lib/geminiModelFallback.ts"
echo "   • src/features/interview/components/VoiceConversation.tsx"
echo "   • src/features/interview/components/VoiceConversationLive.tsx"
echo "   • src/features/resume/components/ATSScoreChecker.tsx"
echo "   • src/shared/hooks/useGemini.tsx"
echo "   • src/core/services/geminiService.ts"
echo "   • src/core/services/api.ts"
echo ""

echo "================================================"
echo "NEXT STEPS"
echo "================================================"
echo ""
echo "1. Update your API key in .env file"
echo "2. Read GEMINI_API_CONFIGURATION.md for details"
echo "3. Optionally migrate remaining files to use centralized config"
echo "4. Restart dev server: npm run dev"
echo ""
echo "✨ All done! Your project is ready for easy API key management."
echo ""
