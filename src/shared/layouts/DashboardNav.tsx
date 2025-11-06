import { Link, useNavigate } from "react-router-dom";
import { Button } from "@components/ui/button";
import { ThemeToggle } from '@components/ui/theme-toggle';
import { LogOut, UserCircle2, Sparkles, LayoutDashboard, Star } from "lucide-react";
import { useAuth } from "@core/contexts/legacy/AuthContext";
import { useToast } from "@hooks/use-toast";

export function DashboardNav() {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await signOut();
      toast({
        title: "Logged Out",
        description: "You've been successfully logged out.",
      });
      navigate("/auth");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <nav className="fixed top-0 w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 z-50 shadow-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-3xl font-bold flex items-center gap-2 group">
          <Sparkles className="h-8 w-8 text-purple-600 dark:text-purple-400 drop-shadow-lg group-hover:rotate-12 transition-transform duration-300" />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 dark:from-purple-400 dark:via-blue-400 dark:to-purple-400 tracking-tight">
            PrepFlash
          </span>
        </Link>
        
        <div className="flex items-center gap-3">
          <Link to="/features">
            <Button 
              variant="ghost" 
              className="text-base font-medium hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-200 px-4 py-2 rounded-lg"
            >
              <Star className="h-4 w-4 mr-2" />
              Features
            </Button>
          </Link>
          
          <Link to="/dashboard">
            <Button 
              variant="ghost" 
              className="text-base font-medium hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-200 px-4 py-2 rounded-lg"
            >
              <LayoutDashboard className="h-4 w-4 mr-2" />
              Dashboard
            </Button>
          </Link>
          
          <Link to="/profile">
            <Button 
              variant="ghost" 
              className="text-base font-medium hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-200 px-4 py-2 rounded-lg"
            >
              <UserCircle2 className="h-4 w-4 mr-2" />
              Profile
            </Button>
          </Link>
          
          <ThemeToggle />
          
          <Button 
            onClick={handleLogout} 
            variant="outline" 
            className="text-base font-medium border-2 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 hover:border-red-300 dark:hover:border-red-700 transition-all duration-200 gap-2 px-4 py-2 rounded-lg"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </nav>
  );
}
