
import { createContext, useContext, useState, useEffect } from "react";
import { 
  onAuthStateChanged, 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  GithubAuthProvider,
  updateProfile,
  sendEmailVerification,
  User as FirebaseUser
} from "firebase/auth";
import { auth, googleProvider, githubProvider } from "@/lib/firebase";
import { createUserIfNotExists } from "@/lib/firestore";
import { safeFirestoreOperation } from "@/lib/firestore-helper";
import { User } from "@types/models";

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  signUp: (email: string, password: string, name: string) => Promise<FirebaseUser>;
  signIn: (email: string, password: string) => Promise<FirebaseUser>;
  signInWithGoogle: () => Promise<FirebaseUser>;
  signInWithGithub: () => Promise<FirebaseUser>;
  signOut: () => Promise<void>;
  updateUserProfile: (displayName?: string, photoURL?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  async function signUp(email: string, password: string, name: string) {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, {
      displayName: name
    });
    
    // Send email verification
    await sendEmailVerification(userCredential.user);
    
    // Try to create user profile (non-blocking, with timeout)
    await safeFirestoreOperation(async () => {
      await createUserIfNotExists({
        id: userCredential.user.uid,
        email: userCredential.user.email || '',
        name: name,
        avatar: userCredential.user.photoURL || ''
      });
    });
    
    return userCredential.user;
  }

  function signIn(email: string, password: string) {
    return signInWithEmailAndPassword(auth, email, password)
      .then(userCredential => userCredential.user);
  }

  async function signInWithGoogle() {
    const result = await signInWithPopup(auth, googleProvider);
    
    // Try to create user profile (non-blocking, with timeout)
    await safeFirestoreOperation(async () => {
      await createUserIfNotExists({
        id: result.user.uid,
        email: result.user.email || '',
        name: result.user.displayName || 'User',
        avatar: result.user.photoURL || ''
      });
    });
    
    return result.user;
  }

  async function signInWithGithub() {
    const result = await signInWithPopup(auth, githubProvider);
    
    // Try to create user profile (non-blocking, with timeout)
    await safeFirestoreOperation(async () => {
      await createUserIfNotExists({
        id: result.user.uid,
        email: result.user.email || '',
        name: result.user.displayName || 'User',
        avatar: result.user.photoURL || ''
      });
    });
    
    return result.user;
  }

  function signOut() {
    return auth.signOut();
  }

  async function updateUserProfile(displayName?: string, photoURL?: string) {
    if (!currentUser) return;
    
    const updateData: {
      displayName?: string;
      photoURL?: string;
    } = {};
    
    if (displayName) updateData.displayName = displayName;
    if (photoURL) updateData.photoURL = photoURL;
    
    await updateProfile(currentUser, updateData);
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setLoading(false);
      
      // TODO: Fetch user profile from Firestore if needed
      // if (user) {
      //   const userProfile = await getUserProfile(user.uid);
      //   setUserProfile(userProfile);
      // }
    });
    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userProfile,
    loading,
    isAuthenticated: !!currentUser && !!currentUser.emailVerified,
    signUp,
    signIn,
    signInWithGoogle,
    signInWithGithub,
    signOut,
    updateUserProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
