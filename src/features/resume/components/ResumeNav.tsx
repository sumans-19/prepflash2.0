import React from 'react';
import { NavLink } from 'react-router-dom';
import { FileText, FileCheck } from 'lucide-react';
import { motion } from 'framer-motion';

const Navigation: React.FC = () => {
  return (
    <nav className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b py-4 sticky top-16 z-40 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex justify-center">
          <div className="inline-flex bg-white dark:bg-gray-800 shadow-lg rounded-xl p-1.5 border border-gray-200 dark:border-gray-700">
            <NavLink
              to="/resume-builder"
              className={({ isActive }) =>
                `flex items-center px-6 py-3 rounded-lg transition-all duration-300 font-semibold relative ${
                  isActive
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 shadow-sm'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <motion.div
                    className="flex items-center gap-2"
                    animate={{ scale: isActive ? 1.02 : 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 10 }}
                  >
                    <FileText className="w-4 h-4" />
                    <span>Resume Builder</span>
                  </motion.div>
                  {isActive && (
                    <motion.div
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-green-600 dark:bg-green-400 rounded-full"
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: "100%", opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    />
                  )}
                </>
              )}
            </NavLink>
            <NavLink
              to="/ats-checker"
              className={({ isActive }) =>
                `flex items-center px-6 py-3 rounded-lg transition-all duration-300 font-semibold relative ${
                  isActive
                    ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 shadow-sm'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <motion.div
                    className="flex items-center gap-2"
                    animate={{ scale: isActive ? 1.02 : 1 }}
                    transition={{ type: "spring", stiffness: 400, damping: 10 }}
                  >
                    <FileCheck className="w-4 h-4" />
                    <span>ATS Analyser</span>
                  </motion.div>
                  {isActive && (
                    <motion.div
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-orange-600 dark:bg-orange-400 rounded-full"
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: "100%", opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;