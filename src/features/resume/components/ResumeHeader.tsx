import React from 'react';
import { FileText, Sparkles } from 'lucide-react';
import { ThemeToggle } from '@components/ui';
import { Link } from 'react-router-dom';

const Header: React.FC = () => {
    return (
        <nav className="fixed top-0 w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 z-50 shadow-sm">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link to="/" className="text-3xl font-bold flex items-center gap-2 group">
                        <Sparkles className="h-8 w-8 text-purple-600 dark:text-purple-400 drop-shadow-lg group-hover:rotate-12 transition-transform duration-300" />
                        <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 dark:from-purple-400 dark:via-blue-400 dark:to-purple-400 tracking-tight">
                            PrepFlash
                        </span>
                    </Link>
                    <div className="hidden md:block h-8 w-px bg-gray-300 dark:bg-gray-700"></div>
                    <div className="hidden md:flex items-center gap-2">
                        <FileText className="h-5 w-5 text-green-600 dark:text-green-400" />
                        <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">
                            Resume Builder
                        </h2>
                    </div>
                </div>
                
                <div className="flex items-center gap-3">
                    <ThemeToggle />
                </div>
            </div>
        </nav>
    );
};

export default Header;