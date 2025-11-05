import { BookOpen, Sparkles, ArrowRight, Zap, Target, TrendingUp } from "lucide-react";
import { Button } from "@components/ui/button";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { DashboardNav } from "@layouts/DashboardNav";

const LearningToolKit = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted/30 to-background">
      <DashboardNav />
      
      {/* Add top padding to account for fixed navbar */}
      <div className="container mx-auto px-6 pt-24 pb-20">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center space-y-8"
          >
            <div className="space-y-4">
              <motion.div
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-6"
              >
                <BookOpen className="w-10 h-10 text-primary" />
              </motion.div>
              
              <h1 className="text-5xl md:text-6xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/70">
                Learning Toolkit
              </h1>
              
              <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto">
                Your comprehensive resource hub for mastering technical skills and advancing your career
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-3xl p-8 md:p-12 shadow-lg border border-primary/10"
            >
              <div className="flex items-center justify-center gap-2 mb-6">
                <Sparkles className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold">Why This Matters</h2>
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              
              <div className="space-y-6 text-left max-w-2xl mx-auto">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mt-1">
                    <Target className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Structured Learning Path</h3>
                    <p className="text-muted-foreground">
                      Follow a carefully designed curriculum that takes you from fundamentals to advanced concepts, 
                      ensuring you build a solid foundation before tackling complex topics.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mt-1">
                    <Zap className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Hands-On Practice</h3>
                    <p className="text-muted-foreground">
                      Learn by doing with interactive exercises, real-world projects, and practical examples 
                      that reinforce concepts and build muscle memory for technical interviews.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mt-1">
                    <TrendingUp className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Career Acceleration</h3>
                    <p className="text-muted-foreground">
                      Master in-demand skills that top companies are looking for. Our toolkit is designed 
                      to help you stand out in technical interviews and excel in your engineering career.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="pt-8"
            >
              <Link to="/learningpath">
                <Button 
                  size="lg" 
                  className="group bg-primary hover:bg-primary/90 text-lg px-10 py-7 h-auto font-semibold shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105"
                >
                  Explore Advanced Topics
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              
              <p className="text-sm text-muted-foreground mt-4">
                Start your journey with structured roadmaps and expert resources
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LearningToolKit;
