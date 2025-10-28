# 🏗️ PrepFlash Project Reorganization Plan

## 📋 Overview
Reorganizing the project into a clean, scalable feature-based architecture.

---

## 📁 New Structure

```
src/
├── features/                           # Feature-based modules (domain-driven)
│   ├── interview/                      # Video Interview Practice
│   │   ├── components/
│   │   │   ├── InterviewPractice.tsx
│   │   │   ├── InterviewControls.tsx
│   │   │   ├── InterviewSetup.tsx
│   │   │   ├── LiveTranscription.tsx
│   │   │   ├── EmotionDisplay.tsx
│   │   │   ├── FeedbackDisplay.tsx
│   │   │   └── InterviewModes.tsx
│   │   ├── pages/
│   │   │   ├── VideoModePage.tsx        (was Index2.tsx)
│   │   │   ├── InterviewPage.tsx
│   │   │   └── FeedbackPage.tsx
│   │   ├── services/
│   │   │   ├── recordingService.ts
│   │   │   ├── faceDetectionService.ts
│   │   │   ├── audioService.ts
│   │   │   └── feedbackService.ts
│   │   └── types/
│   │       └── interview.types.ts
│   │
│   ├── chat-practice/                  # Chat-based Interview
│   │   ├── pages/
│   │   │   └── ChatPracticePage.tsx
│   │   └── components/
│   │
│   ├── profile/                        # User Profile
│   │   ├── components/
│   │   │   ├── ProfileSetup.tsx
│   │   │   └── ProfileDisplay.tsx
│   │   ├── pages/
│   │   │   └── ProfilePage.tsx
│   │   └── services/
│   │
│   ├── aptitude/                       # Aptitude Tests
│   │   ├── components/
│   │   │   └── aptitude/ (existing)
│   │   ├── pages/
│   │   │   ├── AptitudeHomePage.tsx
│   │   │   ├── AptitudeBrushUpPage.tsx
│   │   │   └── AptitudeQuestionBankPage.tsx
│   │   └── services/
│   │
│   ├── jobs/                           # Jobs & Internships
│   │   ├── components/
│   │   │   ├── JobCard.tsx
│   │   │   ├── InternshipCard.tsx
│   │   │   ├── JobsSection.tsx
│   │   │   └── InternshipsSection.tsx
│   │   ├── pages/
│   │   │   ├── TechHubPage.tsx
│   │   │   └── JobRoleSelectionPage.tsx
│   │   └── services/
│   │
│   ├── community/                      # Community Features
│   │   ├── components/
│   │   │   ├── CreateGroupModal.tsx
│   │   │   └── ...
│   │   ├── pages/
│   │   │   ├── CommunityPage.tsx
│   │   │   ├── StudyGroupDetailPage.tsx
│   │   │   ├── ForumCreatePostPage.tsx
│   │   │   └── DailyChallengePage.tsx
│   │   └── services/
│   │
│   ├── learning/                       # Learning Paths & Courses
│   │   ├── components/
│   │   │   ├── learningpath/ (existing)
│   │   │   ├── RoadmapCard.tsx
│   │   │   └── RoadmapTimeline.tsx
│   │   ├── pages/
│   │   │   ├── LearningToolKitPage.tsx
│   │   │   ├── LearningPathPage.tsx
│   │   │   ├── WebDevelopmentCoursePage.tsx
│   │   │   ├── AiMlCoursePage.tsx
│   │   │   └── RoadmapPage.tsx
│   │   └── services/
│   │
│   ├── projects/                       # Project Zone
│   │   ├── components/
│   │   │   ├── ProjectCard.tsx
│   │   │   └── ProjectZone.tsx
│   │   ├── pages/
│   │   │   └── ProjectHomePage.tsx
│   │   └── services/
│   │
│   ├── resume/                         # Resume Builder & ATS
│   │   ├── components/
│   │   │   ├── ResumeBuilder.tsx
│   │   │   ├── ResumeHeader.tsx
│   │   │   ├── ResumeNav.tsx
│   │   │   ├── ATSScoreChecker.tsx
│   │   │   └── templates/ (existing)
│   │   ├── pages/
│   │   │   └── ResumeBuilderPage.tsx
│   │   └── services/
│   │
│   ├── behavioral/                     # Behavioral Interview Prep
│   │   ├── components/
│   │   │   └── BehavioralMasteryHub/
│   │   └── pages/
│   │       └── BehavioralPage.tsx
│   │
│   ├── news/                           # Tech News
│   │   ├── components/
│   │   │   ├── NewsCard.tsx
│   │   │   ├── NewsGrid.tsx
│   │   │   ├── NewsHeader.tsx
│   │   │   └── NewsSection.tsx
│   │   ├── pages/
│   │   │   └── NewsPage.tsx
│   │   └── services/
│   │
│   └── prep-kit/                       # Flashcards & Quizzes
│       ├── components/
│       │   ├── flashcards/ (existing)
│       │   ├── PrepOptions.tsx
│       │   └── quiz/ (move from root)
│       ├── pages/
│       │   ├── PrepKitPage.tsx
│       │   ├── QuizPage.tsx
│       │   └── ResultsPage.tsx
│       └── services/
│
├── shared/                             # Shared Components & Utilities
│   ├── components/                     # Reusable UI components
│   │   ├── ui/ (existing shadcn)
│   │   ├── AnimatedBackground.tsx
│   │   ├── ParallaxBackground.tsx
│   │   ├── ParticlesBackground.tsx
│   │   ├── ScrollProgress.tsx
│   │   ├── VoiceWaveform.tsx
│   │   ├── ZoomableImage.tsx
│   │   └── SpiralFeatureCards.tsx
│   ├── layouts/                        # Layout Components
│   │   ├── DashboardNav.tsx
│   │   ├── Navigation.tsx
│   │   ├── Header.tsx
│   │   └── ProtectedRoute.tsx
│   ├── hooks/                          # Custom React Hooks
│   │   └── (existing hooks)
│   └── utils/                          # Utility Functions
│       └── (existing utils)
│
├── core/                               # Core Application Logic
│   ├── auth/                           # Authentication
│   │   ├── components/
│   │   │   └── AuthPage.tsx
│   │   ├── pages/
│   │   │   └── Auth.tsx
│   │   ├── services/
│   │   └── contexts/
│   │       └── AuthContext.tsx
│   ├── config/                         # Configuration
│   │   └── (existing config files)
│   ├── services/                       # Core API Services
│   │   ├── aiService.ts
│   │   ├── geminiService.ts
│   │   ├── questionService.ts
│   │   └── api.ts
│   ├── types/                          # Global TypeScript Types
│   │   ├── index.ts
│   │   └── models.ts
│   └── constants/                      # Global Constants
│       └── constants.ts
│
├── pages/                              # Top-level Pages
│   ├── HomePage.tsx                    (was Index.tsx)
│   ├── DashboardPage.tsx               (was Dashboard.tsx)
│   ├── PracticePage.tsx                (was Practice.tsx)
│   ├── FeaturesPage.tsx                (was Features.tsx)
│   └── NotFoundPage.tsx                (was NotFound.tsx)
│
├── assets/                             # Static Assets
│   └── svgs/
│
├── styles/                             # Global Styles
│   └── index.css
│
├── firebase/                           # Firebase Configuration
│   └── (existing firebase files)
│
├── App.tsx                             # Root Application Component
└── main.tsx                            # Application Entry Point
```

---

## 🔄 Migration Steps

### Phase 1: Move Core Services & Types ✅
1. Move services to `core/services/`
2. Move types to `core/types/`
3. Move constants to `core/constants/`
4. Move auth components to `core/auth/`

### Phase 2: Move Shared Components ✅
1. Move reusable UI to `shared/components/`
2. Move layouts to `shared/layouts/`
3. Move hooks to `shared/hooks/`
4. Move utils to `shared/utils/`

### Phase 3: Organize Features ✅
1. Interview feature
2. Chat practice feature
3. Profile feature
4. Aptitude feature
5. Jobs feature
6. Community feature
7. Learning feature
8. Projects feature
9. Resume feature
10. Behavioral feature
11. News feature
12. Prep-kit feature

### Phase 4: Update Top-level Pages ✅
1. Rename and move top-level pages
2. Update App.tsx routing

### Phase 5: Fix All Imports ✅
1. Update all import paths
2. Update path aliases in tsconfig.json
3. Test application

---

## 📝 File Renaming Convention

### Pages (add "Page" suffix for clarity)
- `Index.tsx` → `HomePage.tsx`
- `Dashboard.tsx` → `DashboardPage.tsx`
- `Practice.tsx` → `PracticePage.tsx`
- `AptitudeHome.tsx` → `AptitudeHomePage.tsx`
- etc.

### Components (keep descriptive names)
- Keep existing component names
- Move to appropriate feature folders

### Services (keep existing names)
- Keep `.ts` extension
- Group by feature in respective folders

---

## 🎯 Benefits

1. **Clear Feature Boundaries**: Each feature is self-contained
2. **Easy to Navigate**: Find files based on domain/feature
3. **Scalability**: Add new features without cluttering
4. **Team Collaboration**: Multiple devs can work on different features
5. **Code Reusability**: Shared components are clearly separated
6. **Better Imports**: Clear import paths reflect architecture
7. **Maintainability**: Easier to understand and modify code

---

## ⚠️ Important Notes

- Backup your code before starting
- Run `npm install` after refactoring
- Test all routes after migration
- Update any hardcoded paths
- Check for broken imports
- Test Firebase connections
- Verify all API calls work

---

## 🚀 Execution Plan

This is a LARGE refactor. Recommend:
1. Create a new branch: `git checkout -b refactor/folder-structure`
2. Execute migration in phases
3. Test after each phase
4. Commit frequently
5. Merge when stable

**Estimated Time**: 2-3 hours
**Risk Level**: Medium (lots of file moves + import updates)
**Reward**: Clean, professional codebase ✨
