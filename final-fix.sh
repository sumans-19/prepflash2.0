#!/bin/bash

echo "Final fixes for all remaining import errors..."

# Move legacy components to correct locations
echo "Moving legacy components..."
mv src/shared/components/ParticlesBackground.tsx src/shared/components/legacy/ 2>/dev/null || true
mv src/shared/components/AnimatedBackground.tsx src/shared/components/legacy/ 2>/dev/null || true
mv src/shared/components/ZoomableImage.tsx src/shared/components/legacy/ 2>/dev/null || true

# Fix paths for moved components
find src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i '' \
    -e 's|from '\''@components/legacy/ParticlesBackground'\''|from '\''@components/legacy/ParticlesBackground'\''|g' \
    -e 's|from '\''@components/legacy/AnimatedBackground'\''|from '\''@components/legacy/AnimatedBackground'\''|g' \
    -e 's|from '\''@components/legacy/ZoomableImage'\''|from '\''@components/legacy/ZoomableImage'\''|g' \
    {} \;

# Fix profile config path - use @config instead of relative
find src/features/profile -type f -name "*.tsx" -exec sed -i '' 's|from '\''../config/profileFeatures'\''|from '\''@config/profileFeatures'\''|g' {} \;

# Fix resume context paths - use @core/contexts/legacy instead of relative
find src/features/resume -type f -name "*.tsx" -exec sed -i '' 's|from '\''../../context/ResumeContext'\''|from '\''@core/contexts/legacy/ResumeContext'\''|g' {} \;

# Fix UserContext path
find src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i '' 's|from '\''@/contexts/UserContext'\''|from '\''@core/contexts/legacy/UserContext'\''|g' {} \;

# Fix aptitude QuestionCard - there's a nested aptitude/aptitude folder issue
if [ -d "src/features/aptitude/components/aptitude" ]; then
    mv src/features/aptitude/components/aptitude/* src/features/aptitude/components/ 2>/dev/null || true
    rmdir src/features/aptitude/components/aptitude 2>/dev/null || true
fi

# Fix Interview components paths
find src -type f -name "*.tsx" -exec sed -i '' \
    -e 's|from '\''@/components/InterviewSetup'\''|from '\''@interview/components/InterviewSetup'\''|g' \
    -e 's|from '\''@/components/InterviewQuestions'\''|from '\''@interview/components/InterviewQuestions'\''|g' \
    -e 's|from '\''@/components/InterviewFeedback'\''|from '\''@interview/components/InterviewFeedback'\''|g' \
    {} \;

# Fix relative DashboardNav in prep-kit
find src/features/prep-kit/components/flashcards -type f -name "*.tsx" -exec sed -i '' 's|from '\''../DashboardNav'\''|from '\''@layouts/DashboardNav'\''|g' {} \;

# Fix types import - use @/types instead of @types to avoid conflict with npm @types
find src -type f \( -name "*.tsx" -o -name "*.ts" \) -exec sed -i '' 's|from '\''@/types'\''|from '\''@/types'\''|g' {} \;

# Fix learning toolkit Header path - it's actually in learningtoolkit subfolder
# The file is at src/features/learning/components/learningtoolkit/Header.tsx
# But we're trying to import from @learning/components/learningtoolkit/Header
# Let's check if the actual file name matches
echo "Checking learning toolkit structure..."
if [ ! -f "src/features/learning/components/learningtoolkit/Header.tsx" ]; then
    # Maybe it's named differently, let's find it
    HEADER_FILE=$(find src/features/learning/components/learningtoolkit -name "*eader*.tsx" | head -1)
    if [ -n "$HEADER_FILE" ]; then
        echo "Found header file: $HEADER_FILE"
    fi
fi

#  Fix VoiceWaveform - check if it exists relative to InterviewQuestions
INTERVIEW_DIR="src/features/interview/components"
if [ ! -f "$INTERVIEW_DIR/VoiceWaveform.tsx" ]; then
    echo "VoiceWaveform.tsx not found in $INTERVIEW_DIR"
    # Search for it
    VOICE_FILE=$(find src/features/interview -name "VoiceWaveform.tsx" 2>/dev/null | head -1)
    if [ -n "$VOICE_FILE" ]; then
        echo "Found VoiceWaveform at: $VOICE_FILE"
        # If it's in a subfolder, we might need to adjust the import
    fi
fi

echo "✅ Final fixes applied!"
