
import React, { useEffect, useState } from 'react';
import { useProfileForm } from '@hooks/useProfileForm';
import { useStaggeredAnimation } from '@hooks/useStaggeredAnimation';
import { ProfileData } from '@/types/profile';
import { Card } from '@components/ui/card';
import { Badge } from '@components/ui/badge';
import { Button } from '@components/ui/button';
import { Progress } from '@components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@components/ui/tabs";
import { ThemeToggle } from '@components/ui/theme-toggle';
import { careerFeatures, educationFeatures, skillCategories } from '@config/profileFeatures';
import { updateProfileImage } from '@/lib/firestore';
import { auth, db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { useToast } from '@hooks/use-toast';
import {
  User, Briefcase, School, Star, Award, GraduationCap,
  Heart, Code, Upload, Edit, ChevronRight, Sparkles, Camera, UserCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';

const ProfileDisplay = () => {
  const { profileData, fetchProfile } = useProfileForm();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [completionScore, setCompletionScore] = useState(0);
  const [activeTab, setActiveTab] = useState("overview");
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const { toast } = useToast();

  // Setup staggered animations
  const { isVisible } = useStaggeredAnimation({
    itemCount: 10,
    staggerDelay: 100,
    initialDelay: 300,
  });

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please select an image smaller than 5MB",
        variant: "destructive"
      });
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file",
        variant: "destructive"
      });
      return;
    }

    setUploadingImage(true);

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const imageData = reader.result as string;
        setProfileImage(imageData);

        // Save to Firestore
        const currentUser = auth.currentUser;
        if (currentUser) {
          await updateProfileImage(currentUser.uid, imageData);
          toast({
            title: "Profile picture updated",
            description: "Your profile picture has been saved successfully",
          });
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Error uploading image:", error);
      toast({
        title: "Upload failed",
        description: "Failed to update profile picture. Please try again.",
        variant: "destructive"
      });
    } finally {
      setUploadingImage(false);
    }
  };

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      const data = await fetchProfile();
      if (data) {
        setProfile(data);
        calculateCompletionScore(data);
      }
      
      // Fetch profile image separately from user document
      const currentUser = auth.currentUser;
      if (currentUser) {
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            const userData = userDocSnap.data();
            if (userData.profileImage) {
              setProfileImage(userData.profileImage);
            }
          }
        } catch (error) {
          console.error("Error fetching profile image:", error);
        }
      }
      
      setLoading(false);
    };

    loadProfile();
  }, []);

  useEffect(() => {
    if (profileData) {
      setProfile(profileData);
      calculateCompletionScore(profileData);
    }
  }, [profileData]);

  const calculateCompletionScore = (data: ProfileData) => {
    const totalFields = Object.keys(data).length;
    let filledFields = 0;

    Object.entries(data).forEach(([_, value]) => {
      if (Array.isArray(value) && value.length > 0) filledFields++;
      else if (typeof value === 'string' && value.trim() !== '') filledFields++;
      else if (typeof value === 'number' && value > 0) filledFields++;
    });

    setCompletionScore(Math.round((filledFields / totalFields) * 100));
  };

  // Group skills by category
  const getSkillsByCategory = () => {
    if (!profile?.skills?.length) return [];

    return skillCategories.map(category => {
      const matchingSkills = category.skills.filter(skill =>
        profile.skills.includes(skill)
      );

      return {
        ...category,
        matchingSkills,
      };
    }).filter(category => category.matchingSkills.length > 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-indigo-50 p-8">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-indigo-50 p-8">
        <Card className="max-w-md p-8 text-center">
          <h2 className="text-2xl font-bold mb-4">Profile Not Found</h2>
          <p className="mb-6 text-gray-600">We couldn't find your profile information. Let's create one now!</p>
          <Button asChild>
            <Link to="/profile-setup">Create Profile</Link>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <>
      {/* Navigation Bar */}
      <nav className="fixed top-0 w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 z-50 shadow-sm">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="text-3xl font-bold flex items-center gap-2 group">
            <Sparkles className="h-8 w-8 text-purple-600 dark:text-purple-400 drop-shadow-lg group-hover:rotate-12 transition-transform duration-300" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 dark:from-purple-400 dark:via-blue-400 dark:to-purple-400 tracking-tight">
              PrepFlash
            </span>
          </Link>
          
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              className="text-base font-medium hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-200 px-4 py-2 rounded-lg"
            >
              <UserCircle className="h-4 w-4 mr-2" />
              Profile
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-gray-950 dark:via-purple-950/20 dark:to-gray-950 pt-16">
        {/* Background elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-[5%] -left-[10%] w-[400px] h-[400px] bg-purple-100 dark:bg-purple-500/10 rounded-full mix-blend-multiply dark:mix-blend-lighten filter blur-3xl opacity-30 dark:opacity-20 animate-float"></div>
          <div className="absolute top-[30%] -right-[5%] w-[500px] h-[500px] bg-indigo-100 dark:bg-indigo-500/10 rounded-full mix-blend-multiply dark:mix-blend-lighten filter blur-3xl opacity-30 dark:opacity-20 animate-float" style={{ animationDelay: '1.5s' }}></div>
          <div className="absolute -bottom-[10%] left-[30%] w-[600px] h-[600px] bg-blue-100 dark:bg-blue-500/10 rounded-full mix-blend-multiply dark:mix-blend-lighten filter blur-3xl opacity-30 dark:opacity-20 animate-float" style={{ animationDelay: '2.8s' }}></div>
        </div>

        <div className="container max-w-4xl mx-auto px-4 py-10 relative">
          {/* Profile Header */}
          <div
            className={`mb-8 rounded-xl overflow-hidden shadow-lg dark:shadow-purple-500/10 transition-all duration-500 transform ${isVisible(0) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
              }`}
          >
            <div className="h-32 bg-gradient-to-r from-indigo-500 to-purple-600 dark:from-indigo-600 dark:to-purple-700 relative"></div>
            <div className="bg-white dark:bg-gray-900 p-6 pb-8 relative border-b border-gray-100 dark:border-gray-800">
              <div className="absolute -top-12 left-6 w-24 h-24 bg-white dark:bg-gray-900 rounded-full p-1 shadow-lg dark:shadow-purple-500/20 group cursor-pointer ring-4 ring-white dark:ring-gray-950">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="profile-image-upload"
                  disabled={uploadingImage}
                />
                <label htmlFor="profile-image-upload" className="cursor-pointer">
                  {profileImage ? (
                    <div className="relative w-full h-full">
                      <img 
                        src={profileImage} 
                        alt="Profile" 
                        className="w-full h-full rounded-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        {uploadingImage ? (
                          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Camera size={24} className="text-white" />
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full rounded-full bg-gradient-to-r from-purple-400 to-indigo-500 flex items-center justify-center text-white relative">
                      <User size={40} />
                      <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        {uploadingImage ? (
                          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Camera size={24} className="text-white" />
                        )}
                      </div>
                    </div>
                  )}
                </label>
              </div>
              <div className="ml-28">
                <div className="flex items-start justify-between">
                  <div>
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                      {profile.firstName} {profile.lastName}
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400">{profile.targetRole || 'Aspiring Tech Professional'}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-1 hover-lift"
                    asChild
                  >
                    <Link to="/profile-setup">
                      <Edit size={14} />
                      Edit Profile
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Completion */}
          <Card
            className={`mb-8 p-4 hover:shadow-lg dark:hover:shadow-purple-500/10 transition-shadow duration-300 bg-white/90 dark:bg-gray-900 backdrop-blur-md border-2 border-gray-200 dark:border-gray-800 animate-fade-in ${isVisible(1) ? 'opacity-100' : 'opacity-0'
              }`}
          >
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-semibold flex items-center gap-2 text-gray-900 dark:text-white">
                <Award size={18} className="text-indigo-500 dark:text-indigo-400" />
                Profile Completion
              </h2>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{completionScore}%</span>
            </div>
            <Progress value={completionScore} className="h-2 mb-2" />
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {completionScore < 50 ? (
                'Enhance your profile to get better interview recommendations!'
              ) : completionScore < 80 ? (
                'Your profile is coming along well, just a few more details needed.'
              ) : (
                'Your profile is highly detailed - great job!'
              )}
            </p>
          </Card>

          {/* Main Content Tabs */}
          <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="animate-fade-in">
            <TabsList className={`w-full mb-6 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm border-2 border-gray-200 dark:border-gray-800 ${isVisible(2) ? 'opacity-100' : 'opacity-0'
              }`}>
              <TabsTrigger value="overview" className="flex-1 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800">Overview</TabsTrigger>
              <TabsTrigger value="skills" className="flex-1 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800">Skills & Interests</TabsTrigger>
              <TabsTrigger value="career" className="flex-1 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800">Career</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                {/* Personal Info Card */}
                <Card
                  className={`p-6 hover:shadow-lg dark:hover:shadow-purple-500/10 transition-shadow duration-300 bg-white/90 dark:bg-gray-900 backdrop-blur-md border-2 border-gray-200 dark:border-gray-800 ${isVisible(3) ? 'opacity-100 animate-slide-in-left' : 'opacity-0'
                    }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-indigo-100 dark:bg-indigo-500/20 rounded-full">
                      <User className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="flex-1">
                      <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Personal Information</h2>
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">First Name</p>
                            <p className="font-medium text-gray-900 dark:text-white">{profile.firstName}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Last Name</p>
                            <p className="font-medium text-gray-900 dark:text-white">{profile.lastName}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Age</p>
                            <p className="font-medium text-gray-900 dark:text-white">{profile.age}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Gender</p>
                            <p className="font-medium capitalize text-gray-900 dark:text-white">{profile.gender}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Bio Card */}
                <Card
                  className={`p-6 hover:shadow-lg dark:hover:shadow-purple-500/10 transition-shadow duration-300 bg-white/90 dark:bg-gray-900 backdrop-blur-md border-2 border-gray-200 dark:border-gray-800 ${isVisible(4) ? 'opacity-100 animate-slide-in-right' : 'opacity-0'
                    }`}
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-purple-100 dark:bg-purple-500/20 rounded-full">
                      <GraduationCap className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div className="flex-1">
                      <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">About</h2>
                      <p className="text-gray-700 dark:text-gray-300">{profile.bio || 'No bio provided'}</p>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Career Goals */}
              <Card
                className={`p-6 mb-6 hover:shadow-lg dark:hover:shadow-purple-500/10 transition-shadow duration-300 bg-white/90 dark:bg-gray-900 backdrop-blur-md border-2 border-gray-200 dark:border-gray-800 ${isVisible(5) ? 'opacity-100 animate-slide-in-left' : 'opacity-0'
                  }`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-100 dark:bg-blue-500/20 rounded-full">
                    <Briefcase className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Career Goals</h2>
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="bg-blue-50 dark:bg-blue-500/10 border border-blue-100 dark:border-blue-500/20 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <p className="text-sm text-blue-600 dark:text-blue-400 mb-1">Dream Company</p>
                    <p className="font-medium text-gray-800 dark:text-gray-200">{profile.dreamCompany || 'Not specified'}</p>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-500/10 border border-purple-100 dark:border-purple-500/20 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <p className="text-sm text-purple-600 dark:text-purple-400 mb-1">Target Role</p>
                    <p className="font-medium text-gray-800 dark:text-gray-200">{profile.targetRole || 'Not specified'}</p>
                  </div>
                  <div className="bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <p className="text-sm text-indigo-600 dark:text-indigo-400 mb-1">Engineering Year</p>
                    <p className="font-medium text-gray-800 dark:text-gray-200">
                      {profile.engineeringYear ?
                        (profile.engineeringYear === 'graduate' ? 'Graduate' : `${profile.engineeringYear} Year`) :
                        'Not specified'
                      }
                    </p>
                  </div>
                </div>
              </Card>

              {/* Interests Preview */}
              <Card
                className={`p-6 hover:shadow-lg dark:hover:shadow-purple-500/10 transition-shadow duration-300 bg-white/90 dark:bg-gray-900 backdrop-blur-md border-2 border-gray-200 dark:border-gray-800 ${isVisible(6) ? 'opacity-100 animate-slide-in-right' : 'opacity-0'
                  }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-pink-100 dark:bg-pink-500/20 rounded-full">
                      <Heart className="w-5 h-5 text-pink-600 dark:text-pink-400" />
                    </div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Interests</h2>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-500/10"
                    onClick={() => setActiveTab("skills")}
                  >
                    View All <ChevronRight size={16} />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {profile.interests.slice(0, 10).map((interest, index) => (
                    <Badge
                      key={interest}
                      variant="secondary"
                      className="animate-fade-in bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white border-0 transition-all hover-lift"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      {interest}
                    </Badge>
                  ))}
                  {profile.interests.length === 0 && (
                    <p className="text-gray-500 dark:text-gray-400">No interests added yet</p>
                  )}
                  {profile.interests.length > 10 && (
                    <Badge variant="outline" className="dark:border-gray-800 dark:text-gray-300">+{profile.interests.length - 10} more</Badge>
                  )}
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="skills">
              {/* Skills Section */}
              <Card className="p-6 mb-6 hover:shadow-lg dark:hover:shadow-purple-500/10 transition-shadow duration-300 bg-white/90 dark:bg-gray-900 backdrop-blur-md border-2 border-gray-200 dark:border-gray-800 animate-fade-in">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-indigo-100 dark:bg-indigo-500/20 rounded-full">
                    <Code className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Skills</h2>
                </div>

                {getSkillsByCategory().length > 0 ? (
                  <div className="space-y-6">
                    {getSkillsByCategory().map((category, categoryIndex) => (
                      <div key={category.name} className="animate-fade-in" style={{ animationDelay: `${categoryIndex * 100}ms` }}>
                        <div className="flex items-center gap-2 mb-3">
                          <h3 className="font-medium text-gray-700 dark:text-gray-300">{category.name}</h3>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {category.matchingSkills.map((skill, index) => (
                            <Badge
                              key={skill}
                              className="bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-500/30 transition-colors hover-lift border-0"
                              style={{ animationDelay: `${index * 50 + categoryIndex * 100}ms` }}
                            >
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500 dark:text-gray-400 mb-4">You haven't added any skills yet.</p>
                    <Button asChild variant="outline" className="dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800">
                      <Link to="/">Add Skills</Link>
                    </Button>
                  </div>
                )}
              </Card>

              {/* Interests Section */}
              <Card className="p-6 hover:shadow-lg dark:hover:shadow-purple-500/10 transition-shadow duration-300 bg-white/90 dark:bg-gray-900 backdrop-blur-md border-2 border-gray-200 dark:border-gray-800 animate-fade-in">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-pink-100 dark:bg-pink-500/20 rounded-full">
                    <Heart className="w-5 h-5 text-pink-600 dark:text-pink-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Interests</h2>
                </div>

                {profile.interests.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {profile.interests.map((interest, index) => (
                      <Badge
                        key={interest}
                        variant="secondary"
                        className="animate-fade-in bg-gradient-to-r from-pink-400 to-rose-500 hover:from-pink-500 hover:to-rose-600 text-white border-0 transition-all hover-lift"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        {interest}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-500 dark:text-gray-400 mb-4">You haven't added any interests yet.</p>
                    <Button asChild variant="outline" className="dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800">
                      <Link to="/">Add Interests</Link>
                    </Button>
                  </div>
                )}
              </Card>
            </TabsContent>

            <TabsContent value="career">
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                {/* Career Goals */}
                <Card className="p-6 hover:shadow-lg dark:hover:shadow-purple-500/10 transition-shadow duration-300 bg-white/90 dark:bg-gray-900 backdrop-blur-md border-2 border-gray-200 dark:border-gray-800 animate-fade-in">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-indigo-100 dark:bg-indigo-500/20 rounded-full">
                      <Briefcase className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Career Goals</h2>
                  </div>
                  <div className="space-y-4">
                    {careerFeatures.map((feature, index) => (
                      <div key={feature.id} className="p-4 bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 rounded-lg animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                        <div className="flex items-center gap-3 mb-1">
                          <feature.icon size={16} className="text-indigo-600 dark:text-indigo-400" />
                          <h3 className="font-medium text-gray-700 dark:text-gray-300">{feature.title}</h3>
                        </div>
                        <p className="text-gray-500 dark:text-gray-400 text-sm mb-2">{feature.description}</p>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {feature.id === 'dream-company'
                            ? profile.dreamCompany || 'Not specified'
                            : profile.targetRole || 'Not specified'
                          }
                        </p>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Education */}
                <Card className="p-6 hover:shadow-lg dark:hover:shadow-purple-500/10 transition-shadow duration-300 bg-white/90 dark:bg-gray-900 backdrop-blur-md border-2 border-gray-200 dark:border-gray-800 animate-fade-in">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-blue-100 dark:bg-blue-500/20 rounded-full">
                      <School className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Education</h2>
                  </div>
                  <div className="space-y-4">
                    {educationFeatures.map((feature, index) => (
                      <div key={feature.id} className="p-4 bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 rounded-lg animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                        <div className="flex items-center gap-3 mb-1">
                          <feature.icon size={16} className="text-blue-600 dark:text-blue-400" />
                          <h3 className="font-medium text-gray-700 dark:text-gray-300">{feature.title}</h3>
                        </div>
                        <p className="text-gray-500 dark:text-gray-400 text-sm mb-2">{feature.description}</p>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {profile.engineeringYear ?
                            (profile.engineeringYear === 'graduate' ? 'Graduate' : `${profile.engineeringYear} Year`) :
                            'Not specified'
                          }
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Room for future education sections */}
                  <div className="mt-6 p-4 border border-dashed border-gray-300 dark:border-gray-800 rounded-lg text-center">
                    <p className="text-gray-500 dark:text-gray-400 text-sm mb-2">More education details coming soon</p>
                    <Button variant="outline" size="sm" className="flex items-center gap-1 dark:border-gray-800 dark:text-gray-400" disabled>
                      <Sparkles size={14} />
                      Add Education History
                    </Button>
                  </div>
                </Card>
              </div>

              {/* Additional Career Development Card */}
              <Card className="p-6 hover:shadow-lg dark:hover:shadow-purple-500/10 transition-shadow duration-300 bg-white/90 dark:bg-gray-900 backdrop-blur-md border-2 border-gray-200 dark:border-gray-800 animate-fade-in">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-purple-100 dark:bg-purple-500/20 rounded-full">
                    <Star className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Career Development</h2>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-500/10 dark:to-purple-500/10 border border-indigo-100 dark:border-indigo-500/20 p-5 rounded-lg text-center hover-lift transition-all">
                    <h3 className="font-medium mb-2 text-gray-900 dark:text-white">Mock Interviews</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Practice for your dream job</p>
                    <Link to="/practice">
                    <Button variant="outline" size="sm" className="dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800">Click Here</Button>
                    </Link>
                  </div>

                  <div className="bg-gradient-to-r from-blue-50 to-sky-50 dark:from-blue-500/10 dark:to-sky-500/10 border border-blue-100 dark:border-blue-500/20 p-5 rounded-lg text-center hover-lift transition-all">
                    <h3 className="font-medium mb-2 text-gray-900 dark:text-white">Resume Builder</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Create a professional resume</p>
                    <Link to="/resume-builder">
                    <Button variant="outline" size="sm" className="dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800">Click Here</Button>
                    </Link>
                  </div>

                  <div className="bg-gradient-to-r from-pink-50 to-rose-50 dark:from-pink-500/10 dark:to-rose-500/10 border border-pink-100 dark:border-pink-500/20 p-5 rounded-lg text-center hover-lift transition-all">
                    <h3 className="font-medium mb-2 text-gray-900 dark:text-white">Behavioral Tips</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Expert advice for success</p>
                    
                    <Link to="/">
                    <Button variant="outline" size="sm" className="dark:border-gray-800 dark:text-gray-300 dark:hover:bg-gray-800">Click here 
                    </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
};

export default ProfileDisplay;
