import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Sparkles, Terminal, BookMarked, BookOpen, Users, GitBranch, User, Monitor, Target, ArrowRight, Zap } from "lucide-react";
import { DashboardNav } from '@layouts/DashboardNav';
import { useTheme } from '@components/ui/theme-provider';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { safeFirestoreOperation } from '@/lib/firestore-helper';
import { motion } from 'framer-motion';

// SVG imports
import MockInterviewSVG2 from '@/assets/svgs/undraw_interview_yz52.svg';
import CodingSVG from '@/assets/svgs/undraw_programmer_raqr.svg';
import StudyToolkitSVG from '@/assets/svgs/studytoolkit.svg';
import LearningHubSVG from '@/assets/svgs/learninghub.svg';
import DevCommunitySVG from '@/assets/svgs/devcommunity.svg';
import CodeLabSVG from '@/assets/svgs/codelab.svg';
import DevProfileSVG from '@/assets/svgs/profile.svg';
import TechRadarSVG from '@/assets/svgs/technews.svg';
import Resume from '@/assets/svgs/undraw_resume-folder_hf4p.svg';
import Jobs from '@/assets/svgs/undraw_career-progress_vfq5.svg';

const Dashboard = () => {
    const [userName, setUserName] = useState("");
    const [timeOfDay, setTimeOfDay] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUserName = async () => {
            if (auth.currentUser) {
                // First priority: Use displayName from Firebase Auth (instant)
                if (auth.currentUser.displayName) {
                    setUserName(auth.currentUser.displayName.split(' ')[0]);
                    return;
                }
                
                // Second priority: Use email username (instant)
                if (auth.currentUser.email) {
                    setUserName(auth.currentUser.email.split('@')[0]);
                }
                
                // Third priority: Try Firestore (with timeout, non-blocking)
                const firestoreData = await safeFirestoreOperation(async () => {
                    const userDoc = await getDoc(doc(db, 'users', auth.currentUser!.uid));
                    if (userDoc.exists()) {
                        return userDoc.data().name?.split(' ')[0] || null;
                    }
                    return null;
                });
                
                if (firestoreData) {
                    setUserName(firestoreData);
                }
            }
        };
        fetchUserName();

        const hour = new Date().getHours();
        setTimeOfDay(hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening");
    }, []);

    const getRandomEmoji = () => {
        const emojis = ["💻", "🚀", "⚡", "🔥", "✨", "🎯", "🧠", "🔍"];
        return emojis[Math.floor(Math.random() * emojis.length)];
    };

    const sections = [
        {
            title: "Mock Interview",
            icon: <Sparkles className="h-6 w-6" />,
            description: "Master your interview skills with AI-powered mock interviews",
            features: ["Real-time AI feedback", "Video practice sessions", "Performance analytics"],
            to: "/practice",
            accentColor: "#a855f7",
            image: MockInterviewSVG2,
            gradient: "from-purple-500 to-pink-500"
        },
        {
            title: "Aptitude Analysis",
            icon: <Terminal className="h-6 w-6" />,
            description: "Sharpen your problem-solving with targeted aptitude tests",
            features: ["Company-specific tests", "Difficulty levels", "Progress tracking"],
            to: "/aptitudehome",
            accentColor: "#8b5cf6",
            image: CodingSVG,
            gradient: "from-violet-500 to-purple-500"
        },
        {
            title: "Preparation Toolkit",
            icon: <BookMarked className="h-6 w-6" />,
            description: "Everything you need to ace your technical interviews",
            features: ["Formula cards", "Flashcards", "Quick quizzes"],
            to: "/prep-kit",
            accentColor: "#c084fc",
            image: StudyToolkitSVG,
            gradient: "from-purple-400 to-pink-400"
        },
        {
            title: "Learning ToolKit",
            icon: <BookOpen className="h-6 w-6" />,
            description: "Structured learning paths tailored to your goals",
            features: ["Role-based roadmaps", "Study resources", "Resume builder"],
            to: "/learningtoolkit",
            accentColor: "#9333ea",
            image: LearningHubSVG,
            gradient: "from-purple-600 to-blue-600"
        },
        {
            title: "Community Collab",
            icon: <Users className="h-6 w-6" />,
            description: "Connect, learn, and grow with fellow developers",
            features: ["Discussion forums", "Peer learning", "Tech insights"],
            to: "/community",
            accentColor: "#7c3aed",
            image: DevCommunitySVG,
            gradient: "from-indigo-500 to-purple-500"
        },
        {
            title: "Project Zone",
            icon: <GitBranch className="h-6 w-6" />,
            description: "Build real-world projects and showcase your skills",
            features: ["Project templates", "Code challenges", "Portfolio builder"],
            to: "/projects",
            accentColor: "#6366f1",
            image: CodeLabSVG,
            gradient: "from-blue-500 to-indigo-500"
        },
        {
            title: "Behavioral Hub",
            icon: <User className="h-6 w-6" />,
            description: "Master the soft skills that get you hired",
            features: ["Behavioral questions", "Communication tips", "Mock scenarios"],
            to: "/behaviour",
            accentColor: "#a78bfa",
            image: DevProfileSVG,
            gradient: "from-purple-400 to-violet-400"
        },
        {
            title: "Tech Trends",
            icon: <Monitor className="h-6 w-6" />,
            description: "Stay ahead with the latest in technology",
            features: ["Daily tech news", "Industry trends", "Expert analysis"],
            to: "/tech-news",
            accentColor: "#818cf8",
            image: TechRadarSVG,
            gradient: "from-indigo-400 to-blue-400"
        },
        {
            title: "Resume Replit",
            icon: <Zap className="h-6 w-6" />,
            description: "Create ATS-friendly resumes that stand out",
            features: ["AI-powered builder", "ATS checker", "Multiple templates"],
            to: "/resume-builder",
            accentColor: "#60a5fa",
            image: Resume,
            gradient: "from-blue-400 to-cyan-400"
        },
        {
            title: "Job & Internships",
            icon: <Target className="h-6 w-6" />,
            description: "Find your dream opportunity and prepare to ace it",
            features: ["Job listings", "Internships", "Application tracker"],
            to: "/jobs",
            accentColor: "#3b82f6",
            image: Jobs,
            gradient: "from-cyan-500 to-blue-500"
        }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-purple-50/30 to-blue-50 dark:from-gray-950 dark:via-purple-950/20 dark:to-gray-950">
            <DashboardNav />
            
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20">
                {/* Hero Header */}
                <motion.div 
                    initial={{ opacity: 0, y: -20 }} 
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-12"
                >
                    <motion.div 
                        initial={{ scale: 0.9 }}
                        animate={{ scale: 1 }}
                        className="inline-block mb-4 px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 border border-purple-200 dark:border-purple-800"
                    >
                        <span className="flex items-center gap-2 text-purple-700 dark:text-purple-300 text-sm font-medium">
                            <Calendar className="w-4 h-4" />
                            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                        </span>
                    </motion.div>
                    
                    <h1 className="text-5xl md:text-7xl font-black mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 dark:from-purple-400 dark:via-pink-400 dark:to-blue-400">
                        Good {timeOfDay}, {userName || "Developer"} {getRandomEmoji()}
                    </h1>
                    
                    <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-lg">
                        Your personalized tech preparation platform. Choose your path! 🚀
                    </p>
                </motion.div>

                {/* Featured Mock Interview Section - Full Width */}
                <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1, duration: 0.5 }}
                    className="mb-12 max-w-7xl mx-auto"
                >
                    <div
                        onClick={() => navigate(sections[0].to)}
                        className="group cursor-pointer"
                    >
                        <motion.div
                            whileHover={{ y: -8 }}
                            className="relative h-full overflow-hidden rounded-3xl bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-800 hover:border-purple-400 dark:hover:border-purple-600 shadow-xl hover:shadow-2xl transition-all duration-500"
                        >
                            <div className="grid md:grid-cols-2 gap-8 items-center">
                                {/* Image Side */}
                                <div className="relative h-96 md:h-full overflow-hidden bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
                                    <img 
                                        src={sections[0].image} 
                                        alt={sections[0].title}
                                        className="w-full h-full object-contain p-12 transform group-hover:scale-110 transition-transform duration-700"
                                    />
                                    
                                    <div 
                                        className={`absolute inset-0 bg-gradient-to-br ${sections[0].gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}
                                    />
                                    
                                    <motion.div 
                                        whileHover={{ rotate: 360, scale: 1.1 }}
                                        transition={{ duration: 0.6 }}
                                        className="absolute top-6 right-6 p-4 rounded-2xl shadow-lg backdrop-blur-sm border-2 border-white/50 dark:border-gray-700"
                                        style={{ backgroundColor: `${sections[0].accentColor}20` }}
                                    >
                                        <div style={{ color: sections[0].accentColor }}>
                                            {sections[0].icon}
                                        </div>
                                    </motion.div>

                                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                                        <div className="absolute top-10 left-10 w-2 h-2 bg-yellow-400 rounded-full animate-ping" />
                                        <div className="absolute bottom-10 right-10 w-2 h-2 bg-pink-400 rounded-full animate-ping" style={{ animationDelay: '0.3s' }} />
                                    </div>
                                </div>

                                {/* Content Side */}
                                <div className="p-8 md:p-12 space-y-6">
                                    <div className="inline-block px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 border border-purple-200 dark:border-purple-800">
                                        <span className="text-purple-700 dark:text-purple-300 text-sm font-bold uppercase tracking-wider">
                                            ⭐ Featured
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-600 group-hover:to-pink-600 dark:group-hover:from-purple-400 dark:group-hover:to-pink-400 transition-all">
                                            {sections[0].title}
                                        </h2>
                                        <ArrowRight className="w-8 h-8 text-gray-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 transform group-hover:translate-x-2 transition-all" />
                                    </div>
                                    
                                    <p className="text-gray-600 dark:text-gray-400 text-lg leading-relaxed">
                                        {sections[0].description}
                                    </p>
                                    
                                    <ul className="space-y-3 pt-4">
                                        {sections[0].features.map((feature, i) => (
                                            <motion.li 
                                                key={i}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: 0.1 * i + 0.2 }}
                                                className="flex items-center gap-3 text-base text-gray-600 dark:text-gray-400"
                                            >
                                                <span 
                                                    className="h-2 w-2 rounded-full" 
                                                    style={{ backgroundColor: sections[0].accentColor }}
                                                />
                                                {feature}
                                            </motion.li>
                                        ))}
                                    </ul>
                                    
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="mt-6 py-4 px-8 rounded-xl font-bold text-white text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 group/btn overflow-hidden relative"
                                        style={{
                                            background: `linear-gradient(135deg, ${sections[0].accentColor} 0%, ${sections[0].accentColor}dd 100%)`
                                        }}
                                    >
                                        <span className="relative z-10 flex items-center gap-2">
                                            <Zap className="w-6 h-6" />
                                            Start Mock Interview
                                        </span>
                                        <motion.div 
                                            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                                            initial={{ x: '-100%' }}
                                            whileHover={{ x: '100%' }}
                                            transition={{ duration: 0.6 }}
                                        />
                                    </motion.button>
                                </div>
                            </div>

                            <div 
                                className="absolute -inset-1 rounded-3xl opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500 pointer-events-none -z-10"
                                style={{
                                    background: `linear-gradient(135deg, ${sections[0].accentColor}40 0%, transparent 100%)`
                                }}
                            />
                        </motion.div>
                    </div>
                </motion.div>

                {/* Other Sections Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
                    {sections.slice(1).map((section, index) => (
                        <motion.div 
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 * (index + 1), duration: 0.5 }}
                            whileHover={{ y: -8, scale: 1.02 }}
                            onClick={() => navigate(section.to)}
                            className="group cursor-pointer"
                        >
                            <div className="relative h-full overflow-hidden rounded-3xl bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-800 hover:border-purple-400 dark:hover:border-purple-600 shadow-xl hover:shadow-2xl transition-all duration-500">
                                {/* Image Container with Gradient Overlay */}
                                <div className="relative h-64 overflow-hidden bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
                                    {/* Illustration Image */}
                                    <img 
                                        src={section.image} 
                                        alt={section.title}
                                        className="w-full h-full object-contain p-8 transform group-hover:scale-110 transition-transform duration-700"
                                    />
                                    
                                    {/* Gradient Overlay on Hover */}
                                    <div 
                                        className={`absolute inset-0 bg-gradient-to-br ${section.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500`}
                                    />
                                    
                                    {/* Floating Icon Badge */}
                                    <motion.div 
                                        whileHover={{ rotate: 360, scale: 1.1 }}
                                        transition={{ duration: 0.6 }}
                                        className="absolute top-4 right-4 p-3 rounded-2xl shadow-lg backdrop-blur-sm border-2 border-white/50 dark:border-gray-700"
                                        style={{ 
                                            backgroundColor: `${section.accentColor}20`
                                        }}
                                    >
                                        <div style={{ color: section.accentColor }}>
                                            {section.icon}
                                        </div>
                                    </motion.div>

                                    {/* Sparkle Effect on Hover */}
                                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                                        <div className="absolute top-10 left-10 w-2 h-2 bg-yellow-400 rounded-full animate-ping" />
                                        <div className="absolute bottom-10 right-10 w-2 h-2 bg-pink-400 rounded-full animate-ping" style={{ animationDelay: '0.3s' }} />
                                    </div>
                                </div>

                                {/* Content Section */}
                                <div className="p-6 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-600 group-hover:to-blue-600 dark:group-hover:from-purple-400 dark:group-hover:to-blue-400 transition-all">
                                            {section.title}
                                        </h3>
                                        <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-purple-600 dark:group-hover:text-purple-400 transform group-hover:translate-x-2 transition-all" />
                                    </div>
                                    
                                    <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                                        {section.description}
                                    </p>
                                    
                                    {/* Features List */}
                                    <ul className="space-y-2 pt-2">
                                        {section.features.map((feature, i) => (
                                            <motion.li 
                                                key={i}
                                                initial={{ opacity: 0, x: -10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: 0.1 * i + 0.2 }}
                                                className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400"
                                            >
                                                <span 
                                                    className="h-1.5 w-1.5 rounded-full" 
                                                    style={{ backgroundColor: section.accentColor }}
                                                />
                                                {feature}
                                            </motion.li>
                                        ))}
                                    </ul>
                                    
                                    {/* CTA Button */}
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        className="w-full mt-4 py-3 px-4 rounded-xl font-bold text-white shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 group/btn overflow-hidden relative"
                                        style={{
                                            background: `linear-gradient(135deg, ${section.accentColor} 0%, ${section.accentColor}dd 100%)`
                                        }}
                                    >
                                        <span className="relative z-10 flex items-center gap-2">
                                            <Zap className="w-5 h-5" />
                                            Get Started
                                        </span>
                                        {/* Shine effect */}
                                        <motion.div 
                                            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                                            initial={{ x: '-100%' }}
                                            whileHover={{ x: '100%' }}
                                            transition={{ duration: 0.6 }}
                                        />
                                    </motion.button>
                                </div>

                                {/* Hover Glow Effect */}
                                <div 
                                    className="absolute -inset-1 rounded-3xl opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500 pointer-events-none -z-10"
                                    style={{
                                        background: `linear-gradient(135deg, ${section.accentColor}40 0%, transparent 100%)`
                                    }}
                                />
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Stats Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 }}
                    className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto"
                >
                    {[
                        { label: 'Active Users', value: '10K+', color: '#a855f7', icon: <Users className="w-5 h-5" /> },
                        { label: 'Practice Sessions', value: '50K+', color: '#3b82f6', icon: <Target className="w-5 h-5" /> },
                        { label: 'Success Rate', value: '98%', color: '#ec4899', icon: <Sparkles className="w-5 h-5" /> }
                    ].map((stat, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 1 + i * 0.1 }}
                            whileHover={{ scale: 1.05, y: -4 }}
                            className="text-center p-6 rounded-2xl bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-800 shadow-lg hover:shadow-xl transition-all"
                        >
                            <div className="flex items-center justify-center gap-2 mb-2">
                                <div style={{ color: stat.color }}>
                                    {stat.icon}
                                </div>
                                <div 
                                    className="text-3xl font-black"
                                    style={{ color: stat.color }}
                                >
                                    {stat.value}
                                </div>
                            </div>
                            <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                                {stat.label}
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            </div>
        </div>
    );
};

export default Dashboard;
