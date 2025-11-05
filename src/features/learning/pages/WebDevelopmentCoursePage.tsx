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
import QuizSection from '@learning/components/webdev/QuizSection';
import ResourceList from '@learning/components/webdev/ResourceList';
import { 
  BookOpen, 
  Code, 
  FileCode, 
  HelpCircle, 
  Sun, 
  Moon, 
  Rocket, 
  Star, 
  Zap,
  Layout,
  Palette,
  Terminal,
  Smartphone,
  Globe,
  Cpu,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  LogOut,
  UserCircle2,
  LayoutDashboard
} from 'lucide-react';
import WeeklyGoals from '@learning/components/webdev/WeeklyGoals';
import SetWeeklyGoals from '@learning/components/webdev/SetWeeklyGoals';
import { Dialog, DialogContent, DialogTrigger } from '@components/ui/dialog';
import { DashboardNav } from '@layouts/DashboardNav';

// Resources data (unchanged)
const resources = [
  {
    id: "resource-1",
    title: "MDN Web Docs",
    description: "Comprehensive documentation for web technologies",
    url: "https://developer.mozilla.org",
    category: "Documentation",
    icon: <BookOpen size={24} />,
    thumbnailUrl: "https://static-assets.codecademy.com/Courses/reading-documentation/mdn_homepage.png"
  },
  {
    id: "resource-2",
    title: "freeCodeCamp",
    description: "Free interactive coding lessons",
    url: "https://www.freecodecamp.org",
    category: "Interactive Learning",
    icon: <HelpCircle size={24} />,
    thumbnailUrl: "https://images.pexels.com/photos/4144222/pexels-photo-4144222.jpeg"
  },
  {
    id: "resource-3",
    title: "CSS-Tricks",
    description: "Tips, tricks, and techniques on using CSS",
    url: "https://css-tricks.com",
    category: "CSS",
    icon: <Code size={24} />,
    thumbnailUrl: "https://images.pexels.com/photos/270404/pexels-photo-270404.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2"
  },
  {
    id: "resource-4",
    title: "Frontend Masters",
    description: "In-depth courses from industry experts",
    url: "https://frontendmasters.com",
    category: "Course",
    icon: <BookOpen size={24} />,
    thumbnailUrl: "https://static.frontendmasters.com/assets/fm/med/features/dashboard.webp"
  },
  {
    id: "resource-5",
    title: "W3Schools",
    description: "Web development tutorials covering all the major web technologies",
    url: "https://www.w3schools.com",
    category: "Tutorial",
    icon: <BookOpen size={24} />,
    thumbnailUrl: "https://www.skillfinder.com.au/media/wysiwyg/W3.png"
  },
  {
    id: "resource-6",
    title: "GitHub - Front-end Checklist",
    description: "The perfect Front-End Checklist for modern websites",
    url: "https://github.com/thedaviddias/Front-End-Checklist",
    category: "JavaScript",
    icon: <FileCode size={24} />,
    thumbnailUrl: "https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png"
  },
  {
    id: "resource-7",
    title: "Can I Use",
    description: "Browser support tables for modern web technologies",
    url: "https://caniuse.com/",
    category: "Tool",
    icon: <HelpCircle size={24} />,
    thumbnailUrl: "https://caniuse.com/img/favicon-128.png"
  },
  {
    id: "resource-8",
    title: "web.dev",
    description: "Guidance and tools from Google's web team",
    url: "https://web.dev/",
    category: "Documentation",
    icon: <BookOpen size={24} />,
    thumbnailUrl: "https://thumbs.dreamstime.com/b/web-development-coding-programming-internet-technology-business-concept-web-development-coding-programming-internet-technology-121903546.jpg"
  },
  {
    id: "resource-9",
    title: "JavaScript.info",
    description: "Modern JavaScript Tutorial",
    url: "https://javascript.info/",
    category: "JavaScript",
    icon: <Code size={24} />,
    thumbnailUrl: "https://bairesdev.mo.cloudinary.net/blog/2023/08/What-Is-JavaScript-Used-For.jpg?tx=w_1920,q_auto"
  }
];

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

const WebDevelopmentCourse = () => {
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
    { name: 'HTML5', icon: <Layout className="w-6 h-6" />, color: 'from-orange-500 to-red-500' },
    { name: 'CSS3', icon: <Palette className="w-6 h-6" />, color: 'from-blue-500 to-indigo-500' },
    { name: 'JavaScript', icon: <Code className="w-6 h-6" />, color: 'from-yellow-400 to-yellow-600' },
    { name: 'React', icon: <Cpu className="w-6 h-6" />, color: 'from-cyan-400 to-blue-500' },
    { name: 'Node.js', icon: <Terminal className="w-6 h-6" />, color: 'from-green-500 to-emerald-600' },
    { name: 'Responsive', icon: <Smartphone className="w-6 h-6" />, color: 'from-purple-500 to-pink-500' },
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
              <div className="w-10 h-10 bg-gradient-to-br from-purple-600 via-blue-600 to-purple-600 dark:from-purple-400 dark:via-blue-400 dark:to-purple-400 rounded-xl flex items-center justify-center shadow-lg">
                <Code className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-lg bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 dark:from-purple-400 dark:via-blue-400 dark:to-purple-400 leading-tight">
                  Web Development
                </h2>
                <p className="text-xs text-muted-foreground">Master full-stack development</p>
              </div>
            </div>
          </div>
          
          {/* Right: Navigation Links + Goals + Theme + Logout */}
          <div className="flex items-center gap-3">
            <Link to="/features">
              <Button 
                variant="ghost" 
                size="sm"
                className="text-sm font-medium hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-200"
              >
                <Star className="h-4 w-4 mr-1.5" />
                <span className="hidden md:inline">Features</span>
              </Button>
            </Link>
            
            <Link to="/dashboard">
              <Button 
                variant="ghost" 
                size="sm"
                className="text-sm font-medium hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-200"
              >
                <LayoutDashboard className="h-4 w-4 mr-1.5" />
                <span className="hidden md:inline">Dashboard</span>
              </Button>
            </Link>
            
            <Link to="/profile">
              <Button 
                variant="ghost" 
                size="sm"
                className="text-sm font-medium hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-200"
              >
                <UserCircle2 className="h-4 w-4 mr-1.5" />
                <span className="hidden md:inline">Profile</span>
              </Button>
            </Link>

            <div className="hidden lg:block w-px h-6 bg-gray-200 dark:bg-gray-700" />
            
            <WeeklyGoalsDialog title="Weekly Goals" component={() => <WeeklyGoals courseType="web-development" />}>
              <Button 
                size="sm" 
                variant="outline"
                className="hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:text-purple-600 dark:hover:text-purple-400 hover:border-purple-300 dark:hover:border-purple-700 transition-all duration-200 shadow-sm"
              >
                <Star className="w-4 h-4 mr-1.5" />
                <span className="hidden lg:inline">View Goals</span>
              </Button>
            </WeeklyGoalsDialog>
            
            <WeeklyGoalsDialog title="Set Weekly Goals" component={() => <SetWeeklyGoals />}>
              <Button 
                size="sm"
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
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
              <Globe className="w-3 h-3 mr-1" />
              Full Stack Development
            </Badge>
            
            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              Master Modern
              <br />
              <span className="bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent">
                Web Development
              </span>
            </h1>
            
            <p className="text-lg text-muted-foreground leading-relaxed">
              Build stunning, responsive websites and powerful web applications. Learn the complete stack from front-end design to back-end architecture.
            </p>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Course Progress</span>
                <span className="font-semibold text-primary">{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-3 pt-4">
              <Button size="lg" className="gap-2">
                <Rocket className="w-4 h-4" />
                Start Learning
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button size="lg" variant="outline" className="gap-2">
                <FileCode className="w-4 h-4" />
                View Curriculum
              </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 pt-6">
              <div className="space-y-1">
                <div className="text-2xl font-bold text-primary">50+</div>
                <div className="text-xs text-muted-foreground">Lessons</div>
              </div>
              <div className="space-y-1">
                <div className="text-2xl font-bold text-primary">20+</div>
                <div className="text-xs text-muted-foreground">Projects</div>
              </div>
              <div className="space-y-1">
                <div className="text-2xl font-bold text-primary">10+</div>
                <div className="text-xs text-muted-foreground">Hours</div>
              </div>
            </div>
          </div>

          {/* Right Content - Browser Mockup */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            {/* Browser Window */}
            <div className="bg-card border border-border rounded-xl shadow-2xl overflow-hidden">
              {/* Browser Header */}
              <div className="bg-muted/50 border-b border-border px-4 py-3 flex items-center gap-2">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
                <div className="flex-1 flex items-center gap-2 ml-4">
                  <div className="bg-background rounded px-3 py-1 text-xs text-muted-foreground flex items-center gap-2 flex-1 max-w-sm">
                    <Globe className="w-3 h-3" />
                    <span>localhost:3000</span>
                  </div>
                </div>
              </div>

              {/* Browser Content - Code Editor Look */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-6 font-mono text-sm">
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <span className="text-gray-500">1</span>
                    <span className="text-purple-400">&lt;div</span>
                    <span className="text-blue-400">className</span>
                    <span className="text-white">=</span>
                    <span className="text-green-400">"container"</span>
                    <span className="text-purple-400">&gt;</span>
                  </div>
                  <div className="flex gap-2 pl-6">
                    <span className="text-gray-500">2</span>
                    <span className="text-purple-400">&lt;h1</span>
                    <span className="text-purple-400">&gt;</span>
                    <span className="text-white">Welcome to Web Dev</span>
                    <span className="text-purple-400">&lt;/h1&gt;</span>
                  </div>
                  <div className="flex gap-2 pl-6">
                    <span className="text-gray-500">3</span>
                    <span className="text-purple-400">&lt;p</span>
                    <span className="text-purple-400">&gt;</span>
                    <span className="text-white">Build amazing things</span>
                    <span className="text-purple-400">&lt;/p&gt;</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-gray-500">4</span>
                    <span className="text-purple-400">&lt;/div&gt;</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Code Elements */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-4 -right-4 bg-gradient-to-br from-primary to-purple-500 rounded-lg p-3 shadow-lg"
            >
              <Code className="w-6 h-6 text-white" />
            </motion.div>

            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-4 -left-4 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg p-3 shadow-lg"
            >
              <CheckCircle2 className="w-6 h-6 text-white" />
            </motion.div>
          </motion.div>
        </div>

        {/* Tech Stack Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-16"
        >
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-2">Technologies You'll Master</h2>
            <p className="text-muted-foreground">Build with modern tools and frameworks</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {techStack.map((tech, index) => (
              <motion.div
                key={tech.name}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.5 + index * 0.1 }}
                whileHover={{ scale: 1.05, y: -5 }}
                className="bg-card border border-border rounded-xl p-6 flex flex-col items-center gap-3 hover:shadow-lg transition-all"
              >
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${tech.color} flex items-center justify-center text-white`}>
                  {tech.icon}
                </div>
                <span className="font-medium text-sm">{tech.name}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </motion.div>

      {/* Main Content Tabs */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-12">
        <Tabs defaultValue="theory" className="space-y-8">
          <TabsList className="inline-flex h-auto p-1 bg-muted rounded-xl w-full max-w-2xl mx-auto grid grid-cols-4">
            <TabsTrigger 
              value="theory" 
              className="flex items-center justify-center gap-2 py-3 data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              <BookOpen className="h-4 w-4" /> 
              <span className="hidden sm:inline">Theory</span>
            </TabsTrigger>
            <TabsTrigger 
              value="resources" 
              className="flex items-center justify-center gap-2 py-3 data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              <FileCode className="h-4 w-4" /> 
              <span className="hidden sm:inline">Resources</span>
            </TabsTrigger>
            <TabsTrigger 
              value="quiz" 
              className="flex items-center justify-center gap-2 py-3 data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              <HelpCircle className="h-4 w-4" /> 
              <span className="hidden sm:inline">Quiz</span>
            </TabsTrigger>
            <TabsTrigger 
              value="practice" 
              className="flex items-center justify-center gap-2 py-3 data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              <Code className="h-4 w-4" /> 
              <span className="hidden sm:inline">Practice</span>
            </TabsTrigger>
          </TabsList>

          {/* Theory Section - Modern Redesign */}
          <TabsContent value="theory" className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card className="border-border overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-primary/10 via-purple-500/10 to-pink-500/10 border-b border-border">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <Badge variant="secondary" className="mb-2">
                        <BookOpen className="w-3 h-3 mr-1" />
                        Fundamentals
                      </Badge>
                      <CardTitle className="text-2xl font-bold flex items-center gap-2">
                        Introduction to Web Development
                      </CardTitle>
                      <CardDescription>
                        Understanding the foundation of web technologies
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
              
                <CardContent className="p-6 md:p-8 space-y-8">
                  <div className="prose prose-slate max-w-none dark:prose-invert">
                    <p className="text-lg leading-relaxed text-muted-foreground">
                      The web's creation involves a fascinating duality: the visible <strong className="text-foreground">front-end</strong>, where user interactions spark, and the hidden <strong className="text-foreground">back-end</strong>, the silent engine powering it all.
                    </p>

                    <div className="mt-8 space-y-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                          <Layout className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="text-2xl font-bold">The Front-End Technologies</h3>
                      </div>
                      
                      <p className="text-muted-foreground">The trinity of front-end technologies shapes the user experience:</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 not-prose">
                        <motion.div 
                          whileHover={{ scale: 1.02, y: -4 }}
                          className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20 p-6 rounded-xl border border-orange-200 dark:border-orange-800 shadow-sm"
                        >
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white font-bold text-sm">
                              H
                            </div>
                            <h4 className="font-bold text-lg">HTML5</h4>
                          </div>
                          <p className="text-sm text-muted-foreground">The structural foundation of web pages, defining content elements and semantic markup.</p>
                        </motion.div>
                        
                        <motion.div 
                          whileHover={{ scale: 1.02, y: -4 }}
                          className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 p-6 rounded-xl border border-blue-200 dark:border-blue-800 shadow-sm"
                        >
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                              C
                            </div>
                            <h4 className="font-bold text-lg">CSS3</h4>
                          </div>
                          <p className="text-sm text-muted-foreground">The styling language that controls the presentation, layout, and responsive design.</p>
                        </motion.div>
                        
                        <motion.div 
                          whileHover={{ scale: 1.02, y: -4 }}
                          className="bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-950/20 dark:to-amber-950/20 p-6 rounded-xl border border-yellow-200 dark:border-yellow-800 shadow-sm"
                        >
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-white font-bold text-sm">
                              JS
                            </div>
                            <h4 className="font-bold text-lg">JavaScript</h4>
                          </div>
                          <p className="text-sm text-muted-foreground">The programming language that adds interactivity and dynamic behavior to websites.</p>
                        </motion.div>
                      </div>

                      <div className="bg-primary/5 border border-primary/20 p-6 rounded-xl mt-6">
                        <div className="flex items-start gap-3">
                          <Zap className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                          <div>
                            <h4 className="font-semibold mb-2">Modern Frontend Frameworks</h4>
                            <p className="text-sm text-muted-foreground">
                              Modern front-end development often leverages frameworks like React, Vue, and Angular – collections of reusable components simplifying the creation of complex interfaces.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-12 space-y-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                          <Terminal className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="text-2xl font-bold">The Back-End Systems</h3>
                      </div>
                      
                      <p className="text-muted-foreground">The back-end handles the server-side operations:</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 not-prose">
                        <motion.div whileHover={{ scale: 1.02 }} className="flex items-start gap-4 p-5 bg-card border border-border rounded-xl">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center flex-shrink-0">
                            <Code className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold mb-1">Server-side Processing</h4>
                            <p className="text-sm text-muted-foreground">The calculations and logic behind the scenes.</p>
                          </div>
                        </motion.div>
                        
                        <motion.div whileHover={{ scale: 1.02 }} className="flex items-start gap-4 p-5 bg-card border border-border rounded-xl">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center flex-shrink-0">
                            <FileCode className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold mb-1">Database Management</h4>
                            <p className="text-sm text-muted-foreground">Storing and retrieving application data.</p>
                          </div>
                        </motion.div>
                        
                        <motion.div whileHover={{ scale: 1.02 }} className="flex items-start gap-4 p-5 bg-card border border-border rounded-xl">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
                            <Globe className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold mb-1">API Development</h4>
                            <p className="text-sm text-muted-foreground">Creating interfaces for data exchange between systems.</p>
                          </div>
                        </motion.div>
                        
                        <motion.div whileHover={{ scale: 1.02 }} className="flex items-start gap-4 p-5 bg-card border border-border rounded-xl">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center flex-shrink-0">
                            <CheckCircle2 className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold mb-1">User Authentication</h4>
                            <p className="text-sm text-muted-foreground">Verifying user identities and managing access control.</p>
                          </div>
                        </motion.div>
                      </div>

                      <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 p-6 rounded-xl mt-6">
                        <div className="flex items-start gap-3">
                          <Terminal className="h-5 w-5 text-green-600 dark:text-green-400 mt-1 flex-shrink-0" />
                          <div>
                            <h4 className="font-semibold mb-2">Popular Back-End Technologies</h4>
                            <p className="text-sm text-muted-foreground">
                              Back-end development commonly uses languages and frameworks like Node.js, Python (Django, Flask), Ruby on Rails, PHP, and Java Spring Boot to build robust server-side applications.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-12 space-y-6">
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                          <Rocket className="w-5 h-5 text-white" />
                        </div>
                        <h3 className="text-2xl font-bold">The Full Stack Journey</h3>
                      </div>

                      <p className="text-muted-foreground">
                        The path to becoming a proficient web developer involves mastering both front-end and back-end technologies. This "full-stack" approach empowers you to create complete web applications from start to finish.
                      </p>

                      <div className="bg-gradient-to-br from-card to-muted/20 border border-border p-6 rounded-xl not-prose">
                        <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                          <ArrowRight className="w-5 h-5 text-primary" />
                          Development Workflow
                        </h4>
                        <div className="space-y-3">
                          {[
                            { step: 1, title: 'Planning & Design', desc: 'Define requirements and create wireframes/mockups' },
                            { step: 2, title: 'Front-End Development', desc: 'Build the user interface and client-side functionality' },
                            { step: 3, title: 'Back-End Development', desc: 'Create server, database, and APIs' },
                            { step: 4, title: 'Testing & Debugging', desc: 'Ensure functionality and fix issues' },
                            { step: 5, title: 'Deployment & Maintenance', desc: 'Launch and continually improve' },
                          ].map((item) => (
                            <div key={item.step} className="flex items-start gap-3">
                              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center flex-shrink-0 text-white text-sm font-bold">
                                {item.step}
                              </div>
                              <div>
                                <span className="font-semibold">{item.title}</span>: <span className="text-muted-foreground">{item.desc}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-6 not-prose mt-6">
                        <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/10 dark:to-red-950/10 p-6 rounded-xl border border-orange-200 dark:border-orange-800">
                          <h4 className="font-bold mb-4 flex items-center gap-2">
                            <Layout className="w-5 h-5 text-orange-600" />
                            Front-End Skills
                          </h4>
                          <ul className="space-y-2.5">
                            {['HTML5 & Semantic Markup', 'CSS & Layout Techniques', 'JavaScript & DOM Manipulation', 'React, Vue, or Angular', 'Responsive Design'].map((skill) => (
                              <li key={skill} className="flex items-center gap-2 text-sm">
                                <CheckCircle2 className="w-4 h-4 text-orange-600 flex-shrink-0" />
                                <span>{skill}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/10 dark:to-emerald-950/10 p-6 rounded-xl border border-green-200 dark:border-green-800">
                          <h4 className="font-bold mb-4 flex items-center gap-2">
                            <Terminal className="w-5 h-5 text-green-600" />
                            Back-End Skills
                          </h4>
                          <ul className="space-y-2.5">
                            {['Server-side Programming', 'Database Management', 'API Development', 'Authentication & Security', 'Server Configuration'].map((skill) => (
                              <li key={skill} className="flex items-center gap-2 text-sm">
                                <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
                                <span>{skill}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="bg-primary/5 border border-primary/20 p-6 rounded-xl not-prose mt-6">
                        <h4 className="font-bold text-lg mb-4 flex items-center gap-2">
                          <Star className="w-5 h-5 text-primary" />
                          Why Learn Web Development?
                        </h4>
                        <div className="grid md:grid-cols-3 gap-4">
                          {[
                            { title: 'High Demand', desc: 'Web developers are consistently among the most sought-after professionals in the tech industry.', color: 'from-blue-500 to-indigo-500' },
                            { title: 'Creative Freedom', desc: 'Express your creativity while solving complex problems with elegant solutions.', color: 'from-purple-500 to-pink-500' },
                            { title: 'Remote Work', desc: 'Enjoy the flexibility of working from anywhere with just a computer and internet connection.', color: 'from-green-500 to-emerald-500' },
                          ].map((benefit) => (
                            <div key={benefit.title} className="bg-card border border-border p-4 rounded-lg">
                              <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${benefit.color} mb-3 flex items-center justify-center`}>
                                <CheckCircle2 className="w-5 h-5 text-white" />
                              </div>
                              <h5 className="font-semibold mb-2">{benefit.title}</h5>
                              <p className="text-sm text-muted-foreground">{benefit.desc}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* Resources Section */}
          <TabsContent value="resources">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <ResourceList resources={resources} />
            </motion.div>
          </TabsContent>

          {/* Quiz Section */}
          <TabsContent value="quiz">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <QuizSection />
            </motion.div>
          </TabsContent>

          {/* Practice Section */}
          <TabsContent value="practice">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Card className="border-border">
                <CardHeader className="bg-gradient-to-r from-purple-500/10 via-pink-500/10 to-red-500/10 border-b border-border">
                  <div className="space-y-2">
                    <Badge variant="secondary">
                      <Code className="w-3 h-3 mr-1" />
                      Hands-On Practice
                    </Badge>
                    <CardTitle className="text-2xl font-bold">
                      Interactive Coding Environment
                    </CardTitle>
                    <CardDescription>
                      Apply what you've learned in a real coding environment
                    </CardDescription>
                  </div>
                </CardHeader>

                <CardContent className="p-6 space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Task: Create a Simple Button Component</h3>
                    <p className="text-muted-foreground">
                      Practice your HTML and CSS skills by creating a styled button component.
                    </p>
                  </div>
                  
                  <div className="bg-muted/50 rounded-lg overflow-hidden border border-border">
                    <CodeEditor 
                      defaultCode={`<!-- Create a button with these requirements: -->
<!-- 1. Use proper HTML5 semantic elements -->
<!-- 2. Style it with CSS to have rounded corners -->
<!-- 3. Add a hover effect -->
<!-- 4. Include an icon (you can use emoji) -->

<button class="custom-button">
  <!-- Your code here -->
</button>

<style>
  .custom-button {
    /* Your styles here */
  }
</style>`}
                    />
                  </div>
                  
                  <div className="flex gap-3 justify-end">
                    <Button 
                      variant="outline"
                      onClick={() => toast({
                        title: "Hint",
                        description: "Try using padding, border-radius, and transition properties for a smooth effect.",
                      })}
                    >
                      <HelpCircle className="w-4 h-4 mr-2" />
                      Get Hint
                    </Button>
                    
                    <Button 
                      onClick={() => toast({
                        title: "Code submitted!",
                        description: "Great job on completing the practice exercise.",
                      })}
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Submit Solution
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Community Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="max-w-7xl mx-auto px-4 md:px-8 py-16"
      >
        <Card className="border-border overflow-hidden bg-gradient-to-br from-primary/10 via-purple-500/10 to-pink-500/10">
          <CardContent className="p-8 md:p-12">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="space-y-6">
                <Badge variant="secondary">
                  <Globe className="w-3 h-3 mr-1" />
                  Join the Community
                </Badge>
                <h2 className="text-3xl md:text-4xl font-bold">Connect with Fellow Developers</h2>
                <p className="text-muted-foreground text-lg">
                  Share your journey, ask questions, and collaborate with other developers exploring the web development universe.
                </p>
                <div className="flex flex-wrap gap-3 pt-4">
                  <Button size="lg">
                    <Star className="w-4 h-4 mr-2" />
                    Join Discord
                  </Button>
                  <Button size="lg" variant="outline">
                    <FileCode className="w-4 h-4 mr-2" />
                    Browse Forums
                  </Button>
                </div>
              </div>
              
              <div className="flex justify-center">
                <div className="relative w-64 h-64">
                  {/* Central Hub */}
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0"
                  >
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center">
                      <Code className="w-10 h-10 text-white" />
                    </div>
                    
                    {/* Orbiting Nodes */}
                    {[0, 60, 120, 180, 240, 300].map((angle, i) => {
                      const radian = (angle * Math.PI) / 180;
                      const x = Math.cos(radian) * 100;
                      const y = Math.sin(radian) * 100;
                      
                      return (
                        <motion.div
                          key={i}
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                          className="absolute w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center"
                          style={{
                            top: `calc(50% + ${y}px)`,
                            left: `calc(50% + ${x}px)`,
                            transform: 'translate(-50%, -50%)',
                          }}
                        >
                          <div className="w-6 h-6 bg-white rounded-full"></div>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Footer */}
      <footer className="bg-muted/30 border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-purple-500 rounded-lg flex items-center justify-center">
                <Code className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold">Web Development Course</span>
            </div>
            
            <div className="text-muted-foreground text-sm text-center">
              Master modern web development with hands-on projects and expert guidance.
            </div>
            
            <div className="flex gap-2">
              <Button variant="ghost" size="icon">
                <Globe className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon">
                <Code className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon">
                <FileCode className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </footer>
</div>
);
};

export default WebDevelopmentCourse;