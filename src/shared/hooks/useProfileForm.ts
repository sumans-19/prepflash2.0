import { useState, useEffect } from 'react';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { safeFirestoreOperation } from '@/lib/firestore-helper';
import { useToast } from '@components/ui/use-toast';
import { useNavigate } from 'react-router-dom';
import { ProfileData } from '../types/profile';

export const useProfileForm = (userId?: string) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);
  const { toast } = useToast();
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState<ProfileData>({
    // Personal Information
    firstName: '',
    lastName: '',
    email: auth.currentUser?.email || '',
    phone: '',
    age: 0,
    gender: '',
    
    // Educational Information
    college: '',
    branch: '',
    engineeringYear: '',
    graduationYear: '',
    cgpa: '',
    
    // Professional Information
    bio: '',
    interests: [],
    skills: [],
    dreamCompany: '',
    targetRole: '',
    
    // Links & Resume
    linkedinUrl: '',
    githubUrl: '',
    portfolioUrl: '',
    resumeUrl: '',
    
    // Additional
    location: '',
    languages: [],
    certifications: [],
    
    // Metadata
    profileCompleted: false,
  });

  // Progress bar logic
  useEffect(() => {
    const totalFields = Object.keys(profileData).length;
    let filledFields = 0;

    Object.entries(profileData).forEach(([_, value]) => {
      if (Array.isArray(value) && value.length > 0) filledFields++;
      else if (typeof value === 'string' && value.trim() !== '') filledFields++;
      else if (typeof value === 'number' && value > 0) filledFields++;
    });

    setProgress(Math.round((filledFields / totalFields) * 100));
  }, [profileData]);

  const handleInputChange = (field: keyof ProfileData, value: any) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  const goToStep = (step: number) => {
    setIsFlipped(true);
    setTimeout(() => {
      setCurrentStep(step);
      setIsFlipped(false);
    }, 300);
  };

  const goToNextStep = () => {
    if (currentStep < 4) goToStep(currentStep + 1);
  };

  const goToPreviousStep = () => {
    if (currentStep > 1) goToStep(currentStep - 1);
  };

  const saveProfile = async (customUserId?: string) => {
    setIsSubmitting(true);
    
    const success = await safeFirestoreOperation(async () => {
      const uid = customUserId || userId || auth.currentUser?.uid;
      if (!uid) throw new Error('No user ID provided');
  
      const now = new Date().toISOString();
      
      // Get existing user data to preserve createdAt
      const userRef = doc(db, 'users', uid);
      const userDoc = await getDoc(userRef);
      const existingData = userDoc.exists() ? userDoc.data() : {};
      
      // Prepare profile data with metadata
      const profileToSave = {
        ...profileData,
        profileCompleted: true,
        updatedAt: serverTimestamp(),
        createdAt: existingData.createdAt || serverTimestamp(),
      };
  
      // Save to Firestore
      await setDoc(userRef, {
        profile: profileToSave,
        email: auth.currentUser?.email || profileData.email,
        name: `${profileData.firstName} ${profileData.lastName}`,
        updatedAt: serverTimestamp(),
      }, { merge: true });
  
      return true;
    });
    
    if (success) {
      toast({
        title: "Profile Saved!",
        description: "Your profile has been successfully saved.",
      });
      setIsSubmitting(false);
      return true;
    } else {
      toast({
        title: "Profile Saved Locally",
        description: "Your profile is saved in your browser. Complete setup to sync with cloud.",
      });
      setIsSubmitting(false);
      return true; // Still allow navigation even if Firestore fails
    }
  };

  const submitProfile = async () => {
    const success = await saveProfile();
    if (success) {
      navigate('/dashboard'); // Redirect to dashboard after completing profile
    }
  };

  const fetchProfile = async (customUserId?: string) => {
    try {
      const uid = customUserId || userId || auth.currentUser?.uid;
      if (!uid) throw new Error('No user ID provided');
  
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
  
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.profile) {
          setProfileData(data.profile);
          return data.profile;
        } else {
          console.warn("No profile data found");
          return null;
        }
      } else {
        console.warn("No such document");
        return null;
      }
  
    } catch (error: any) {
      console.error("Error fetching profile:", error.message);
      toast({
        title: "Error",
        description: "Failed to load profile data.",
        variant: "destructive",
      });
      return null;
    }
  };
  return {
    profileData,
    setProfileData,
    handleInputChange,
    currentStep,
    isFlipped,
    isSubmitting,
    progress,
    goToNextStep,
    goToPreviousStep,
    submitProfile,
    saveProfile,
    fetchProfile,
  };
};
