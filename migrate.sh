#!/bin/bash

# PrepFlash Project Reorganization Script
# This script reorganizes the project structure into feature-based modules

echo "🏗️  PrepFlash Project Reorganization Starting..."
echo "⚠️  Make sure you have committed your changes before running this!"
echo ""
read -p "Press Enter to continue or Ctrl+C to cancel..."

cd src

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}Phase 1: Moving Core Services & Types${NC}"

# Move core services
mv services/aiService.ts core/services/ 2>/dev/null
mv services/geminiService.ts core/services/ 2>/dev/null
mv services/geminiService4.ts core/services/ 2>/dev/null
mv services/GeminiService2.ts core/services/ 2>/dev/null
mv services/GeminiService3.ts core/services/ 2>/dev/null
mv services/questionService.ts core/services/ 2>/dev/null
mv services/api.ts core/services/ 2>/dev/null
mv services/YouTubeService.ts core/services/ 2>/dev/null

# Move interview services
mv services/recordingService.ts features/interview/services/ 2>/dev/null
mv services/faceDetectionService.ts features/interview/services/ 2>/dev/null
mv services/audioService.ts features/interview/services/ 2>/dev/null
mv services/feedbackService.ts features/interview/services/ 2>/dev/null

# Move types
mv types/index.ts core/types/ 2>/dev/null
mv types.ts core/types/legacy.ts 2>/dev/null

# Move constants
mv constants.ts core/constants/ 2>/dev/null
mv constants/ core/constants/data 2>/dev/null

# Move config
mv config/ core/config/ 2>/dev/null

echo -e "${GREEN}✓ Core services & types moved${NC}"

echo -e "${BLUE}Phase 2: Moving Shared Components${NC}"

# Move shared components
mv components/ui shared/components/ 2>/dev/null
mv components/AnimatedBackground.tsx shared/components/ 2>/dev/null
mv components/ParallaxBackground.tsx shared/components/ 2>/dev/null
mv components/ParticlesBackground.tsx shared/components/ 2>/dev/null
mv components/ScrollProgress.tsx shared/components/ 2>/dev/null
mv components/VoiceWaveform.tsx shared/components/ 2>/dev/null
mv components/ZoomableImage.tsx shared/components/ 2>/dev/null
mv components/SpiralFeatureCards.tsx shared/components/ 2>/dev/null
mv components/FeatureCard.tsx shared/components/ 2>/dev/null
mv components/Logo.tsx shared/components/ 2>/dev/null

# Move layouts
mv components/DashboardNav.tsx shared/layouts/ 2>/dev/null
mv components/Navigation.tsx shared/layouts/ 2>/dev/null
mv components/Header.tsx shared/layouts/ 2>/dev/null
mv components/ProtectedRoute.tsx shared/layouts/ 2>/dev/null
mv components/Hero.tsx shared/layouts/ 2>/dev/null
mv components/HowItWorksSection.tsx shared/layouts/ 2>/dev/null

# Move shared hooks
mv hooks/ shared/hooks/ 2>/dev/null

# Move shared utils
mv utils/ shared/utils/ 2>/dev/null

echo -e "${GREEN}✓ Shared components moved${NC}"

echo -e "${BLUE}Phase 3: Organizing Features${NC}"

# === Interview Feature ===
mv components/InterviewPractice.tsx features/interview/components/ 2>/dev/null
mv components/InterviewControls.tsx features/interview/components/ 2>/dev/null
mv components/InterviewSetup.tsx features/interview/components/ 2>/dev/null
mv components/InterviewSetups.tsx features/interview/components/InterviewSetup.tsx 2>/dev/null
mv components/LiveTranscription.tsx features/interview/components/ 2>/dev/null
mv components/EmotionDisplay.tsx features/interview/components/ 2>/dev/null
mv components/EmotionBars.tsx features/interview/components/ 2>/dev/null
mv components/FeedbackDisplay.tsx features/interview/components/ 2>/dev/null
mv components/InterviewModes.tsx features/interview/components/ 2>/dev/null
mv components/InterviewModesDemo.tsx features/interview/components/ 2>/dev/null
mv components/InterviewModesDemo2.tsx features/interview/components/ 2>/dev/null
mv components/InterviewQuestions.tsx features/interview/components/ 2>/dev/null
mv components/InterviewSession.tsx features/interview/components/ 2>/dev/null
mv components/InterviewFeedback.tsx features/interview/components/ 2>/dev/null
mv components/Interview/ features/interview/components/legacy/ 2>/dev/null
mv components/AnswerFeedbackCard.tsx features/interview/components/ 2>/dev/null
mv components/InterviewPreparationForm.tsx features/interview/components/ 2>/dev/null

mv pages/Index2.tsx features/interview/pages/VideoModePage.tsx 2>/dev/null
mv pages/InterviewPage.tsx features/interview/pages/ 2>/dev/null
mv pages/FeedbackPage.tsx features/interview/pages/ 2>/dev/null
mv pages/InterviewSetup.tsx features/interview/pages/ 2>/dev/null
mv pages/InterviewFeedback.tsx features/interview/pages/ 2>/dev/null
mv pages/AnswerFeedbackCard.tsx features/interview/pages/ 2>/dev/null
mv pages/MockInterview.tsx features/interview/pages/ 2>/dev/null

# === Chat Practice Feature ===
mv pages/ChatPractice.tsx features/chat-practice/pages/ChatPracticePage.tsx 2>/dev/null

# === Profile Feature ===
mv components/ProfileSetup.tsx features/profile/components/ 2>/dev/null
mv components/ProfileDisplay.tsx features/profile/components/ 2>/dev/null
mv pages/ProfilePage.tsx features/profile/pages/ 2>/dev/null
mv pages/ProfilePage2.tsx features/profile/pages/ 2>/dev/null

# === Aptitude Feature ===
mv components/aptitude/ features/aptitude/components/ 2>/dev/null
mv pages/AptitudeHome.tsx features/aptitude/pages/AptitudeHomePage.tsx 2>/dev/null
mv pages/AptitudeBrushUp.tsx features/aptitude/pages/AptitudeBrushUpPage.tsx 2>/dev/null
mv pages/AptitudeQuestionBank.tsx features/aptitude/pages/AptitudeQuestionBankPage.tsx 2>/dev/null

# === Jobs Feature ===
mv components/JobCard.tsx features/jobs/components/ 2>/dev/null
mv components/InternshipCard.tsx features/jobs/components/ 2>/dev/null
mv components/JobsSection.tsx features/jobs/components/ 2>/dev/null
mv components/InternshipsSection.tsx features/jobs/components/ 2>/dev/null
mv components/Jobsnav.tsx features/jobs/components/JobsNav.tsx 2>/dev/null
mv components/JobRoleSelection.tsx features/jobs/components/ 2>/dev/null
mv pages/TechHub.tsx features/jobs/pages/TechHubPage.tsx 2>/dev/null

# === Community Feature ===
mv components/CreateGroupModal.tsx features/community/components/ 2>/dev/null
mv pages/CommunityPage.tsx features/community/pages/ 2>/dev/null
mv pages/StudyGroupDetail.tsx features/community/pages/StudyGroupDetailPage.tsx 2>/dev/null
mv pages/ForumCreatePost.tsx features/community/pages/ForumCreatePostPage.tsx 2>/dev/null
mv pages/DailyChallengePage.tsx features/community/pages/ 2>/dev/null

# === Learning Feature ===
mv components/learningpath/ features/learning/components/ 2>/dev/null
mv components/learningtoolkit/ features/learning/components/ 2>/dev/null
mv components/RoadmapCard.tsx features/learning/components/ 2>/dev/null
mv components/RoadmapTimeline.tsx features/learning/components/ 2>/dev/null
mv components/RoadmapCategories.tsx features/learning/components/ 2>/dev/null
mv components/RoadmapSkeleton.tsx features/learning/components/ 2>/dev/null
mv pages/LearningToolKit.tsx features/learning/pages/LearningToolKitPage.tsx 2>/dev/null
mv pages/LearningPath.tsx features/learning/pages/LearningPathPage.tsx 2>/dev/null
mv pages/WebDevelopmentCourse.tsx features/learning/pages/WebDevelopmentCoursePage.tsx 2>/dev/null
mv pages/AiMlCourse.tsx features/learning/pages/AiMlCoursePage.tsx 2>/dev/null
mv pages/CloudComputingCourse.tsx features/learning/pages/CloudComputingCoursePage.tsx 2>/dev/null
mv pages/MobileDevelopmentCourse.tsx features/learning/pages/MobileDevelopmentCoursePage.tsx 2>/dev/null
mv pages/GameDevelopmentCourse.tsx features/learning/pages/GameDevelopmentCoursePage.tsx 2>/dev/null
mv pages/Roadmappage.tsx features/learning/pages/RoadmapPage.tsx 2>/dev/null

# === Projects Feature ===
mv components/ProjectCard.tsx features/projects/components/ 2>/dev/null
mv components/ProjectZone.tsx features/projects/components/ 2>/dev/null
mv pages/ProjectHome.tsx features/projects/pages/ProjectHomePage.tsx 2>/dev/null

# === Resume Feature ===
mv components/ResumeBuilder.tsx features/resume/components/ 2>/dev/null
mv components/ResumeHeader.tsx features/resume/components/ 2>/dev/null
mv components/ResumeNav.tsx features/resume/components/ 2>/dev/null
mv components/ATSScoreChecker.tsx features/resume/components/ 2>/dev/null
mv components/templates/ features/resume/components/ 2>/dev/null
mv components/preview/ features/resume/components/ 2>/dev/null
mv components/forms/ features/resume/components/ 2>/dev/null
mv pages/ResumeBuilderPage.tsx features/resume/pages/ 2>/dev/null

# === Behavioral Feature ===
mv components/BehavioralMasteryHub/ features/behavioral/components/ 2>/dev/null

# === News Feature ===
mv components/NewsCard.tsx features/news/components/ 2>/dev/null
mv components/NewsGrid.tsx features/news/components/ 2>/dev/null
mv components/NewsHeader.tsx features/news/components/ 2>/dev/null
mv components/NewsSection.tsx features/news/components/ 2>/dev/null
mv components/ArticleCard.tsx features/news/components/ 2>/dev/null
mv pages/News.tsx features/news/pages/NewsPage.tsx 2>/dev/null

# === Prep Kit Feature ===
mv components/flashcards/ features/prep-kit/components/ 2>/dev/null
mv components/PrepOptions.tsx features/prep-kit/components/ 2>/dev/null
mv components/PracticeMode.tsx features/prep-kit/components/ 2>/dev/null
mv quiz/ features/prep-kit/components/ 2>/dev/null

echo -e "${GREEN}✓ Features organized${NC}"

echo -e "${BLUE}Phase 4: Moving Top-level Pages${NC}"

# Create pages directory if it doesn't exist at root
mkdir -p pages

# Move and rename top-level pages
mv pages/Index.tsx pages/HomePage.tsx 2>/dev/null
mv pages/Dashboard.tsx pages/DashboardPage.tsx 2>/dev/null
mv pages/DashboardNew.tsx pages/DashboardNewPage.tsx 2>/dev/null
mv pages/Dashboard.backup.tsx pages/DashboardBackupPage.tsx 2>/dev/null
mv pages/Practice.tsx pages/PracticePage.tsx 2>/dev/null
mv pages/Features.tsx pages/FeaturesPage.tsx 2>/dev/null
mv pages/NotFound.tsx pages/NotFoundPage.tsx 2>/dev/null
mv pages/SectionCard.tsx shared/components/ 2>/dev/null

# Move auth to core
mv pages/Auth.tsx core/auth/pages/ 2>/dev/null
mv pages/AuthPage.tsx core/auth/pages/ 2>/dev/null
mv contexts/AuthContext.tsx core/auth/contexts/ 2>/dev/null

# Move remaining component folders that haven't been moved
mv components/home/ shared/components/ 2>/dev/null
mv components/layout/ shared/layouts/ 2>/dev/null
mv components/webdev/ features/learning/components/ 2>/dev/null
mv components/shared/ shared/components/misc/ 2>/dev/null
mv components/Agent.tsx shared/components/ 2>/dev/null
mv components/AnalyticsInsights.tsx shared/components/ 2>/dev/null
mv components/AnalyticsInsightsDemo.tsx shared/components/ 2>/dev/null
mv components/ThemeProvider.tsx shared/components/ 2>/dev/null
mv components/Features.tsx shared/components/ 2>/dev/null
mv components/Featuress.tsx shared/components/ 2>/dev/null
mv components/ExportGuide.tsx shared/components/ 2>/dev/null

echo -e "${GREEN}✓ Top-level pages moved${NC}"

echo -e "${BLUE}Phase 5: Cleanup${NC}"

# Move remaining items
mv components2/ shared/components/legacy/ 2>/dev/null
mv context/ core/contexts/ 2>/dev/null
mv contexts/ core/contexts/legacy/ 2>/dev/null
mv data/ core/constants/ 2>/dev/null

echo -e "${GREEN}✓ Cleanup complete${NC}"

echo ""
echo -e "${GREEN}✅ Migration Complete!${NC}"
echo ""
echo "📋 Next Steps:"
echo "1. Update tsconfig.json path aliases"
echo "2. Run the import-fixer script"
echo "3. Test the application: npm run dev"
echo "4. Fix any remaining import errors"
echo ""
echo "⚠️  Important: Some files may need manual import path updates"
