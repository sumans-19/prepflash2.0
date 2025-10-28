import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@components/ui/card';
import { Button } from '@components/ui/button';
import { MessageSquare, Video, Mic, ArrowRight, CheckCircle2, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DashboardNav } from '@layouts/DashboardNav';
import { useAuth } from '@/core/contexts/legacy/AuthContext';
import PreviousAttemptsDropdown from '@interview/components/PreviousAttemptsDropdown';
import InterviewViewer from '@interview/components/InterviewViewer';
import { Badge } from '@components/ui/badge';

const practiceTypes = [
  {
    id: "chat",
    icon: <MessageSquare className="h-6 w-6" />,
    title: "Chat Practice",
    description: "Perfect your interview responses through text-based conversations with our AI interviewer.",
    features: ["Real-time feedback", "Unlimited practice sessions", "Personal improvement insights"],
    gradient: ["#8b5cf6", "#6366f1"],
    to: "/chat-practices"
  },
  {
    id: "video",
    icon: <Video className="h-6 w-6" />,
    title: "Video Interview",
    description: "Simulate real interview environments with comprehensive video analysis.",
    features: ["Body language analysis", "Expression feedback", "Professional evaluation"],
    gradient: ["#6366f1", "#8b5cf6"],
    to: "/video-mode"
  },
  {
    id: "voice",
    icon: <Mic className="h-6 w-6" />,
    title: "Voice Practice (Standard)",
    description: "Master your verbal communication with voice analysis.",
    features: ["Speech clarity check", "Tone analysis", "Confidence scoring"],
    gradient: ["#a855f7", "#8b5cf6"],
    to: "/voice-conversation",
    badge: null
  },
  {
    id: "voice-live",
    icon: <Zap className="h-6 w-6" />,
    title: "Voice Practice (Live API)",
    description: "Real-time conversational AI with native audio streaming - Ultra-low latency.",
    features: ["Native audio streaming", "Unlimited quota", "Emotion understanding", "Natural interruptions"],
    gradient: ["#ec4899", "#a855f7"],
    to: "/voice-conversation-live",
    badge: { text: "NEW", color: "bg-gradient-to-r from-pink-500 to-purple-500" }
  }
];

const Practice = () => {
  const { currentUser: user } = useAuth();
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  const handleExternalNavigation = (url: string) => {
    window.location.href = url;
  };

  const handleSelectInterview = (sessionId: string) => {
    setSelectedSessionId(sessionId);
  };

  const handleCloseViewer = () => {
    setSelectedSessionId(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-purple-950/20">
      <DashboardNav />
      <div className="container mx-auto px-4 pt-24 pb-12">
        {/* Header with Previous Attempts */}
        <div className="flex items-start justify-between mb-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1"
          >
            <motion.div 
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="inline-block mb-4 px-4 py-1.5 rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 text-sm font-medium border border-purple-200 dark:border-purple-800"
            >
              ✨ AI-Powered Interview Practice
            </motion.div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 dark:from-purple-400 dark:via-blue-400 dark:to-purple-400">
              Choose Your Practice Mode
            </h1>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl text-lg">
              Select the practice mode that best suits your preparation style and goals
            </p>
          </motion.div>

          {/* Previous Attempts Dropdown - Top Right */}
          {user && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="ml-4"
            >
              <PreviousAttemptsDropdown 
                userId={user.uid} 
                onSelectInterview={handleSelectInterview}
              />
            </motion.div>
          )}
        </div>

        {/* Practice Mode Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {practiceTypes.map((type, index) => (
            <motion.div
              key={type.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.15, duration: 0.5 }}
              whileHover={{ y: -12, transition: { duration: 0.3 } }}
              className="group"
            >
              <Card className="relative overflow-hidden border-2 h-full bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 hover:border-purple-300 dark:hover:border-purple-700 transition-all duration-300 shadow-lg hover:shadow-2xl hover:shadow-purple-500/20 dark:hover:shadow-purple-500/10">
                {/* Gradient Background */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-10 dark:group-hover:opacity-20 transition-opacity duration-300"
                  style={{
                    background: `linear-gradient(135deg, ${type.gradient[0]} 0%, ${type.gradient[1]} 100%)`,
                  }}
                />
                
                {/* Animated Border Glow */}
                <div 
                  className="absolute -inset-0.5 rounded-xl opacity-0 group-hover:opacity-100 blur transition-opacity duration-300"
                  style={{
                    background: `linear-gradient(135deg, ${type.gradient[0]} 0%, ${type.gradient[1]} 100%)`,
                    zIndex: -1
                  }}
                />

                <CardHeader className="relative z-10 pb-4">
                  <div className="flex items-center gap-4 mb-4">
                    <motion.div 
                      whileHover={{ rotate: 360, scale: 1.1 }}
                      transition={{ duration: 0.5 }}
                      className="p-3 rounded-xl shadow-lg group-hover:shadow-xl transition-shadow"
                      style={{ 
                        background: `linear-gradient(135deg, ${type.gradient[0]}20 0%, ${type.gradient[1]}20 100%)`,
                        color: type.gradient[0]
                      }}
                    >
                      {type.icon}
                    </motion.div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">{type.title}</CardTitle>
                        {type.badge && (
                          <Badge className={`${type.badge.color} text-white border-0 px-2 py-0.5 text-xs`}>
                            {type.badge.text}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <CardDescription className="text-base text-gray-600 dark:text-gray-400 leading-relaxed">
                    {type.description}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="relative z-10 space-y-6">
                  <ul className="space-y-3">
                    {type.features.map((feature, i) => (
                      <motion.li 
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * i }}
                        className="flex items-center gap-3 text-sm text-gray-700 dark:text-gray-300"
                      >
                        <CheckCircle2 
                          className="h-5 w-5 flex-shrink-0" 
                          style={{ color: type.gradient[0] }}
                        />
                        <span>{feature}</span>
                      </motion.li>
                    ))}
                  </ul>
                  
                  {type.to.startsWith('http') ? (
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleExternalNavigation(type.to)}
                      className="w-full inline-flex items-center justify-center gap-2 font-semibold px-6 py-3 rounded-xl text-white shadow-lg hover:shadow-xl transition-all duration-300"
                      style={{
                        background: `linear-gradient(135deg, ${type.gradient[0]} 0%, ${type.gradient[1]} 100%)`,
                      }}
                    >
                      Start {type.title}
                      <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </motion.button>
                  ) : (
                    <Button
                      asChild
                      className="w-full font-semibold px-6 py-3 rounded-xl text-white shadow-lg hover:shadow-xl transition-all duration-300 h-12"
                      style={{
                        background: `linear-gradient(135deg, ${type.gradient[0]} 0%, ${type.gradient[1]} 100%)`,
                      }}
                    >
                      <Link to={type.to} className="flex items-center justify-center gap-2">
                        Start {type.title}
                        <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                      </Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
        
        {/* Bottom Info Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-16 text-center"
        >
          <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800">
            <span className="text-2xl">🎯</span>
            <span className="text-gray-700 dark:text-gray-300 font-medium">
              Over 10,000+ practice sessions completed
            </span>
          </div>
        </motion.div>
      </div>

      {/* Interview Viewer Modal */}
      {selectedSessionId && user && (
        <InterviewViewer
          userId={user.uid}
          sessionId={selectedSessionId}
          onClose={handleCloseViewer}
        />
      )}
    </div>
  );
};

export default Practice;
