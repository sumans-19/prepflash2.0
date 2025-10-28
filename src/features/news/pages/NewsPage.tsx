import { useState, useEffect } from "react";
import { useToast } from "@hooks/use-toast";
import { fetchArticles } from "@services/api";
import NewsGrid from "../components/NewsGrid";
import { Link } from "react-router-dom";
import { Sparkles, Newspaper } from "lucide-react";
import { ThemeToggle } from "@components/ui/theme-toggle";
import { Article } from "../types/index";
import { motion } from "framer-motion";

const News = () => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const getArticles = async () => {
      try {
        setIsLoading(true);
        const data = await fetchArticles();
        setArticles(data);
        setFilteredArticles(data);
      } catch (error) {
        console.error("Error fetching articles:", error);
        toast({
          title: "Error",
          description: "Could not fetch the latest news. Please try again later.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    getArticles();
  }, [toast]);

  return (
    <>
      {/* Navbar */}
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
              <Newspaper className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">
                Tech News
              </h2>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto py-4 relative z-20 mt-20">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <h1 className="section-header text-3xl font-bold text-foreground mb-2">
          Technology News
        </h1>
        <p className="text-muted-foreground">
          Stay updated with the latest trends and innovations in the tech world
        </p>
      </motion.div>
      
      
      
      <NewsGrid 
        articles={filteredArticles} 
        isLoading={isLoading} 
      />
      
      {!isLoading && filteredArticles.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="rounded-full bg-muted p-4 mb-4">
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              className="h-10 w-10 text-muted-foreground" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={1.5} 
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 14h.01M19 21a7 7 0 11-14 0 7 7 0 0114 0z" 
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-foreground">No articles found</h3>
          <p className="text-muted-foreground max-w-sm mt-2">
            Try changing your search terms or filters to find more articles
          </p>
        </div>
      )}
      </div>
    </>
  );
};

export default News;