// components/learningpath/CourseSelector.tsx
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, Sparkles } from 'lucide-react';

interface CourseSelectorProps {
  paths: string[];
  onSelect: (path: string) => void;
}

const pathIcons: Record<string, string> = {
  "Web Development": "🌐",
  "AI/ML": "🤖",
  "Mobile Development": "📱",
  "Cloud Computing": "☁️",
  "Game Development": "🎮"
};

const pathColors: Record<string, string> = {
  "Web Development": "from-blue-500 to-cyan-500",
  "AI/ML": "from-purple-500 to-pink-500",
  "Mobile Development": "from-green-500 to-emerald-500",
  "Cloud Computing": "from-orange-500 to-amber-500",
  "Game Development": "from-red-500 to-rose-500"
};

const dropdownVariants = {
  open: { 
    opacity: 1, 
    scale: 1,
    y: 0,
    transition: { 
      duration: 0.3, 
      ease: [0.16, 1, 0.3, 1],
      staggerChildren: 0.05
    } 
  },
  closed: { 
    opacity: 0, 
    scale: 0.95,
    y: -10,
    transition: { 
      duration: 0.2, 
      ease: [0.16, 1, 0.3, 1]
    } 
  },
};

const listItemVariants = {
  initial: { x: -20, opacity: 0 },
  animate: {
    x: 0,
    opacity: 1,
    transition: { 
      duration: 0.3, 
      ease: [0.16, 1, 0.3, 1]
    },
  },
  exit: {
    x: -20,
    opacity: 0,
    transition: { 
      duration: 0.2, 
      ease: [0.16, 1, 0.3, 1]
    },
  },
};

const CustomDropdown: React.FC<CourseSelectorProps> = ({ paths, onSelect }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const toggleOpen = () => setIsOpen(!isOpen);

  const handleOptionClick = (path: string) => {
    setSelectedOption(path);
    onSelect(path);
    setIsOpen(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedColor = selectedOption ? pathColors[selectedOption] || "from-primary to-primary/70" : "from-primary to-primary/70";

  return (
    <div className="relative w-full max-w-md" ref={dropdownRef}>
      <motion.button
        className={`group w-full bg-gradient-to-r ${selectedOption ? selectedColor : 'from-primary/10 to-primary/20'} 
          backdrop-blur-sm border ${selectedOption ? 'border-primary/30' : 'border-primary/20'} rounded-2xl py-4 px-6 
          font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-between
          ${selectedOption ? 'text-white' : 'text-foreground'}`}
        onClick={toggleOpen}
        whileHover={{ scale: 1.02, y: -2 }}
        whileTap={{ scale: 0.98 }}
      >
        <div className="flex items-center gap-3">
          {selectedOption && (
            <span className="text-2xl">{pathIcons[selectedOption]}</span>
          )}
          {!selectedOption && (
            <Sparkles className="w-5 h-5" />
          )}
          <span className={`text-base ${selectedOption ? 'font-bold' : 'font-medium'}`}>
            {selectedOption || 'Choose Your Learning Path'}
          </span>
        </div>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          <ChevronDown className={`w-5 h-5 ${selectedOption ? 'text-white' : ''}`} />
        </motion.div>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="absolute top-full left-0 right-0 mt-2 bg-card/95 backdrop-blur-md border border-border rounded-2xl shadow-2xl overflow-hidden z-50"
            variants={dropdownVariants}
            initial="closed"
            animate="open"
            exit="closed"
          >
            <div className="p-2">
              {paths.map((path, index) => {
                const isSelected = selectedOption === path;
                const gradient = pathColors[path] || "from-primary to-primary/70";
                
                return (
                  <motion.div
                    key={path}
                    variants={listItemVariants}
                    className={`relative group cursor-pointer rounded-xl overflow-hidden mb-1 last:mb-0`}
                    onClick={() => handleOptionClick(path)}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-r ${gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                    <div className={`relative px-4 py-3 flex items-center justify-between transition-all duration-300
                      ${isSelected ? 'bg-primary/10' : 'hover:bg-muted/50'}`}>
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{pathIcons[path]}</span>
                        <span className={`font-medium ${isSelected ? 'text-primary font-semibold' : 'text-foreground'}`}>
                          {path}
                        </span>
                      </div>
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-5 h-5 rounded-full bg-primary flex items-center justify-center"
                        >
                          <Check className="w-3 h-3 text-primary-foreground" />
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const CourseSelector: React.FC<CourseSelectorProps> = ({ paths, onSelect }) => {
  return (
    <CustomDropdown paths={paths} onSelect={onSelect} />
  );
};

export default CourseSelector;