import React from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardNav } from '@layouts/DashboardNav';
import { BrainCircuit, Lightbulb, Sparkles, ArrowRight, BookOpen, Target, Zap, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

const HomePage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Lightbulb className="w-8 h-8" />,
      title: "Interactive Brush-Up",
      description: "Master key concepts with AI-generated flashcards and formula sheets",
      color: "from-teal-500 to-emerald-500",
      bgColor: "bg-teal-50 dark:bg-teal-900/20",
      iconColor: "text-teal-600 dark:text-teal-400",
      route: "/aptitude-brush-up",
      stats: "100+ Topics"
    },
    {
      icon: <BrainCircuit className="w-8 h-8" />,
      title: "Smart Question Bank",
      description: "Practice with AI-powered questions tailored to your skill level",
      color: "from-purple-500 to-pink-500",
      bgColor: "bg-purple-50 dark:bg-purple-900/20",
      iconColor: "text-purple-600 dark:text-purple-400",
      route: "/aptitude-questions",
      stats: "500+ Questions"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50 dark:from-gray-950 dark:via-purple-950/20 dark:to-gray-950">
      <DashboardNav />
      
      <div className="container mx-auto px-4 pt-28 pb-20">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 100 }}
            className="inline-block mb-4"
          >
            <span className="px-4 py-2 rounded-full bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 border border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 text-sm font-semibold">
              <Target className="w-4 h-4 inline mr-2" />
              Aptitude Mastery Hub
            </span>
          </motion.div>
          
          <h1 className="text-5xl md:text-7xl font-black mb-6 bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 dark:from-purple-400 dark:via-pink-400 dark:to-blue-400">
            Ace Every Test
          </h1>
          
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-lg mb-8">
            Master quantitative aptitude with AI-powered learning tools. From formulas to practice questions, we've got you covered! 🚀
          </p>

          {/* Stats Row */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex justify-center gap-8 mb-12"
          >
            {[
              { icon: <BookOpen className="w-5 h-5" />, value: "100+", label: "Topics" },
              { icon: <BrainCircuit className="w-5 h-5" />, value: "500+", label: "Questions" },
              { icon: <TrendingUp className="w-5 h-5" />, value: "98%", label: "Success Rate" }
            ].map((stat, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.05, y: -2 }}
                className="flex items-center gap-2 bg-white dark:bg-gray-900 px-4 py-2 rounded-full shadow-md border border-gray-200 dark:border-gray-800"
              >
                <div className="text-purple-600 dark:text-purple-400">{stat.icon}</div>
                <div>
                  <div className="font-bold text-gray-900 dark:text-white">{stat.value}</div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 * (index + 1), duration: 0.5 }}
              whileHover={{ y: -8, scale: 1.02 }}
              onClick={() => navigate(feature.route)}
              className="group cursor-pointer"
            >
              <div className="relative h-full overflow-hidden rounded-3xl bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-800 hover:border-purple-400 dark:hover:border-purple-600 shadow-xl hover:shadow-2xl transition-all duration-500">
                {/* Gradient Background */}
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-10 transition-opacity duration-500`} />
                
                {/* Icon Circle with Animation */}
                <div className="p-8">
                  <motion.div
                    whileHover={{ rotate: 360, scale: 1.1 }}
                    transition={{ duration: 0.6 }}
                    className={`w-20 h-20 rounded-2xl ${feature.bgColor} flex items-center justify-center mb-6 shadow-lg`}
                  >
                    <div className={feature.iconColor}>
                      {feature.icon}
                    </div>
                  </motion.div>

                  {/* Content */}
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-600 group-hover:to-blue-600 dark:group-hover:from-purple-400 dark:group-hover:to-blue-400 transition-all">
                      {feature.title}
                    </h3>
                    
                    <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed mb-4">
                      {feature.description}
                    </p>

                    {/* Stats Badge */}
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-semibold">
                      <Sparkles className="w-3 h-3" />
                      {feature.stats}
                    </div>
                  </div>

                  {/* CTA Button */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`w-full py-4 px-6 rounded-xl font-bold text-white shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 bg-gradient-to-r ${feature.color} group/btn overflow-hidden relative`}
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      <Zap className="w-5 h-5" />
                      Start Learning
                      <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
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

                {/* Hover Glow */}
                <div 
                  className={`absolute -inset-1 rounded-3xl opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500 pointer-events-none -z-10 bg-gradient-to-r ${feature.color}`}
                />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center mt-16"
        >
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            🎯 Track your progress • 📊 Get detailed analytics • 🏆 Compete with peers
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default HomePage;