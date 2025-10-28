# 🚀 PrepFlash Project Reorganization - Complete Guide

## 📋 Quick Start

### Before You Begin
```bash
# 1. Commit all your current changes
git add .
git commit -m "Backup before refactor"

# 2. Create a new branch for safety
git checkout -b refactor/folder-structure

# 3. Make sure your app is working
npm run dev
```

---

## 🎯 What This Refactor Does

**Transforms this:**
```
src/
├── components/ (100+ files mixed together)
├── pages/ (50+ files mixed together)
├── services/ (all services together)
└── types/ (all types together)
```

**Into this:**
```
src/
├── features/           # Feature-based modules
│   ├── interview/      # Everything interview-related
│   ├── profile/        # Everything profile-related
│   ├── aptitude/       # Everything aptitude-related
│   └── ...
├── shared/             # Shared across features
│   ├── components/
│   ├── layouts/
│   └── hooks/
└── core/               # Core application logic
    ├── auth/
    ├── services/
    └── types/
```

---

## 📦 Step-by-Step Execution

### Step 1: Run the Migration Script

```bash
cd /Users/likhithmr/Desktop/PrepFlash-main
./migrate.sh
```

This will:
- ✅ Create the new folder structure
- ✅ Move all files to their new locations
- ✅ Rename files with proper conventions

**Time: ~2 minutes**

---

### Step 2: Update TypeScript Config

```bash
# Backup current config
cp tsconfig.app.json tsconfig.app.BACKUP.json

# Replace with new config
cp tsconfig.app.NEW.json tsconfig.app.json
```

This adds path aliases like:
- `@interview/*` → `./src/features/interview/*`
- `@shared/*` → `./src/shared/*`
- `@core/*` → `./src/core/*`

**Time: 30 seconds**

---

### Step 3: Update App.tsx Routes

Open `src/App.tsx` and update imports:

#### Old:
```typescript
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import Practice from "./pages/Practice";
import ProfileSetup from "./components/ProfileSetup";
import InterviewPages from "./pages/InterviewPage";
```

#### New:
```typescript
import HomePage from "./pages/HomePage";
import DashboardPage from "./pages/DashboardPage";
import PracticePage from "./pages/PracticePage";
import ProfileSetup from "@profile/components/ProfileSetup";
import InterviewPage from "@interview/pages/InterviewPage";
```

**Full updated imports:**
```typescript
// Core & Shared
import { Toaster } from "@components/ui/toaster";
import { Toaster as Sonner } from "@components/ui/sonner";
import { TooltipProvider } from "@components/ui/tooltip";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@auth/contexts/AuthContext";
import { ProtectedRoute } from "@layouts/ProtectedRoute";

// Pages
import HomePage from "./pages/HomePage";
import DashboardPage from "./pages/DashboardPage";
import PracticePage from "./pages/PracticePage";
import FeaturesPage from "./pages/FeaturesPage";
import NotFoundPage from "./pages/NotFoundPage";
import AuthPage from "@auth/pages/AuthPage";

// Feature Pages
import VideoModePage from "@interview/pages/VideoModePage";
import InterviewPage from "@interview/pages/InterviewPage";
import FeedbackPage from "@interview/pages/FeedbackPage";
import ChatPracticePage from "@chat-practice/pages/ChatPracticePage";
import ProfileSetup from "@profile/components/ProfileSetup";
import ProfileDisplay from "@profile/components/ProfileDisplay";
import AptitudeHomePage from "@aptitude/pages/AptitudeHomePage";
import AptitudeBrushUpPage from "@aptitude/pages/AptitudeBrushUpPage";
import AptitudeQuestionBankPage from "@aptitude/pages/AptitudeQuestionBankPage";
import TechHubPage from "@jobs/pages/TechHubPage";
import JobRoleSelection from "@jobs/components/JobRoleSelection";
import CommunityPage from "@community/pages/CommunityPage";
import StudyGroupDetailPage from "@community/pages/StudyGroupDetailPage";
import ForumCreatePostPage from "@community/pages/ForumCreatePostPage";
import DailyChallengePage from "@community/pages/DailyChallengePage";
import LearningToolKitPage from "@learning/pages/LearningToolKitPage";
import LearningPathPage from "@learning/pages/LearningPathPage";
import WebDevelopmentCoursePage from "@learning/pages/WebDevelopmentCoursePage";
import AiMlCoursePage from "@learning/pages/AiMlCoursePage";
import RoadmapPage from "@learning/pages/RoadmapPage";
import ProjectHomePage from "@projects/pages/ProjectHomePage";
import ResumeBuilderPage from "@resume/pages/ResumeBuilderPage";
import ATSScoreChecker from "@resume/components/ATSScoreChecker";
import NewsPage from "@news/pages/NewsPage";
import FlashCardPage from "@prep-kit/components/flashcards/FlashCardPage";
import PrepOptions from "@prep-kit/components/PrepOptions";
import QuizPage from "@prep-kit/components/quiz/QuizPage";
import ResultsPage from "@prep-kit/components/quiz/ResultsPage";
import { BehavioralMasteryHub } from "@behavioral/components/BehavioralMasteryHub/BehavioralMasteryHub";
```

**Update routes:**
```typescript
<Routes>
  <Route path="/" element={<HomePage />} />
  <Route path="/auth" element={<AuthPage />} />
  <Route path="/features" element={<FeaturesPage />} />
  <Route path="/tech-hub" element={<TechHubPage />} />
  <Route path="/jobs" element={<TechHubPage />} />
  <Route path="/tech-news" element={<NewsPage />} />
  <Route path="/resume-builder" element={<ResumeBuilderPage />} />
  <Route path="/ats-checker" element={<ATSScoreChecker />} />
  <Route path="/roadmap" element={<RoadmapPage />} />
  
  {/* Protected Routes */}
  <Route path="/profile-setup" element={<ProtectedRoute><ProfileSetup /></ProtectedRoute>} />
  <Route path="/practice" element={<ProtectedRoute><PracticePage /></ProtectedRoute>} />
  <Route path="/voice-practice" element={<ProtectedRoute><InterviewPage /></ProtectedRoute>} />
  <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
  <Route path="/interview-feedback" element={<ProtectedRoute><FeedbackPage /></ProtectedRoute>} />
  <Route path="/chat-practices" element={<ProtectedRoute><ChatPracticePage /></ProtectedRoute>} />
  <Route path="/projects" element={<ProtectedRoute><ProjectHomePage /></ProtectedRoute>} />
  <Route path="/profile" element={<ProtectedRoute><ProfileDisplay /></ProtectedRoute>} />
  <Route path="/video-mode" element={<ProtectedRoute><VideoModePage /></ProtectedRoute>} />
  <Route path="/aptitude-brush-up" element={<ProtectedRoute><AptitudeBrushUpPage /></ProtectedRoute>} />
  <Route path="/study-groups/:id" element={<ProtectedRoute><StudyGroupDetailPage /></ProtectedRoute>} />
  <Route path="/forum/create" element={<ProtectedRoute><ForumCreatePostPage /></ProtectedRoute>} />
  <Route path="/daily-challenge" element={<ProtectedRoute><DailyChallengePage /></ProtectedRoute>} />
  <Route path="/community" element={<ProtectedRoute><CommunityPage /></ProtectedRoute>} />
  <Route path="/aptitude-questions" element={<ProtectedRoute><AptitudeQuestionBankPage /></ProtectedRoute>} />
  <Route path="/aptitudehome" element={<ProtectedRoute><AptitudeHomePage /></ProtectedRoute>} />
  <Route path="/learningtoolkit" element={<ProtectedRoute><LearningToolKitPage /></ProtectedRoute>} />
  <Route path="/learningpath" element={<ProtectedRoute><LearningPathPage /></ProtectedRoute>} />
  <Route path="/web-development" element={<ProtectedRoute><WebDevelopmentCoursePage /></ProtectedRoute>} />
  <Route path="/ai/ml" element={<ProtectedRoute><AiMlCoursePage /></ProtectedRoute>} />
  <Route path="/prep-kit" element={<ProtectedRoute><JobRoleSelection /></ProtectedRoute>} />
  <Route path="/prep-options/:roleId" element={<ProtectedRoute><PrepOptions /></ProtectedRoute>} />
  <Route path="/flash-cards/:roleId" element={<ProtectedRoute><FlashCardPage /></ProtectedRoute>} />
  <Route path="/quiz/:roleId" element={<ProtectedRoute><QuizPage /></ProtectedRoute>} />
  <Route path="/quiz-results/:roleId" element={<ProtectedRoute><ResultsPage /></ProtectedRoute>} />
  <Route path="/behaviour" element={<ProtectedRoute><BehavioralMasteryHub /></ProtectedRoute>} />

  <Route path="*" element={<NotFoundPage />} />
</Routes>
```

**Time: 10-15 minutes**

---

### Step 4: Update Vite Config (if needed)

Open `vite.config.ts` and ensure path aliases match:

```typescript
import path from "path"
import react from "@vitejs/plugin-react-swc"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@features": path.resolve(__dirname, "./src/features"),
      "@interview": path.resolve(__dirname, "./src/features/interview"),
      "@shared": path.resolve(__dirname, "./src/shared"),
      "@core": path.resolve(__dirname, "./src/core"),
      "@components": path.resolve(__dirname, "./src/shared/components"),
      "@layouts": path.resolve(__dirname, "./src/shared/layouts"),
      "@hooks": path.resolve(__dirname, "./src/shared/hooks"),
      "@utils": path.resolve(__dirname, "./src/shared/utils"),
      "@services": path.resolve(__dirname, "./src/core/services"),
      "@types": path.resolve(__dirname, "./src/core/types"),
      "@auth": path.resolve(__dirname, "./src/core/auth"),
      "@config": path.resolve(__dirname, "./src/core/config"),
      "@constants": path.resolve(__dirname, "./src/core/constants"),
    },
  },
})
```

**Time: 2 minutes**

---

### Step 5: Fix Import Statements

Now you need to update imports in individual files. Common patterns:

#### Interview Feature Files
```typescript
// Old
import EmotionDisplay from "./EmotionDisplay"
import { recordingService } from "../services/recordingService"

// New
import EmotionDisplay from "@interview/components/EmotionDisplay"
import { recordingService } from "@interview/services/recordingService"
```

#### Shared Components
```typescript
// Old
import { Card } from "@/components/ui/card"
import DashboardNav from "./DashboardNav"

// New
import { Card } from "@components/ui/card"
import DashboardNav from "@layouts/DashboardNav"
```

#### Services
```typescript
// Old
import { generateInterviewQuestions } from "@/services/aiService"

// New
import { generateInterviewQuestions } from "@services/aiService"
```

**Time: 30-60 minutes** (depending on errors)

---

### Step 6: Test the Application

```bash
# Start dev server
npm run dev

# Check for errors in terminal
# Fix any import errors shown

# Test major features:
# - Login/Auth
# - Dashboard
# - Interview Practice
# - Profile pages
# - Aptitude tests
# - Community features
```

**Time: 15-30 minutes**

---

## 🔧 Common Issues & Fixes

### Issue 1: "Cannot find module '@interview/...'"

**Fix:**
```bash
# Restart dev server
npm run dev

# Or rebuild
rm -rf node_modules/.vite
npm run dev
```

### Issue 2: Import paths still broken

**Fix:** Manually update the import statement using the new path aliases:
```typescript
// Check where the file is now located
// Update import to match new structure
```

### Issue 3: Circular dependencies

**Fix:** Move shared types to `@core/types/` to avoid circular imports

---

## 📊 Benefits of New Structure

### Before:
```typescript
// Hard to understand where things are
import InterviewPractice from "./components/InterviewPractice"
import EmotionDisplay from "./components/EmotionDisplay"
import { recordingService } from "../services/recordingService"
import { aiService } from "../../services/aiService"
```

### After:
```typescript
// Clear, organized imports
import InterviewPractice from "@interview/components/InterviewPractice"
import EmotionDisplay from "@interview/components/EmotionDisplay"
import { recordingService } from "@interview/services/recordingService"
import { aiService } from "@services/aiService"
```

### Key Benefits:
✅ **Easy to Find Files**: Look by feature, not file type  
✅ **Clear Imports**: Know exactly where things come from  
✅ **Better Collaboration**: Multiple devs can work on different features  
✅ **Easier Testing**: Test features in isolation  
✅ **Scalability**: Add new features without clutter  
✅ **Professional Structure**: Follows industry best practices  

---

## 🎯 After Refactor Checklist

- [ ] All files moved successfully
- [ ] tsconfig.json updated
- [ ] vite.config.ts updated
- [ ] App.tsx routes updated
- [ ] All import errors fixed
- [ ] Dev server runs without errors
- [ ] Can login/auth successfully
- [ ] Dashboard loads
- [ ] Interview practice works
- [ ] Profile pages work
- [ ] Aptitude tests work
- [ ] Community features work
- [ ] Git commit with changes

---

## 💾 Git Workflow

```bash
# Check what changed
git status

# Review changes
git diff

# Stage all changes
git add .

# Commit with descriptive message
git commit -m "refactor: Reorganize project into feature-based structure

- Create features/, shared/, and core/ directories
- Move all components to feature-specific folders
- Update import paths with new aliases
- Rename page files with Page suffix for clarity
- Add comprehensive path aliases to tsconfig

Benefits:
- Better organization and maintainability
- Clear feature boundaries
- Easier navigation and development
- Professional codebase structure"

# Push to remote (if ready)
git push origin refactor/folder-structure

# Merge to main (after testing)
git checkout main
git merge refactor/folder-structure
git push origin main
```

---

## 📞 Need Help?

If you get stuck:
1. Check the error message carefully
2. Verify the file exists in the new location
3. Check tsconfig.json and vite.config.ts path aliases
4. Restart dev server
5. Clear node_modules/.vite cache

---

## 🎉 Success Metrics

After completion, you should have:
- ✅ 12 feature folders with related code grouped together
- ✅ Clean separation of shared/core/features
- ✅ Consistent file naming conventions
- ✅ Clear, understandable import statements
- ✅ Faster development and easier maintenance
- ✅ Professional, scalable codebase

**Congratulations! Your codebase is now production-ready! 🚀**
