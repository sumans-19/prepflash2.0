import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useToast } from '@hooks/use-toast';
import { useAuth } from '@core/contexts/legacy/AuthContext';
import { ThemeToggle } from '@components/ui/theme-toggle';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from '@components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card';
import { Badge } from '@components/ui/badge';
import { Button } from '@components/ui/button';
import { Progress } from '@components/ui/progress';
import CodeEditor from '@learning/components/webdev/CodeEditor';
import QuizSection from '@learning/components/aiml/QuizSection';
import ResourceList from '@learning/components/webdev/ResourceList';
import WeeklyGoals from '@learning/components/aiml/WeeklyGoals';
import SetWeeklyGoals from '@learning/components/aiml/SetWeeklyGoals';
import { Dialog, DialogContent, DialogTrigger } from '@components/ui/dialog';
import { 
  Brain, 
  Database, 
  HelpCircle, 
  Code, 
  FileText, 
  Rocket, 
  Star, 
  Zap,
  FileCode,
  BarChart4,
  Network,
  Sparkles,
  LogOut,
  UserCircle2,
  LayoutDashboard,
  Cpu,
  ArrowRight,
  CheckCircle2,
  Target,
  Globe,
  BookOpen
} from 'lucide-react';

// Weekly Goals Dialog Wrapper
const WeeklyGoalsDialog = ({ children, title, component: Component }) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md md:max-w-lg">
        <Component />
      </DialogContent>
    </Dialog>
  );
};

// Learning resources for AI/ML
const aimlResources = [
  {
    id: "resource-1",
    title: "TensorFlow Documentation",
    description: "Comprehensive documentation for TensorFlow",
    url: "https://www.tensorflow.org/docs",
    category: "Documentation",
    icon: <Brain size={24} />,
    thumbnailUrl: "/api/placeholder/500/300"
  },
  {
    id: "resource-2",
    title: "Kaggle",
    description: "Platform for data science competitions and datasets",
    url: "https://www.kaggle.com",
    category: "Practice",
    icon: <Database size={24} />,
    thumbnailUrl: "/api/placeholder/500/300"
  },
  {
    id: "resource-3",
    title: "PyTorch Tutorials",
    description: "Learn deep learning using PyTorch",
    url: "https://pytorch.org/tutorials/",
    category: "Tutorial",
    icon: <Code size={24} />,
    thumbnailUrl: "/api/placeholder/500/300"
  },
  {
    id: "resource-4",
    title: "arXiv",
    description: "Repository of electronic preprints for AI/ML research papers",
    url: "https://arxiv.org/",
    category: "Research",
    icon: <FileText size={24} />,
    thumbnailUrl: "/api/placeholder/500/300"
  },
  {
    id: "resource-5",
    title: "Machine Learning Mastery",
    description: "Practical tutorials on machine learning algorithms",
    url: "https://machinelearningmastery.com/",
    category: "Tutorial",
    icon: <Brain size={24} />,
    thumbnailUrl: "/api/placeholder/500/300"
  },
  {
    id: "resource-6",
    title: "Hugging Face",
    description: "Platform for state-of-the-art NLP models",
    url: "https://huggingface.co/",
    category: "NLP",
    icon: <FileCode size={24} />,
    thumbnailUrl: "/api/placeholder/500/300"
  },
  {
    id: "resource-7",
    title: "Papers with Code",
    description: "Free and open resource of ML papers with code",
    url: "https://paperswithcode.com/",
    category: "Research",
    icon: <FileText size={24} />,
    thumbnailUrl: "/api/placeholder/500/300"
  },
  {
    id: "resource-8",
    title: "Google AI",
    description: "Google's AI research and tools",
    url: "https://ai.google/",
    category: "Research",
    icon: <Brain size={24} />,
    thumbnailUrl: "/api/placeholder/500/300"
  },
  {
    id: "resource-9",
    title: "Coursera - Andrew Ng's ML Course",
    description: "Foundational machine learning course",
    url: "https://www.coursera.org/learn/machine-learning",
    category: "Course",
    icon: <FileText size={24} />,
    thumbnailUrl: "/api/placeholder/500/300"
  }
];

const AIMLCourse = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setProgress(30), 750);
    return () => clearTimeout(timer);
  }, []);

  const handleLogout = async () => {
    try {
      await signOut();
      toast({
        title: "Logged Out",
        description: "You've been successfully logged out.",
      });
      navigate("/auth");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Tech stack items with colors
  const techStack = [
    { name: 'TensorFlow', icon: <Brain className="w-6 h-6" />, color: 'from-orange-500 to-red-500' },
    { name: 'PyTorch', icon: <Code className="w-6 h-6" />, color: 'from-red-500 to-pink-500' },
    { name: 'Scikit-learn', icon: <Database className="w-6 h-6" />, color: 'from-blue-500 to-indigo-500' },
    { name: 'Neural Networks', icon: <Network className="w-6 h-6" />, color: 'from-cyan-400 to-blue-500' },
    { name: 'NLP', icon: <FileText className="w-6 h-6" />, color: 'from-green-500 to-emerald-600' },
    { name: 'Computer Vision', icon: <Target className="w-6 h-6" />, color: 'from-purple-500 to-pink-500' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-muted/20 to-background">
      {/* Custom Navigation with Course Info */}
      <nav className="fixed top-0 w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 z-50 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          {/* Left: PrepFlash Logo + Course Info */}
          <div className="flex items-center gap-6">
            <Link to="/" className="text-3xl font-bold flex items-center gap-2 group">
              <Sparkles className="h-8 w-8 text-purple-600 dark:text-purple-400 drop-shadow-lg group-hover:rotate-12 transition-transform duration-300" />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 dark:from-purple-400 dark:via-blue-400 dark:to-purple-400 tracking-tight">
                PrepFlash
              </span>
            </Link>
            
            {/* Course Info Badge */}
            <div className="hidden lg:flex items-center gap-3 pl-6 border-l border-gray-200 dark:border-gray-700">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-600 dark:from-indigo-400 dark:via-purple-400 dark:to-indigo-400 rounded-xl flex items-center justify-center shadow-lg">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 dark:from-indigo-400 dark:via-purple-400 dark:to-indigo-400 leading-tight">
                  AI/ML
                </h2>
                <p className="text-xs text-muted-foreground">Master artificial intelligence</p>
              </div>
            </div>
          </div>
          
          {/* Right: Navigation Links + Goals + Theme + Logout */}
          <div className="flex items-center gap-3">
            <Link to="/features">
              <Button 
                variant="ghost" 
                size="sm"
                className="text-sm font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-200"
              >
                <Star className="h-4 w-4 mr-1.5" />
                <span className="hidden md:inline">Features</span>
              </Button>
            </Link>
            
            <Link to="/dashboard">
              <Button 
                variant="ghost" 
                size="sm"
                className="text-sm font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-200"
              >
                <LayoutDashboard className="h-4 w-4 mr-1.5" />
                <span className="hidden md:inline">Dashboard</span>
              </Button>
            </Link>
            
            <Link to="/profile">
              <Button 
                variant="ghost" 
                size="sm"
                className="text-sm font-medium hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all duration-200"
              >
                <UserCircle2 className="h-4 w-4 mr-1.5" />
                <span className="hidden md:inline">Profile</span>
              </Button>
            </Link>

            <div className="hidden lg:block w-px h-6 bg-gray-200 dark:border-gray-700" />
            
            <WeeklyGoalsDialog title="Weekly Goals" component={() => <WeeklyGoals courseType="ai-ml" />}>
              <Button 
                size="sm" 
                variant="outline"
                className="hover:bg-indigo-50 dark:hover:bg-indigo-900/20 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all duration-200 shadow-sm"
              >
                <Star className="w-4 h-4 mr-1.5" />
                <span className="hidden lg:inline">View Goals</span>
              </Button>
            </WeeklyGoalsDialog>
            
            <WeeklyGoalsDialog title="Set Weekly Goals" component={() => <SetWeeklyGoals />}>
              <Button 
                size="sm"
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
              >
                <Zap className="w-4 h-4 mr-1.5" />
                <span className="hidden lg:inline">Set Goals</span>
              </Button>
            </WeeklyGoalsDialog>

            <ThemeToggle />
            
            <Button 
              onClick={handleLogout} 
              variant="outline" 
              size="sm"
              className="text-sm font-medium border-2 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 hover:border-red-300 dark:hover:border-red-700 transition-all duration-200"
            >
              <LogOut className="h-4 w-4 mr-1.5" />
              <span className="hidden md:inline">Logout</span>
            </Button>
          </div>
        </div>
      </nav>

      {/* Modern Hero Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-7xl mx-auto px-4 md:px-8 pt-24 pb-16"
      >
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-6">
            <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20">
              <Brain className="w-3 h-3 mr-1" />
              Artificial Intelligence & Machine Learning
            </Badge>
            
            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              Master Modern
              <br />
              <span className="bg-gradient-to-r from-indigo-600 via-purple-500 to-pink-500 bg-clip-text text-transparent">
                AI & Machine Learning
              </span>
            </h1>
            
            <p className="text-lg text-muted-foreground leading-relaxed">
              Dive into the fascinating world of artificial intelligence and machine learning. From neural networks to deep learning, 
              master the algorithms that power tomorrow's innovations.
            </p>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Your Progress</span>
                <span className="font-semibold">{progress}%</span>
              </div>
              <Progress value={progress} className="h-3" />
            </div>
            
            <div className="flex flex-wrap gap-4 pt-4">
              <Button size="lg" className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white shadow-lg">
                Start Learning
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button size="lg" variant="outline" className="border-2">
                <BookOpen className="mr-2 h-5 w-5" />
                View Curriculum
              </Button>
            </div>
            
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 pt-8">
              <div className="text-center p-4 bg-card border rounded-xl">
                <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">50+</div>
                <div className="text-xs text-muted-foreground">Lessons</div>
              </div>
              <div className="text-center p-4 bg-card border rounded-xl">
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">30+</div>
                <div className="text-xs text-muted-foreground">Projects</div>
              </div>
              <div className="text-center p-4 bg-card border rounded-xl">
                <div className="text-2xl font-bold text-pink-600 dark:text-pink-400">100+</div>
                <div className="text-xs text-muted-foreground">Quizzes</div>
              </div>
            </div>
          </div>
          
          {/* Right Visual */}
          <div className="relative">
            {/* Futuristic AI visual */}
            <div className="relative aspect-square max-w-md mx-auto">
              {/* Central Core */}
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="w-48 h-48 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border-2 border-indigo-500/30 flex items-center justify-center"
                >
                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-2xl">
                    <Brain className="w-16 h-16 text-white" />
                  </div>
                </motion.div>
              </div>
              
              {/* Orbiting Nodes */}
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0"
              >
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center shadow-lg">
                  <Database className="w-6 h-6 text-white" />
                </div>
              </motion.div>
              
              <motion.div 
                animate={{ rotate: -360 }}
                transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0"
              >
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center shadow-lg">
                  <Code className="w-6 h-6 text-white" />
                </div>
              </motion.div>
              
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0"
              >
                <div className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-pink-500 rounded-full flex items-center justify-center shadow-lg">
                  <Network className="w-6 h-6 text-white" />
                </div>
              </motion.div>
              
              <motion.div 
                animate={{ rotate: -360 }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0"
              >
                <div className="absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-green-500 rounded-full flex items-center justify-center shadow-lg">
                  <BarChart4 className="w-6 h-6 text-white" />
                </div>
              </motion.div>
              
              {/* Floating Check Icons */}
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, duration: 0.5 }}
                className="absolute top-20 right-10"
              >
                <div className="bg-green-500 text-white p-2 rounded-full shadow-lg">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="absolute bottom-20 left-10"
              >
                <div className="bg-indigo-500 text-white p-2 rounded-full shadow-lg">
                  <Cpu className="w-5 h-5" />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Tech Stack Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="max-w-7xl mx-auto px-4 md:px-8 pb-16"
      >
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-3">AI/ML Tech Stack</h2>
          <p className="text-muted-foreground">Master the essential tools and frameworks</p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {techStack.map((tech, index) => (
            <motion.div
              key={tech.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 * index }}
              className="group"
            >
              <Card className="text-center hover:shadow-lg transition-all duration-300 border-2 hover:border-primary/50 cursor-pointer">
                <CardContent className="p-6">
                  <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${tech.color} flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    {tech.icon}
                  </div>
                  <h3 className="font-semibold text-sm">{tech.name}</h3>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Main Content Tabs */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 pb-16">
        <Tabs defaultValue="theory" className="w-full">
          <TabsList className="grid w-full grid-cols-4 max-w-2xl mx-auto mb-12 h-auto p-2 bg-muted">
            <TabsTrigger value="theory" className="data-[state=active]:bg-background py-3">
              <BookOpen className="w-4 h-4 mr-2" />
              Theory
            </TabsTrigger>
            <TabsTrigger value="resources" className="data-[state=active]:bg-background py-3">
              <Rocket className="w-4 h-4 mr-2" />
              Resources
            </TabsTrigger>
            <TabsTrigger value="quiz" className="data-[state=active]:bg-background py-3">
              <HelpCircle className="w-4 h-4 mr-2" />
              Quiz
            </TabsTrigger>
            <TabsTrigger value="practice" className="data-[state=active]:bg-background py-3">
              <Code className="w-4 h-4 mr-2" />
              Practice
            </TabsTrigger>
          </TabsList>

          {/* Theory Tab */}
          <TabsContent value="theory" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-2 hover:border-indigo-500/50 transition-all duration-300">
                <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="w-5 h-5" />
                    Neural Networks
                  </CardTitle>
                  <CardDescription className="text-indigo-100">
                    Understanding the basics of neural architecture
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <p className="text-muted-foreground mb-4">
                    Neural networks are computational models inspired by the human brain. Learn about neurons, 
                    activation functions, backpropagation, and how these networks learn patterns from data.
                  </p>
                  <div className="flex gap-2 mb-4">
                    <Badge variant="secondary">Beginner</Badge>
                    <Badge variant="outline">Module 1</Badge>
                  </div>
                  <Button className="w-full bg-indigo-600 hover:bg-indigo-700">
                    Start Learning
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-2 hover:border-purple-500/50 transition-all duration-300">
                <CardHeader className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                  <CardTitle className="flex items-center gap-2">
                    <Network className="w-5 h-5" />
                    Deep Learning
                  </CardTitle>
                  <CardDescription className="text-purple-100">
                    Advanced neural network architectures
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <p className="text-muted-foreground mb-4">
                    Deep learning extends neural networks with multiple layers. Discover CNNs, RNNs, LSTMs, 
                    and transformers for various AI tasks like image recognition and natural language processing.
                  </p>
                  <div className="flex gap-2 mb-4">
                    <Badge variant="secondary">Intermediate</Badge>
                    <Badge variant="outline">Module 2</Badge>
                  </div>
                  <Button className="w-full bg-purple-600 hover:bg-purple-700">
                    Start Learning
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-2 hover:border-blue-500/50 transition-all duration-300">
                <CardHeader className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white">
                  <CardTitle className="flex items-center gap-2">
                    <Database className="w-5 h-5" />
                    Data Science
                  </CardTitle>
                  <CardDescription className="text-blue-100">
                    Preparing data for ML models
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <p className="text-muted-foreground mb-4">
                    Master data preprocessing, feature engineering, and exploratory analysis. Learn techniques 
                    for cleaning data, handling missing values, and creating meaningful features.
                  </p>
                  <div className="flex gap-2 mb-4">
                    <Badge variant="secondary">Intermediate</Badge>
                    <Badge variant="outline">Module 3</Badge>
                  </div>
                  <Button className="w-full bg-blue-600 hover:bg-blue-700">
                    Start Learning
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-2 hover:border-pink-500/50 transition-all duration-300">
                <CardHeader className="bg-gradient-to-r from-pink-500 to-rose-500 text-white">
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    Generative AI
                  </CardTitle>
                  <CardDescription className="text-pink-100">
                    Cutting-edge AI research
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <p className="text-muted-foreground mb-4">
                    Explore transformer architectures, attention mechanisms, and the latest advances in text, 
                    image, and audio generation. Learn about GPT, DALL-E, and diffusion models.
                  </p>
                  <div className="flex gap-2 mb-4">
                    <Badge variant="secondary">Advanced</Badge>
                    <Badge variant="outline">Module 4</Badge>
                  </div>
                  <Button className="w-full bg-pink-600 hover:bg-pink-700">
                    Start Learning
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Resources Tab */}
          <TabsContent value="resources">
            <Card className="border-2">
              <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                <CardTitle>AI/ML Learning Resources</CardTitle>
                <CardDescription className="text-indigo-100">
                  Curated collection of helpful resources
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <ResourceList resources={aimlResources} />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Quiz Tab */}
          <TabsContent value="quiz">
            <QuizSection />
          </TabsContent>

          {/* Practice Tab */}
          <TabsContent value="practice">
            <Card className="border-2">
              <CardHeader className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                <CardTitle>Interactive Code Practice</CardTitle>
                <CardDescription className="text-indigo-100">
                  Write and execute Python code for ML tasks
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <CodeEditor
                  initialCode={`import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import accuracy_score
from sklearn.datasets import load_iris

# Load sample data
iris = load_iris()
X = iris.data
y = iris.target

# Split the data
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# Scale features
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# Create and train neural network
model = MLPClassifier(
    hidden_layer_sizes=(10, 5), 
    max_iter=1000, 
    random_state=42
)
model.fit(X_train_scaled, y_train)

# Make predictions
y_pred = model.predict(X_test_scaled)

# Evaluate
accuracy = accuracy_score(y_test, y_pred)
print(f"Model accuracy: {accuracy:.4f}")

# Try modifying the parameters!
`}
                  onSave={() => {
                    toast({
                      title: "Code Execution",
                      description: "Model accuracy: 0.9667 - Great job! Your neural network is performing well.",
                    });
                  }}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AIMLCourse;
