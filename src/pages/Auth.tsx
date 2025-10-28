import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@components/ui/card";
import { Button } from "@components/ui/button";
import { Input } from "@components/ui/input";
import { Label } from "@components/ui/label";
import { Eye, EyeOff, Lock, Mail, UserPlus, UserRound } from "lucide-react";
import { AnimatedBackground } from '@components/legacy/AnimatedBackground';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { useNavigate } from "react-router-dom";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { toast } from "sonner";
import { useUser } from "@core/contexts/legacy/UserContext";
import { sendEmailVerification } from "firebase/auth";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { user } = useUser();

  // Redirect if user is already logged in
  if (user) {
    navigate("/");
  }

  const checkUserProfile = async (userId: string) => {
    try {
      const profileDoc = await getDoc(doc(db, 'profiles', userId));
      return profileDoc.exists();
    } catch (error) {
      console.error("Error checking profile:", error);
      return false;
    }
  };


  const handleSubmit = async () => {
    if (!email || !password || (!isLogin && !name)) {
      setError(isLogin ? "Please enter email and password" : "Please enter name, email, and password");
      return;
    }
  
    setError("");
    setIsLoading(true);
  
    try {
      if (isLogin) {
        const { user } = await signInWithEmailAndPassword(auth, email, password);
        
        if (!user.emailVerified) {
          toast.warning("Email not verified", {
            description: "Please check your inbox for a verification email."
          });
          await sendEmailVerification(user);
          return;
        }
  
        toast.success("Welcome back!", {
          description: "Successfully logged in to your account."
        });
  
        navigate("/profile-setup");
      } else {
        const { user } = await createUserWithEmailAndPassword(auth, email, password);
  
        await updateProfile(user, { displayName: name });
  
        await setDoc(doc(db, 'profiles', user.uid), {
          name: name,
          email: user.email,
          createdAt: new Date().toISOString()
        });
  
        // Send verification email
        await sendEmailVerification(user);
  
        toast.success("Account created!", {
          description: "Verification email sent. Please verify your email before continuing."
        });
  
        // Don't navigate until user verifies
        setIsLogin(true); // Switch to login view after sign up
      }
    } catch (err: any) {
      let errorMessage = "An error occurred. Please try again.";
  
      if (err.code === 'auth/email-already-in-use') {
        errorMessage = "This email is already registered. Please sign in instead.";
      } else if (err.code === 'auth/weak-password') {
        errorMessage = "Password should be at least 6 characters long.";
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = "Please enter a valid email address.";
      } else if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        errorMessage = "Invalid email or password.";
      }
  
      setError(errorMessage);
      toast.error("Error", {
        description: errorMessage
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-purple-950/20 p-4 relative">
      <AnimatedBackground />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="border-2 border-gray-200 dark:border-gray-800 backdrop-blur-xl bg-white/90 dark:bg-gray-900/90 shadow-2xl">
          <CardHeader className="space-y-3 pb-8">
            <CardTitle className="text-4xl font-bold bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 dark:from-purple-400 dark:via-blue-400 dark:to-purple-400 bg-clip-text text-transparent text-center">
              {isLogin ? "Welcome Back" : "Create Account"}
            </CardTitle>
            <CardDescription className="text-center text-base text-gray-600 dark:text-gray-400">
              {isLogin
                ? "Enter your credentials to access your account"
                : "Fill in the information to create your account"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={isLogin ? "login" : "signup"}
                initial={{ opacity: 0, x: isLogin ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: isLogin ? 20 : -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-5"
              >
                {!isLogin && (
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-medium text-gray-700 dark:text-gray-300">Full Name</Label>
                    <div className="relative">
                      <UserRound className="absolute left-3 top-3 h-5 w-5 text-gray-400 dark:text-gray-500" />
                      <Input
                        id="name"
                        placeholder="John Doe"
                        className="pl-10 h-11 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:border-purple-500 dark:focus:border-purple-500"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium text-gray-700 dark:text-gray-300">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="name@example.com"
                      className="pl-10 h-11 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:border-purple-500 dark:focus:border-purple-500"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium text-gray-700 dark:text-gray-300">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400 dark:text-gray-500" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      className="pl-10 pr-10 h-11 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-700 focus:border-purple-500 dark:focus:border-purple-500"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-11 w-11 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                      ) : (
                        <Eye className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                      )}
                    </Button>
                  </div>
                </div>
                {error && (
                  <motion.p 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-sm text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-200 dark:border-red-800"
                  >
                    {error}
                  </motion.p>
                )}
                <Button
                  className="w-full h-11 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                  onClick={handleSubmit}
                  disabled={isLoading}
                >
                  {isLoading ? "Processing..." : isLogin ? "Sign In" : "Sign Up"}
                </Button>
              </motion.div>
            </AnimatePresence>
          </CardContent>
          <CardFooter className="pt-6">
            <div className="w-full text-center">
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors group inline-flex items-center gap-1"
              >
                {isLogin ? "Don't have an account?" : "Already have an account?"}
                <span className="text-purple-600 dark:text-purple-400 font-semibold group-hover:underline inline-flex items-center gap-1">
                  {isLogin ? "Sign up" : "Sign in"} 
                  {isLogin && <UserPlus className="h-4 w-4" />}
                </span>
              </button>
            </div>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
};

export default Auth;
