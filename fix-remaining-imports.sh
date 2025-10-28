#!/bin/bash

echo "Fixing all remaining import errors..."

# Fix all @/components/DashboardNav → @layouts/DashboardNav
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@/components/DashboardNav['\''"]|from '\''@layouts/DashboardNav'\''|g' "$file"
done

# Fix all ./DashboardNav → @layouts/DashboardNav  
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]./DashboardNav['\''"]|from '\''@layouts/DashboardNav'\''|g' "$file"
done

# Fix all @/components/InterviewPractice → @interview/components/InterviewPractice
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@/components/InterviewPractice['\''"]|from '\''@interview/components/InterviewPractice'\''|g' "$file"
done

# Fix all @/contexts/AuthContext → @core/contexts/legacy/AuthContext
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@/contexts/AuthContext['\''"]|from '\''@core/contexts/legacy/AuthContext'\''|g' "$file"
done

# Fix all @/contexts/InterviewContext → @core/contexts/legacy/InterviewContext
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@/contexts/InterviewContext['\''"]|from '\''@core/contexts/legacy/InterviewContext'\''|g' "$file"
done

# Fix all ../hooks/useProfileForm → @hooks/useProfileForm
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]../hooks/useProfileForm['\''"]|from '\''@hooks/useProfileForm'\''|g' "$file"
done

# Fix all @/components/webdev/* → @learning/components/webdev/*
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@/components/webdev/|from '\''@learning/components/webdev/|g' "$file"
done

# Fix all @components/Jobsnav → @jobs/components/Jobsnav
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@components/Jobsnav['\''"]|from '\''@jobs/components/Jobsnav'\''|g' "$file"
done

# Fix all @components/HowItWorksSection → @components/legacy/HowItWorksSection
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@components/HowItWorksSection['\''"]|from '\''@components/legacy/HowItWorksSection'\''|g' "$file"
done

# Fix all @components/InterviewModes → @components/legacy/InterviewModes
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@components/InterviewModes['\''"]|from '\''@components/legacy/InterviewModes'\''|g' "$file"
done

# Fix all @components/ParticlesBackground → @components/legacy/ParticlesBackground
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@components/ParticlesBackground['\''"]|from '\''@components/legacy/ParticlesBackground'\''|g' "$file"
done

# Fix all @components/AnimatedBackground → @components/legacy/AnimatedBackground
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@components/AnimatedBackground['\''"]|from '\''@components/legacy/AnimatedBackground'\''|g' "$file"
done

# Fix all @learning/components/Header → @learning/components/learningtoolkit/Header
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@learning/components/Header['\''"]|from '\''@learning/components/learningtoolkit/Header'\''|g' "$file"
done

# Fix all @components/RoadmapCard → @learning/components/RoadmapCard
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@components/RoadmapCard['\''"]|from '\''@learning/components/RoadmapCard'\''|g' "$file"
done

# Fix all @components/RoadmapSkeleton → @learning/components/RoadmapSkeleton
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@components/RoadmapSkeleton['\''"]|from '\''@learning/components/RoadmapSkeleton'\''|g' "$file"
done

# Fix all @components/ZoomableImage → @components/legacy/ZoomableImage
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@components/ZoomableImage['\''"]|from '\''@components/legacy/ZoomableImage'\''|g' "$file"
done

# Fix all @components/ProjectZone → @projects/components/ProjectZone
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@components/ProjectZone['\''"]|from '\''@projects/components/ProjectZone'\''|g' "$file"
done

# Fix all ../context/ResumeContext → @core/contexts/legacy/ResumeContext
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]../context/ResumeContext['\''"]|from '\''@core/contexts/legacy/ResumeContext'\''|g' "$file"
done

# Fix all ../../services/GeminiService3 → @services/GeminiService3
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]../../services/GeminiService3['\''"]|from '\''@services/GeminiService3'\''|g' "$file"
done

# Fix all ../../services/geminiService4 → @services/geminiService4
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]../../services/geminiService4['\''"]|from '\''@services/geminiService4'\''|g' "$file"
done

# Fix all @/services/api → @services/api
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@/services/api['\''"]|from '\''@services/api'\''|g' "$file"
done

# Fix all ../../hooks/useParticles → @hooks/useParticles
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]../../hooks/useParticles['\''"]|from '\''@hooks/useParticles'\''|g' "$file"
done

# Fix all ../utils/dateUtils → @news/utils/dateUtils
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]../utils/dateUtils['\''"]|from '\''@news/utils/dateUtils'\''|g' "$file"
done

# Fix all @/components/ResumeBuilder → @resume/components/ResumeBuilder
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@/components/ResumeBuilder['\''"]|from '\''@resume/components/ResumeBuilder'\''|g' "$file"
done

# Fix all @/components/ResumeHeader → @resume/components/ResumeHeader
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@/components/ResumeHeader['\''"]|from '\''@resume/components/ResumeHeader'\''|g' "$file"
done

# Fix all @/components/InterviewSetup → @interview/components/InterviewSetup
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@/components/InterviewSetup['\''"]|from '\''@interview/components/InterviewSetup'\''|g' "$file"
done

# Fix all @/components/InterviewQuestions → @interview/components/InterviewQuestions
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@/components/InterviewQuestions['\''"]|from '\''@interview/components/InterviewQuestions'\''|g' "$file"
done

# Fix all @/components/aptitude/* → @aptitude/components/*
find src -type f -name "*.tsx" -o -name "*.ts" | while read file; do
    sed -i '' 's|from ['\''"]@/components/aptitude/|from '\''@aptitude/components/|g' "$file"
done

# Fix relative UI imports in shared/layouts
find src/shared/layouts -type f -name "*.tsx" | while read file; do
    sed -i '' 's|from ['\''"]./ui/button['\''"]|from '\''@components/ui/button'\''|g' "$file"
    sed -i '' 's|from ['\''"]./ui/theme-toggle['\''"]|from '\''@components/ui/theme-toggle'\''|g' "$file"
    sed -i '' 's|from ['\''"]./ui['\''"]|from '\''@components/ui'\''|g' "$file"
done

# Fix relative UI imports in feature components
find src/features -type f -name "*.tsx" | while read file; do
    sed -i '' 's|from ['\''"]./ui/theme-toggle['\''"]|from '\''@components/ui/theme-toggle'\''|g' "$file"
    sed -i '' 's|from ['\''"]./ui['\''"]|from '\''@components/ui'\''|g' "$file"
done

echo "✅ All import fixes applied!"
