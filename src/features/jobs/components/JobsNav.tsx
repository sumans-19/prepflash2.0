import React from 'react';
import { motion } from "framer-motion";
import { Tabs, TabsList, TabsTrigger } from "@components/ui/tabs";
import { Briefcase, GraduationCap } from "lucide-react";

interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b py-4 sticky top-16 z-40 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex justify-center">
          <Tabs value={activeTab} className="w-full max-w-md">
            <TabsList className="grid w-full grid-cols-2 bg-white dark:bg-gray-800 shadow-lg rounded-xl p-1.5 border border-gray-200 dark:border-gray-700 h-auto">
              <TabsTrigger 
                value="jobs" 
                onClick={() => onTabChange("jobs")} 
                className={`relative py-3 rounded-lg transition-all duration-300 ${
                  activeTab === "jobs" 
                    ? "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 shadow-sm" 
                    : "hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <motion.div
                  className="flex items-center gap-2 font-semibold"
                  animate={{ 
                    scale: activeTab === "jobs" ? 1.02 : 1
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                >
                  <Briefcase className="w-4 h-4" />
                  <span>Jobs</span>
                </motion.div>
                {activeTab === "jobs" && (
                  <motion.div
                    className="absolute bottom-0 left-0 right-0 h-1 bg-purple-600 dark:bg-purple-400 rounded-full"
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: "100%", opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                )}
              </TabsTrigger>
              
              <TabsTrigger 
                value="internships" 
                onClick={() => onTabChange("internships")} 
                className={`relative py-3 rounded-lg transition-all duration-300 ${
                  activeTab === "internships" 
                    ? "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 shadow-sm" 
                    : "hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <motion.div
                  className="flex items-center gap-2 font-semibold"
                  animate={{ 
                    scale: activeTab === "internships" ? 1.02 : 1
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>Internships</span>
                </motion.div>
                {activeTab === "internships" && (
                  <motion.div
                    className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 dark:bg-blue-400 rounded-full"
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: "100%", opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                )}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Navigation;