import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Sparkles, Terminal, BookMarked, BookOpen, Users, GitBranch, User, Monitor, Target } from "lucide-react";
import { DashboardNav } from '@layouts/DashboardNav';
import { useTheme } from '@components/ui/theme-provider';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import SectionCard from './SectionCard'; // Adjust the path as needed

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
import { motion } from 'framer-motion';

const Dashboard = () => {
    const [userName, setUserName] = useState("");
    const [timeOfDay, setTimeOfDay] = useState("");
    const { theme } = useTheme();
    const isDark = theme === 'dark';
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUserName = async () => {
            if (auth.currentUser) {
                const userDoc = await getDoc(doc(db, 'profiles', auth.currentUser.uid));
                if (userDoc.exists()) {
                    setUserName(userDoc.data().firstName || '');
                }
            }
        };
        fetchUserName();

        const hour = new Date().getHours();
        setTimeOfDay(hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening");
    }, []);

    const patternUrl = isDark
        ? "data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M0 0L20 20M20 0L0 20' stroke='%234A5568' stroke-opacity='0.12' stroke-width='1.5'/></svg>"
        : "data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M0 0L20 20M20 0L0 20' stroke='%23A0AEC0' stroke-opacity='0.1' stroke-width='1.5'/></svg>";

    const codePatternUrl = isDark
        ? "data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' fill='none' xmlns='http://www.w3.org/2000/svg'><rect x='0' y='0' width='2' height='2' fill='%234A5568' fill-opacity='0.15'/></svg>"
        : "data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' fill='none' xmlns='http://www.w3.org/2000/svg'><rect x='0' y='0' width='2' height='2' fill='%23A0AEC0' fill-opacity='0.1'/></svg>";

    const getRandomEmoji = () => {
        const emojis = ["💻", "🚀", "⚡", "🔥", "✨", "🎯", "🧠", "🔍"];
        return emojis[Math.floor(Math.random() * emojis.length)];
    };

    const sections = [
        {
            title: "Mock Interview",
            icon: <Sparkles className="h-5 w-5" />,
            description: "Master your interview skills with our AI-powered mock interview system.",
            features: ["Interactive AI-driven interview practice", "Real-time performance feedback"],
            to: "/practice",
            accentColor: "#9b87f5",
            bgPattern: patternUrl,
            sectionSvg: MockInterviewSVG2
        },
        {
            title: "Aptitude Analysis",
            icon: <Terminal className="h-5 w-5" />,
            description: "Comprehensive aptitude preparation with topic-specific questions.",
            features: ["Topic, difficulty & company specific", "Daily coding challenges"],
            to: "/aptitudehome",
            accentColor: "#7E69AB",
            bgPattern: codePatternUrl,
            sectionSvg: CodingSVG
        },
        {
            title: "Preparation Toolkit",
            icon: <BookMarked className="h-5 w-5" />,
            description: "Structured preparation tools and resources for comprehensive interview prep.",
            features: ["Formula cards and flashcards", "Mini quizzes and practice sets"],
            to: "/prep-kit",
            accentColor: "#D6BCFA",
            bgPattern: patternUrl,
            sectionSvg: StudyToolkitSVG
        },
        {
            title: "Learning ToolKit",
            icon: <BookOpen className="h-5 w-5" />,
            description: "Customized learning paths and resources for skill development.",
            features: ["Role-based learning roadmaps", "Smart resume builder"],
            to: "/learningtoolkit",
            accentColor: "#b0a1f8",
            bgPattern: patternUrl,
            sectionSvg: LearningHubSVG
        },
        {
            title: "Community Collab",
            icon: <Users className="h-5 w-5" />,
            description: "Connect with peers and engage in collaborative learning.",
            features: ["Discussion forums and Q&A", "Daily tech trends and insights"],
            to: "/community",
            accentColor: "#8870f3",
            bgPattern: patternUrl,
            sectionSvg: DevCommunitySVG
        },
        {
            title: "Project Zone",
            icon: <GitBranch className="h-5 w-5" />,
            description: "Hands-on project experience and portfolio building.",
            features: ["Mini and mega projects", "Challenge-based learning"],
            to: "/projects",
            accentColor: "#a792f2",
            bgPattern: codePatternUrl,
            sectionSvg: CodeLabSVG
        },
        {
            title: "Behavioral Hub",
            icon: <User className="h-5 w-5" />,
            description: "Manage your well versed behaviour and track your progress.",
            features: ["Skills assessment and tracking", "Resume builder and analyzer"],
            to: "/behaviour",
            accentColor: "#9b9bf5",
            bgPattern: patternUrl,
            sectionSvg: DevProfileSVG
        },
        {
            title: "Tech Trends",
            icon: <Monitor className="h-5 w-5" />,
            description: "Stay updated with latest industry trends and insights.",
            features: ["Daily tech news digest", "Industry insights and analysis"],
            to: "/tech-news",
            accentColor: "#9f87f5",
            bgPattern: patternUrl,
            sectionSvg: TechRadarSVG
        },
        {
            title: "Resume Replit",
            icon: <Monitor className="h-5 w-5" />,
            description: "Resume generator and Resume Analyser",
            features: ["Upload resume", "generate & analysis"],
            to: "/resume-builder",
            accentColor: "#A3BDF9",
            bgPattern: patternUrl,
            sectionSvg: Resume
        },
        {
            title: "Job & Interviews",
            icon: <Monitor className="h-5 w-5" />,
            description: "Stay updated with latest job and internship oportunities.",
            features: ["Daily Job Updates", "Internship insights and analysis"],
            to: "/tech-hub",
            accentColor: "#D0A9FF",
            bgPattern: patternUrl,
            sectionSvg: Jobs
        }
    ];

    return (
        <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 dark:from-black dark:via-purple-950/50 dark:to-black">
            {/* Animated Background Effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
                <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
            </div>

            {/* Grid Pattern Overlay */}
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-30" />

            <DashboardNav />
            
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 relative z-10">
                {/* Hero Header with Glassmorphism */}
                <motion.div 
                    initial={{ opacity: 0, y: -20 }} 
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-16 relative"
                >
                    {/* Floating Date Badge */}
                    <motion.div 
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="inline-block mb-6 px-6 py-3 rounded-full backdrop-blur-xl bg-white/10 border border-white/20 shadow-2xl"
                    >
                        <span className="flex items-center gap-3 text-white text-sm font-semibold">
                            <Calendar className="w-5 h-5 text-purple-400" />
                            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                        </span>
                    </motion.div>

                    {/* Animated Greeting */}
                    <motion.h1 
                        initial={{ scale: 0.9 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 100 }}
                        className="text-6xl md:text-8xl font-black mb-6 relative"
                    >
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 animate-gradient">
                            Good {timeOfDay}, {userName || "Developer"} {getRandomEmoji()}
                        </span>
                        {/* Glow Effect */}
                        <div className="absolute inset-0 blur-3xl opacity-30 bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 -z-10" />
                    </motion.h1>
                    
                    <motion.p 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="text-gray-300 dark:text-gray-400 max-w-3xl mx-auto text-xl font-light"
                    >
                        Your personalized tech preparation platform. Let's level up your skills today! 🚀
                    </motion.p>
                </motion.div>

                {/* 3D Card Grid with Bento Layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
                    {sections.map((section, index) => (
                        <motion.div 
                            key={index}
                            initial={{ opacity: 0, y: 50, rotateX: -10 }}
                            animate={{ opacity: 1, y: 0, rotateX: 0 }}
                            transition={{ 
                                delay: 0.1 * index, 
                                duration: 0.6,
                                type: "spring",
                                stiffness: 100
                            }}
                            whileHover={{ 
                                y: -12, 
                                scale: 1.02,
                                rotateY: 2,
                                rotateX: 2,
                                transition: { duration: 0.3 }
                            }}
                            className={`group cursor-pointer ${index === 0 || index === 5 ? 'md:col-span-2 lg:col-span-1' : ''}`}
                        >
                            <div className="relative h-full overflow-hidden rounded-3xl backdrop-blur-xl bg-white/5 border border-white/10 shadow-2xl hover:shadow-purple-500/20 transition-all duration-500 p-8">
                                {/* Animated Gradient Background */}
                                <div 
                                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                                    style={{
                                        background: `radial-gradient(circle at 50% 50%, ${section.accentColor}15 0%, transparent 70%)`
                                    }}
                                />

                                {/* Animated Border Glow */}
                                <div 
                                    className="absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500"
                                    style={{
                                        background: `linear-gradient(135deg, ${section.accentColor}40 0%, transparent 100%)`,
                                        zIndex: -1
                                    }}
                                />

                                {/* Floating SVG Icon */}
                                <motion.div 
                                    whileHover={{ 
                                        rotate: [0, -10, 10, -10, 0],
                                        scale: 1.15,
                                        transition: { duration: 0.5 }
                                    }}
                                    className="mb-6 relative"
                                >
                                    <div 
                                        className="w-20 h-20 rounded-2xl flex items-center justify-center shadow-2xl backdrop-blur-sm border border-white/20 group-hover:scale-110 transition-transform duration-300"
                                        style={{ 
                                            background: `linear-gradient(135deg, ${section.accentColor}30 0%, ${section.accentColor}10 100%)`
                                        }}
                                    >
                                        <div style={{ color: section.accentColor }}>
                                            {React.cloneElement(section.icon as React.ReactElement, { className: 'w-10 h-10' })}
                                        </div>
                                    </div>
                                    {/* Glow effect behind icon */}
                                    <div 
                                        className="absolute inset-0 blur-2xl opacity-50 group-hover:opacity-100 transition-opacity"
                                        style={{ background: section.accentColor }}
                                    />
                                </motion.div>

                                {/* Content */}
                                <div className="relative z-10 space-y-4">
                                    <h3 className="text-3xl font-bold text-white mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-purple-200 transition-all">
                                        {section.title}
                                    </h3>
                                    
                                    <p className="text-gray-300 text-base leading-relaxed mb-6">
                                        {section.description}
                                    </p>
                                    
                                    {/* Features with animated bullets */}
                                    <ul className="space-y-3 mb-6">
                                        {section.features.map((feature, i) => (
                                            <motion.li 
                                                key={i}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: 0.1 * i + 0.3 }}
                                                className="flex items-center gap-3 text-sm text-gray-300 group-hover:text-white transition-colors"
                                            >
                                                <motion.span 
                                                    whileHover={{ scale: 1.5, rotate: 180 }}
                                                    className="h-2 w-2 rounded-full shadow-lg" 
                                                    style={{ backgroundColor: section.accentColor }}
                                                />
                                                {feature}
                                            </motion.li>
                                        ))}
                                    </ul>
                                    
                                    {/* Futuristic Button */}
                                    <motion.button
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => navigate(section.to)}
                                        className="relative w-full py-4 px-6 rounded-2xl font-bold text-white overflow-hidden group/btn shadow-xl"
                                        style={{
                                            background: `linear-gradient(135deg, ${section.accentColor} 0%, ${section.accentColor}cc 100%)`
                                        }}
                                    >
                                        <span className="relative z-10 flex items-center justify-center gap-2">
                                            <Target className="w-5 h-5" />
                                            Launch {section.title}
                                        </span>
                                        {/* Animated shine effect */}
                                        <motion.div 
                                            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                                            initial={{ x: '-100%' }}
                                            whileHover={{ x: '100%' }}
                                            transition={{ duration: 0.6 }}
                                        />
                                    </motion.button>
                                </div>

                                {/* Corner Accent */}
                                <div 
                                    className="absolute top-0 right-0 w-32 h-32 opacity-20 group-hover:opacity-40 transition-opacity"
                                    style={{
                                        background: `radial-gradient(circle at top right, ${section.accentColor} 0%, transparent 70%)`
                                    }}
                                />
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Floating Stats Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1 }}
                    className="mt-16 flex justify-center"
                >
                    <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-full px-8 py-4 flex items-center gap-8 shadow-2xl">
                        <div className="text-center">
                            <div className="text-2xl font-bold text-purple-400">10K+</div>
                            <div className="text-xs text-gray-400">Users</div>
                        </div>
                        <div className="h-8 w-px bg-white/20" />
                        <div className="text-center">
                            <div className="text-2xl font-bold text-blue-400">50K+</div>
                            <div className="text-xs text-gray-400">Sessions</div>
                        </div>
                        <div className="h-8 w-px bg-white/20" />
                        <div className="text-center">
                            <div className="text-2xl font-bold text-pink-400">98%</div>
                            <div className="text-xs text-gray-400">Success Rate</div>
                        </div>
                    </div>
                </motion.div>
            </div>

        </div>
    );
};

export default Dashboard;
