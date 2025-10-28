
import React, { useState } from 'react';
import { DashboardNav } from '@layouts/DashboardNav';
import { useAptitude } from '@hooks/useAptitude';
import QuestionCard from '@aptitude/components/QuestionCard';
import { toast } from 'sonner';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@components/ui/tabs";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@components/ui/card";
import {
  Button
} from "@components/ui/button";
import {
  Input
} from "@components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@components/ui/select";
import {
  BookOpen,
  Lightbulb,
  RotateCw,
  Filter,
  BookmarkIcon,
  Clock,
  ChevronRight,
  ChevronLeft,
  FlipHorizontal,
  Book,
  Sparkles,
  PlusCircle,
  MinusCircle,
} from 'lucide-react';
import QuestionFilters from '@aptitude/components/QuestionFilters';
import { generateAptitudeQuestion } from '@/lib/gemini.sdk';

const AptitudeQuestionBank = () => {
  const {
    filteredQuestions,
    topics,
    selectedTopics,
    setSelectedTopics,
    selectedDifficulty,
    setSelectedDifficulty,
    selectedRoles,
    setSelectedRoles,
    selectedCompanies,
    setSelectedCompanies,
    selectedFormat,
    setSelectedFormat,
    toggleBookmark,
    markQuestionAttempted,
    getBookmarkedQuestions,
    getRecentlyAttemptedQuestions,
  } = useAptitude();

  // Flashcard state (now for multiple questions)
  const [activeTab, setActiveTab] = useState('generate');
  const [numQuestions, setNumQuestions] = useState(1);
  const [generationConfigs, setGenerationConfigs] = useState([{ id: 0, topic: '', difficulty: 'Medium', question: '', answer: '', showAnswer: false }]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [questionsPerConfig, setQuestionsPerConfig] = useState(1); // New state for questions per config

  // Question bank state (remains the same)
  const [currentPage, setCurrentPage] = useState(1);
  const questionsPerPage = 5;
  const [questionViewMode, setQuestionViewMode] = useState('all');

  const bookmarkedQuestions = getBookmarkedQuestions();
  const recentlyAttemptedQuestions = getRecentlyAttemptedQuestions();

  let currentQuestions = [];

  switch (questionViewMode) {
    case 'bookmarked':
      currentQuestions = bookmarkedQuestions;
      break;
    case 'recent':
      currentQuestions = recentlyAttemptedQuestions;
      break;
    default:
      currentQuestions = filteredQuestions;
  }

  // Pagination (remains the same)
  const indexOfLastQuestion = currentPage * questionsPerPage;
  const indexOfFirstQuestion = indexOfLastQuestion - questionsPerPage;
  const currentQuestionsPage = currentQuestions.slice(indexOfFirstQuestion, indexOfLastQuestion);
  const totalPages = Math.ceil(currentQuestions.length / questionsPerPage);

  const nextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleAddQuestionConfig = () => {
    setNumQuestions(prevCount => prevCount + 1);
    setGenerationConfigs(prevConfigs => [
      ...prevConfigs,
      { id: Date.now(), topic: '', difficulty: 'Medium', question: '', answer: '', showAnswer: false },
    ]);
  };

  const handleRemoveQuestionConfig = (idToRemove: number) => {
    if (generationConfigs.length > 1) {
      setNumQuestions(prevCount => prevCount - 1);
      setGenerationConfigs(prevConfigs => prevConfigs.filter(config => config.id !== idToRemove));
    }
  };

  const handleConfigChange = (id: number, field: string, value: any) => {
    setGenerationConfigs(prevConfigs =>
      prevConfigs.map(config =>
        config.id === id ? { ...config, [field]: value } : config
      )
    );
  };

  const handleGenerateQuestions = async () => {
    if (generationConfigs.some(config => !config.topic)) {
      toast.error('Please enter a topic for all questions');
      return;
    }

    setIsGenerating(true);

    try {
      toast.info(`Generating ${questionsPerConfig * generationConfigs.length} question${questionsPerConfig * generationConfigs.length > 1 ? 's' : ''}...`);

      const allPromises = [];
      
      // Create promises for all questions
      for (const config of generationConfigs) {
        for (let i = 0; i < questionsPerConfig; i++) {
          allPromises.push(
            generateAptitudeQuestion({
              topic: config.topic,
              format: 'Conceptual',
              difficulty: config.difficulty as 'Easy' | 'Medium' | 'Hard'
            }).then(result => ({
              configId: config.id,
              isFirst: i === 0,
              question: result.question,
              answer: result.answer,
              topic: config.topic,
              difficulty: config.difficulty
            }))
          );
        }
      }

      // Wait for all questions to be generated
      const results = await Promise.all(allPromises);

      // Process results
      const updatedConfigs = [];
      
      for (const result of results) {
        if (result.isFirst) {
          // Update the original config
          const originalConfig = generationConfigs.find(c => c.id === result.configId);
          if (originalConfig) {
            updatedConfigs.push({
              ...originalConfig,
              question: result.question,
              answer: result.answer,
              showAnswer: false
            });
          }
        } else {
          // Create new config for additional questions
          updatedConfigs.push({
            id: Date.now() + Math.random(),
            topic: result.topic,
            difficulty: result.difficulty,
            question: result.question,
            answer: result.answer,
            showAnswer: false
          });
        }
      }

      setGenerationConfigs(updatedConfigs);
      setNumQuestions(updatedConfigs.length);
      toast.success('Questions generated successfully!');
    } catch (error) {
      console.error('Error generating questions:', error);
      toast.error('Failed to generate questions. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFlipCard = (id: number) => {
    setGenerationConfigs(prevConfigs =>
      prevConfigs.map(config =>
        config.id === id ? { ...config, showAnswer: !config.showAnswer } : config
      )
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50 dark:from-gray-950 dark:via-purple-950/20 dark:to-gray-950">
      <DashboardNav />

      <div className="container max-w-7xl mx-auto px-4 pt-24 pb-16">
        {/* Hero Header */}
        <div className="mb-12 text-center">
          <div className="inline-block mb-4">
            <span className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 text-sm font-semibold">
              <Sparkles className="w-4 h-4 inline mr-2" />
              AI-Powered Practice
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 dark:from-purple-400 dark:via-pink-400 dark:to-blue-400">
            Aptitude Question Bank
          </h1>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-lg">
            Generate custom questions or practice from our extensive question bank
          </p>
        </div>

        <Tabs defaultValue="generate" value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <div className="flex justify-center mb-6">
            <TabsList className="grid grid-cols-2 w-full md:w-[400px]">
              <TabsTrigger value="generate" className="flex items-center gap-2 data-[state=active]:bg-purple-600 data-[state=active]:text-white">
                <Lightbulb className="h-4 w-4" />
                Generate
              </TabsTrigger>
              <TabsTrigger value="questionBank" className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white">
                <Book className="h-4 w-4" />
                Practice
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Generate Questions Section */}
          <TabsContent value="generate" className="space-y-6">
            <Card className="shadow-md bg-white dark:bg-gray-800 border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-amber-500" />
                  Custom Question Generator
                </CardTitle>
                <CardDescription>
                  Specify the topic and difficulty for each question you want to generate.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* New input field for questions per config */}
                <div className="border rounded-md p-4 bg-gray-50 dark:bg-gray-900">
                  <label className="text-sm font-medium block mb-1">Questions per topic</label>
                  <div className="flex items-center gap-3">
                    <Input
                      type="number"
                      min="1"
                      max="5"
                      value={questionsPerConfig}
                      onChange={(e) => setQuestionsPerConfig(Math.max(1, Math.min(5, parseInt(e.target.value) || 1)))}
                      className="w-24"
                    />
                    <span className="text-sm text-muted-foreground">Generate multiple questions for each topic</span>
                  </div>
                </div>
                
                {generationConfigs.map((config, index) => (
                  <div key={config.id} className="border rounded-md p-4 bg-gray-50 dark:bg-gray-900">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className={`text-sm font-semibold ${generationConfigs.length > 1 ? '' : 'text-center'}`}>
                        Question {index + 1}
                      </h4>
                      {generationConfigs.length > 1 && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveQuestionConfig(config.id)}
                        >
                          <MinusCircle className="h-4 w-4 text-red-500" />
                        </Button>
                      )}
                    </div>
                    <div>
                      <label className="text-sm font-medium block mb-1">Topic</label>
                      <Input
                        placeholder="e.g., Calculus, Algorithms"
                        value={config.topic}
                        onChange={(e) => handleConfigChange(config.id, 'topic', e.target.value)}
                      />
                    </div>
                    <div className="mt-2">
                      <label className="text-sm font-medium block mb-1">Difficulty</label>
                      <Select
                        value={config.difficulty}
                        onValueChange={(value) => handleConfigChange(config.id, 'difficulty', value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select difficulty" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Easy">Easy</SelectItem>
                          <SelectItem value="Medium">Medium</SelectItem>
                          <SelectItem value="Hard">Hard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {config.question && (
                      <Card className="mt-4 shadow-sm bg-white dark:bg-gray-900 border">
                        <CardHeader>
                          <CardTitle>Generated Question</CardTitle>
                        </CardHeader>
                        <CardContent className="whitespace-pre-line">{config.question}</CardContent>
                        <CardFooter>
                          <Button variant="outline" onClick={() => handleFlipCard(config.id)}>
                            {config.showAnswer ? 'Hide Answer' : 'Show Answer'}
                          </Button>
                        </CardFooter>
                        {config.showAnswer && (
                          <CardContent className="mt-2 bg-muted/10 dark:bg-gray-800 border-t whitespace-pre-line">
                            <p className="text-muted-foreground">{config.answer}</p>
                          </CardContent>
                        )}
                      </Card>
                    )}
                  </div>
                ))}
                {generationConfigs.length < 5 && questionsPerConfig === 1 && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-4 w-full flex items-center justify-center gap-2"
                    onClick={handleAddQuestionConfig}
                  >
                    <PlusCircle className="h-4 w-4" />
                    Add Another Question
                  </Button>
                )}
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  onClick={handleGenerateQuestions}
                  disabled={isGenerating || generationConfigs.some(config => !config.topic)}
                >
                  {isGenerating ? (
                    <div className="flex items-center justify-center gap-2">
                      <RotateCw className="h-4 w-4 animate-spin" />
                      Generating Questions...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2">
                      <Lightbulb className="h-4 w-4" />
                      Generate {questionsPerConfig * generationConfigs.length} Question{questionsPerConfig * generationConfigs.length > 1 ? 's' : ''}
                    </div>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          {/* Question Bank Section (remains the same) */}
          <TabsContent value="questionBank" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {/* Filters */}
              <div className="md:col-span-1">
                <Card className="shadow-md bg-white dark:bg-gray-800 border sticky top-24">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Filter className="h-5 w-5 text-indigo-500" />
                      Filter Questions
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <QuestionFilters
                      topics={topics}
                      selectedTopics={selectedTopics}
                      setSelectedTopics={setSelectedTopics}
                      selectedDifficulty={selectedDifficulty}
                      setSelectedDifficulty={setSelectedDifficulty}
                      selectedRoles={selectedRoles}
                      setSelectedRoles={setSelectedRoles}
                      selectedCompanies={selectedCompanies}
                      setSelectedCompanies={setSelectedCompanies}
                      selectedFormat={selectedFormat}
                      setSelectedFormat={setSelectedFormat}
                    />
                  </CardContent>
                </Card>
              </div>

              {/* Question List */}
              <div className="md:col-span-3">
                <Card className="shadow-md bg-white dark:bg-gray-800 border">
                  <CardHeader className="border-b pb-4">
                    <div className="flex items-center justify-between">
                      <CardTitle>Practice Questions</CardTitle>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          className={questionViewMode === 'all' ? 'bg-muted' : ''}
                          onClick={() => setQuestionViewMode('all')}
                        >
                          All
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className={questionViewMode === 'bookmarked' ? 'bg-muted' : ''}
                          onClick={() => setQuestionViewMode('bookmarked')}
                        >
                          <BookmarkIcon className="h-4 w-4 mr-1" />
                          Bookmarked
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className={questionViewMode === 'recent' ? 'bg-muted' : ''}
                          onClick={() => setQuestionViewMode('recent')}
                        >
                          <Clock className="h-4 w-4 mr-1" />
                          Recent
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="py-6">
                    {currentQuestionsPage.length > 0 ? (
                      <div className="space-y-6">
                        {currentQuestionsPage.map(question => (
                          <QuestionCard
                            key={question.id}
                            question={question}
                            onToggleBookmark={toggleBookmark}
                            onMarkAttempted={markQuestionAttempted}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="bg-muted/50 rounded-lg p-8 text-center">
                        <Sparkles className="h-12 w-12 mx-auto mb-4 text-indigo-400" />
                        <h3 className="text-lg font-medium mb-2">No questions found</h3>
                        <p className="text-muted-foreground mb-4">
                          {questionViewMode === 'all' ? 'Try adjusting your filters to find more questions.' :
                            questionViewMode === 'bookmarked' ? 'No bookmarked questions yet. Start bookmarking!' :
                              'No recently attempted questions. Solve some questions to see them here.'}
                        </p>
                        {questionViewMode !== 'all' && (
                          <Button onClick={() => setQuestionViewMode('all')}>
                            Browse All Questions
                          </Button>
                        )}
                      </div>
                    )}

                    {/* Pagination */}
                    {currentQuestions.length > questionsPerPage && (
                      <div className="flex justify-center items-center mt-8">
                        <Button
                          variant="outline"
                          onClick={prevPage}
                          disabled={currentPage === 1}
                          className="mr-4 flex items-center gap-1"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Previous
                        </Button>
                        <span className="text-sm text-muted-foreground">
                          Page {currentPage} of {totalPages}
                        </span>
                        <Button
                          variant="outline"
                          onClick={nextPage}
                          disabled={currentPage === totalPages}
                          className="ml-4 flex items-center gap-1"
                        >
                          Next
                          <ChevronRight className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};
export default AptitudeQuestionBank;
