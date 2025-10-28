
import { Toaster } from "@components/ui/toaster";
import { Toaster as Sonner } from "@components/ui/sonner";
import { TooltipProvider } from "@components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import React from "react";

// Core & Shared
import { AuthProvider } from "@core/contexts/legacy/AuthContext";
import { ProtectedRoute } from "@layouts/ProtectedRoute";

// Top-level Pages
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";
import AuthPage from "./pages/AuthPage";
import PracticePage from "./pages/PracticePage";
import { Features as FeaturesPage } from "./pages/FeaturesPage";
import DashboardPage from "./pages/DashboardPage";

// Feature Pages - Interview
import VideoModePage from "@interview/pages/VideoModePage";
import InterviewPage from "@interview/pages/InterviewPage";
import FeedbackPage from "@interview/pages/FeedbackPage";
import VoiceConversationPage from "./pages/VoiceConversationPage";
import VoiceConversationLivePage from "./pages/VoiceConversationLivePage";

// Feature Pages - Chat Practice
import ChatPracticePage from "@chat-practice/pages/ChatPracticePage";

// Feature Pages - Profile
import ProfileSetup from "@profile/components/ProfileSetup";
import ProfileDisplay from "@profile/components/ProfileDisplay";

// Feature Pages - Aptitude
import AptitudeHomePage from "@aptitude/pages/AptitudeHomePage";
import AptitudeBrushUpPage from "@aptitude/pages/AptitudeBrushUpPage";
import AptitudeQuestionBankPage from "@aptitude/pages/AptitudeQuestionBankPage";

// Feature Pages - Jobs
import TechHubPage from "@jobs/pages/TechHubPage";
import JobRoleSelection from "@jobs/components/JobRoleSelection";

// Feature Pages - Community
import CommunityPage from "@community/pages/CommunityPage";
import StudyGroupDetailPage from "@community/pages/StudyGroupDetailPage";
import ForumCreatePostPage from "@community/pages/ForumCreatePostPage";
import DailyChallengePage from "@community/pages/DailyChallengePage";

// Feature Pages - Learning
import LearningToolKitPage from "@learning/pages/LearningToolKitPage";
import LearningPathPage from "@learning/pages/LearningPathPage";
import WebDevelopmentCoursePage from "@learning/pages/WebDevelopmentCoursePage";
import AiMlCoursePage from "@learning/pages/AiMlCoursePage";
import RoadmapPage from "@learning/pages/RoadmapPage";

// Feature Pages - Projects
import ProjectHomePage from "@projects/pages/ProjectHomePage";

// Feature Pages - Resume
import ResumeBuilderPage from "@resume/pages/ResumeBuilderPage";
import ATSScoreChecker from "@resume/components/ATSScoreChecker";

// Feature Pages - News
import NewsPage from "@news/pages/NewsPage";

// Feature Pages - Prep Kit
import FlashCardPage from "@prep-kit/components/flashcards/FlashCardPage";
import PrepOptions from "@prep-kit/components/PrepOptions";
import QuizPage from "@prep-kit/components/quiz/QuizPage";
import ResultsPage from "@prep-kit/components/quiz/ResultsPage";

// Feature Pages - Behavioral
import { BehavioralMasteryHub } from "@behavioral/components/BehavioralMasteryHub/BehavioralMasteryHub";

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>

      <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="prepflash-theme">
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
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
                <Route path="/voice-conversation" element={<ProtectedRoute><VoiceConversationPage /></ProtectedRoute>} />
                <Route path="/voice-conversation-live" element={<ProtectedRoute><VoiceConversationLivePage /></ProtectedRoute>} />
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
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
