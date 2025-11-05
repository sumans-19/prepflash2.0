import React from 'react';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@components/ui/tabs';
import MultipleChoiceQuiz from './quiz/MultipleChoiceQuiz';
import FlashCardQuiz from './quiz/FlashCardQuiz';
import PracticeProblems from './quiz/PracticeProblems';
import GenerativeMultipleChoice from './GenerativeMultipleChoice';
import GenerativeFlashCards from './GenerativeFlashCards';
import GenerativePractice from './GenerativePractice';
import { Brain, Lightbulb, Puzzle, Bot, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@components/ui/badge';

const QuizSection: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-500/30 mb-4">
          <Brain className="w-8 h-8 text-purple-600 dark:text-purple-400" />
        </div>
        <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 bg-clip-text text-transparent">
          Test Your Knowledge
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Choose your preferred learning method and challenge yourself with curated or AI-generated questions
        </p>
      </div>

      <Tabs defaultValue="multiple-choice" className="w-full space-y-6">
        {/* Modern Tab Navigation */}
        <TabsList className="grid w-full grid-cols-3 gap-4 bg-transparent h-auto p-0">
          <TabsTrigger 
            value="multiple-choice" 
            className="group relative overflow-hidden rounded-xl border-2 border-border bg-card hover:bg-accent/50 data-[state=active]:bg-gradient-to-br data-[state=active]:from-blue-500/10 data-[state=active]:to-cyan-500/10 data-[state=active]:border-blue-500/50 transition-all duration-300 h-auto py-6 px-4"
          >
            <div className="flex flex-col items-center gap-3 relative z-10">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div className="space-y-1 text-center">
                <div className="font-semibold text-sm">Multiple Choice</div>
                <div className="text-xs text-muted-foreground hidden sm:block">Test concepts & theory</div>
              </div>
            </div>
          </TabsTrigger>

          <TabsTrigger 
            value="flashcards" 
            className="group relative overflow-hidden rounded-xl border-2 border-border bg-card hover:bg-accent/50 data-[state=active]:bg-gradient-to-br data-[state=active]:from-yellow-500/10 data-[state=active]:to-orange-500/10 data-[state=active]:border-yellow-500/50 transition-all duration-300 h-auto py-6 px-4"
          >
            <div className="flex flex-col items-center gap-3 relative z-10">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Lightbulb className="w-6 h-6 text-white" />
              </div>
              <div className="space-y-1 text-center">
                <div className="font-semibold text-sm">Flashcards</div>
                <div className="text-xs text-muted-foreground hidden sm:block">Quick recall practice</div>
              </div>
            </div>
          </TabsTrigger>

          <TabsTrigger 
            value="practice" 
            className="group relative overflow-hidden rounded-xl border-2 border-border bg-card hover:bg-accent/50 data-[state=active]:bg-gradient-to-br data-[state=active]:from-purple-500/10 data-[state=active]:to-pink-500/10 data-[state=active]:border-purple-500/50 transition-all duration-300 h-auto py-6 px-4"
          >
            <div className="flex flex-col items-center gap-3 relative z-10">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Puzzle className="w-6 h-6 text-white" />
              </div>
              <div className="space-y-1 text-center">
                <div className="font-semibold text-sm">Practice Problems</div>
                <div className="text-xs text-muted-foreground hidden sm:block">Hands-on challenges</div>
              </div>
            </div>
          </TabsTrigger>
        </TabsList>

        {/* Multiple Choice Quiz */}
        <TabsContent value="multiple-choice" className="space-y-4">
          <Tabs defaultValue="predefined" className="space-y-6">
            {/* Sub-tabs with modern design */}
            <div className="flex items-center gap-3 p-1.5 bg-muted/50 rounded-xl border">
              <TabsList className="bg-transparent gap-2 w-full">
                <TabsTrigger 
                  value="predefined" 
                  className="flex-1 data-[state=active]:bg-background data-[state=active]:shadow-md rounded-lg py-2.5 px-4 transition-all duration-200"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500" />
                    <span className="font-medium">Predefined Questions</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger 
                  value="generative" 
                  className="flex-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg py-2.5 px-4 transition-all duration-200"
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    <span className="font-medium">AI-Generated</span>
                    <Badge variant="secondary" className="ml-2 text-xs bg-white/20">New</Badge>
                  </div>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="predefined" className="space-y-4 mt-6">
              <div className="bg-card border rounded-xl p-6 shadow-sm">
                <MultipleChoiceQuiz />
              </div>
            </TabsContent>

            <TabsContent value="generative" className="space-y-4 mt-6">
              <div className="bg-gradient-to-br from-blue-500/5 to-cyan-500/5 border border-blue-500/20 rounded-xl p-6 shadow-sm">
                <GenerativeMultipleChoice />
              </div>
            </TabsContent>
          </Tabs>
        </TabsContent>

        {/* Flashcard Quiz */}
        <TabsContent value="flashcards" className="space-y-4">
          <Tabs defaultValue="predefined" className="space-y-6">
            {/* Sub-tabs with modern design */}
            <div className="flex items-center gap-3 p-1.5 bg-muted/50 rounded-xl border">
              <TabsList className="bg-transparent gap-2 w-full">
                <TabsTrigger 
                  value="predefined" 
                  className="flex-1 data-[state=active]:bg-background data-[state=active]:shadow-md rounded-lg py-2.5 px-4 transition-all duration-200"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                    <span className="font-medium">Predefined Flashcards</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger 
                  value="generative" 
                  className="flex-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-500 data-[state=active]:to-orange-500 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg py-2.5 px-4 transition-all duration-200"
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    <span className="font-medium">AI-Generated</span>
                    <Badge variant="secondary" className="ml-2 text-xs bg-white/20">New</Badge>
                  </div>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="predefined" className="space-y-4 mt-6">
              <div className="bg-card border rounded-xl p-6 shadow-sm">
                <FlashCardQuiz />
              </div>
            </TabsContent>

            <TabsContent value="generative" className="space-y-4 mt-6">
              <div className="bg-gradient-to-br from-yellow-500/5 to-orange-500/5 border border-yellow-500/20 rounded-xl p-6 shadow-sm">
                <GenerativeFlashCards />
              </div>
            </TabsContent>
          </Tabs>
        </TabsContent>

        {/* Practice Problems */}
        <TabsContent value="practice" className="space-y-4">
          <Tabs defaultValue="predefined" className="space-y-6">
            {/* Sub-tabs with modern design */}
            <div className="flex items-center gap-3 p-1.5 bg-muted/50 rounded-xl border">
              <TabsList className="bg-transparent gap-2 w-full">
                <TabsTrigger 
                  value="predefined" 
                  className="flex-1 data-[state=active]:bg-background data-[state=active]:shadow-md rounded-lg py-2.5 px-4 transition-all duration-200"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-purple-500" />
                    <span className="font-medium">Predefined Problems</span>
                  </div>
                </TabsTrigger>
                <TabsTrigger 
                  value="generative" 
                  className="flex-1 data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-500 data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg py-2.5 px-4 transition-all duration-200"
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    <span className="font-medium">AI-Generated</span>
                    <Badge variant="secondary" className="ml-2 text-xs bg-white/20">New</Badge>
                  </div>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="predefined" className="space-y-4 mt-6">
              <div className="bg-card border rounded-xl p-6 shadow-sm">
                <PracticeProblems />
              </div>
            </TabsContent>

            <TabsContent value="generative" className="space-y-4 mt-6">
              <div className="bg-gradient-to-br from-purple-500/5 to-pink-500/5 border border-purple-500/20 rounded-xl p-6 shadow-sm">
                <GenerativePractice />
              </div>
            </TabsContent>
          </Tabs>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default QuizSection;