import React, { useState, useEffect } from 'react';
import { useProfileForm } from '@hooks/useProfileForm';
import { useToast } from '@components/ui/use-toast';
import { Card } from '@components/ui/card';
import { Input } from '@components/ui/input';
import { Button } from '@components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@components/ui/select';
import { Textarea } from '@components/ui/textarea';
import { Badge } from '@components/ui/badge';
import { Progress } from '@components/ui/progress';
import { ThemeToggle } from '@components/ui/theme-toggle';
import { interestsCategories, skillCategories } from '@config/profileFeatures';
import { Check, ChevronLeft, ChevronRight, User, BookOpen, Briefcase, GraduationCap, Link as LinkIcon, Sparkles } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const ProfileSetup = () => {
  const {
    profileData,
    handleInputChange,
    currentStep,
    isFlipped,
    isSubmitting,
    progress,
    goToNextStep,
    goToPreviousStep,
    submitProfile,
  } = useProfileForm();

  const navigate = useNavigate(); // ✅ Navigator

  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setSelectedInterests(profileData.interests || []);
    setSelectedSkills(profileData.skills || []);
  }, [profileData.interests, profileData.skills]);

  const toggleInterest = (interest: string) => {
    const updated = selectedInterests.includes(interest)
      ? selectedInterests.filter(i => i !== interest)
      : [...selectedInterests, interest];
    setSelectedInterests(updated);
    handleInputChange('interests', updated);
  };

  const toggleSkill = (skill: string) => {
    const updated = selectedSkills.includes(skill)
      ? selectedSkills.filter(s => s !== skill)
      : [...selectedSkills, skill];
    setSelectedSkills(updated);
    handleInputChange('skills', updated);
  };

  const filteredInterests = searchTerm
    ? interestsCategories.filter(i => i.toLowerCase().includes(searchTerm.toLowerCase()))
    : interestsCategories;

  const filteredSkillCategories = searchTerm
    ? skillCategories.map(category => ({
        ...category,
        skills: category.skills.filter(skill =>
          skill.toLowerCase().includes(searchTerm.toLowerCase())
        )
      })).filter(category => category.skills.length > 0)
    : skillCategories;

  const isStepComplete = () => {
    switch (currentStep) {
      case 1:
        return !!profileData.firstName && !!profileData.lastName && !!profileData.age && !!profileData.gender;
      case 2:
        return !!profileData.college && !!profileData.branch && !!profileData.engineeringYear;
      case 3:
        return !!profileData.bio && profileData.interests.length > 0 && profileData.skills.length > 0;
      case 4:
        return !!profileData.dreamCompany && !!profileData.targetRole;
      default:
        return false;
    }
  };

  const handleFinalSubmit = async () => {
    if (isStepComplete()) {
      await submitProfile();
      navigate('/dashboard'); // ✅ Redirect after submit
    }
  };

  const renderStepHeader = () => {
    const headers = ['Personal Info', 'Education', 'About You', 'Career Goals'];
    const icons = [
      <User key="user" />, 
      <GraduationCap key="education" />, 
      <BookOpen key="book" />, 
      <Briefcase key="briefcase" />
    ];

    return (
      <div className="flex justify-between mb-6">
        {headers.map((header, idx) => (
          <div 
            key={idx} 
            className={`flex flex-col items-center space-y-2 ${
              idx + 1 === currentStep 
                ? 'text-primary-600 scale-110 transition-all' 
                : idx + 1 < currentStep 
                  ? 'text-green-500' 
                  : 'text-gray-400'
            }`}
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
              idx + 1 === currentStep 
                ? 'bg-primary text-white animate-pulse-subtle' 
                : idx + 1 < currentStep 
                  ? 'bg-green-100 text-green-500' 
                  : 'bg-gray-100'
            }`}>
              {idx + 1 < currentStep ? <Check size={18} /> : icons[idx]}
            </div>
            <span className="text-xs font-medium">{header}</span>
          </div>
        ))}
      </div>
    );
  };
  const renderStep = () => {
    switch(currentStep) {
      case 1:
        return (
          <div className={`space-y-6 transition-all duration-300 ${isFlipped ? 'opacity-0' : 'animate-fade-in'}`}>
            <h2 className="text-2xl font-bold text-center bg-gradient-to-r from-purple-600 to-indigo-600 text-transparent bg-clip-text">
              Personal Information
            </h2>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-900 dark:text-white">First Name *</label>
                  <Input
                    placeholder="Your first name"
                    value={profileData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    className="border-indigo-200 focus:border-indigo-400 hover-lift dark:bg-gray-800 dark:text-white dark:border-gray-700"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-900 dark:text-white">Last Name *</label>
                  <Input
                    placeholder="Your last name"
                    value={profileData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    className="border-indigo-200 focus:border-indigo-400 hover-lift dark:bg-gray-800 dark:text-white dark:border-gray-700"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-900 dark:text-white">Age *</label>
                  <Input
                    type="number"
                    placeholder="Your age"
                    value={profileData.age || ''}
                    onChange={(e) => handleInputChange('age', parseInt(e.target.value))}
                    className="border-indigo-200 focus:border-indigo-400 hover-lift dark:bg-gray-800 dark:text-white dark:border-gray-700"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-900 dark:text-white">Gender *</label>
                  <Select 
                    value={profileData.gender} 
                    onValueChange={(value) => handleInputChange('gender', value)}
                  >
                    <SelectTrigger className="w-full border-indigo-200 focus:border-indigo-400 hover-lift dark:bg-gray-800 dark:text-white dark:border-gray-700">
                      <SelectValue placeholder="Select your gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                      <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900 dark:text-white">Phone Number</label>
                <Input
                  type="tel"
                  placeholder="+1 (123) 456-7890"
                  value={profileData.phone || ''}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="border-indigo-200 focus:border-indigo-400 hover-lift dark:bg-gray-800 dark:text-white dark:border-gray-700"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900 dark:text-white">Location</label>
                <Input
                  placeholder="City, State"
                  value={profileData.location || ''}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  className="border-indigo-200 focus:border-indigo-400 hover-lift dark:bg-gray-800 dark:text-white dark:border-gray-700"
                />
              </div>
            </div>
          </div>
        );
      
      case 2:
        return (
          <div className={`space-y-6 transition-all duration-300 ${isFlipped ? 'opacity-0' : 'animate-fade-in'}`}>
            <h2 className="text-2xl font-bold text-center bg-gradient-to-r from-purple-600 to-indigo-600 text-transparent bg-clip-text">
              Educational Background
            </h2>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900 dark:text-white">College/University *</label>
                <Input
                  placeholder="Your college or university name"
                  value={profileData.college}
                  onChange={(e) => handleInputChange('college', e.target.value)}
                  className="border-indigo-200 focus:border-indigo-400 hover-lift dark:bg-gray-800 dark:text-white dark:border-gray-700"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900 dark:text-white">Branch/Major *</label>
                <Input
                  placeholder="e.g., Computer Science, Electronics"
                  value={profileData.branch}
                  onChange={(e) => handleInputChange('branch', e.target.value)}
                  className="border-indigo-200 focus:border-indigo-400 hover-lift dark:bg-gray-800 dark:text-white dark:border-gray-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-900 dark:text-white">Current Year *</label>
                  <Select 
                    value={profileData.engineeringYear} 
                    onValueChange={(value) => handleInputChange('engineeringYear', value)}
                  >
                    <SelectTrigger className="w-full border-indigo-200 focus:border-indigo-400 hover-lift dark:bg-gray-800 dark:text-white dark:border-gray-700">
                      <SelectValue placeholder="Select year" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">First Year</SelectItem>
                      <SelectItem value="2">Second Year</SelectItem>
                      <SelectItem value="3">Third Year</SelectItem>
                      <SelectItem value="4">Fourth Year</SelectItem>
                      <SelectItem value="graduate">Graduate</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-900 dark:text-white">Graduation Year</label>
                  <Input
                    type="number"
                    placeholder="2025"
                    value={profileData.graduationYear || ''}
                    onChange={(e) => handleInputChange('graduationYear', e.target.value)}
                    className="border-indigo-200 focus:border-indigo-400 hover-lift dark:bg-gray-800 dark:text-white dark:border-gray-700"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900 dark:text-white">CGPA/Percentage</label>
                <Input
                  placeholder="e.g., 8.5 or 85%"
                  value={profileData.cgpa || ''}
                  onChange={(e) => handleInputChange('cgpa', e.target.value)}
                  className="border-indigo-200 focus:border-indigo-400 hover-lift dark:bg-gray-800 dark:text-white dark:border-gray-700"
                />
              </div>
            </div>
          </div>
        );
      
      case 3:
        return (
          <div className={`space-y-6 transition-all duration-300 ${isFlipped ? 'opacity-0' : 'animate-fade-in'}`}>
            <h2 className="text-2xl font-bold text-center bg-gradient-to-r from-purple-600 to-indigo-600 text-transparent bg-clip-text">
              About You
            </h2>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900 dark:text-white">Bio</label>
                <Textarea
                  placeholder="Tell us about yourself, your background and aspirations..."
                  value={profileData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  className="min-h-[120px] border-indigo-200 focus:border-indigo-400 hover-lift resize-none dark:bg-gray-800 dark:text-white dark:border-gray-700"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900 dark:text-white">Interests</label>
                <div className="relative">
                  <Input
                    placeholder="Search interests..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="mb-2 border-indigo-200 focus:border-indigo-400 dark:bg-gray-800 dark:text-white dark:border-gray-700"
                  />
                </div>
                
                <div className="flex flex-wrap gap-2 max-h-[200px] overflow-y-auto p-2 border rounded-md border-indigo-100 dark:border-gray-700">
                  {filteredInterests.map((interest, index) => (
                    <Badge
                      key={interest}
                      variant={selectedInterests.includes(interest) ? "default" : "outline"}
                      className={`cursor-pointer transition-all hover:shadow-md animate-fade-in ${
                        selectedInterests.includes(interest) 
                          ? 'bg-indigo-500 hover:bg-indigo-600 text-white dark:bg-indigo-600 dark:hover:bg-indigo-700' 
                          : 'bg-white dark:bg-gray-700 hover:bg-indigo-50 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100'
                      }`}
                      style={{
                        animationDelay: `${index * 50}ms`
                      }}
                      onClick={() => toggleInterest(interest)}
                    >
                      {interest}
                    </Badge>
                  ))}
                  {filteredInterests.length === 0 && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 p-2">No matching interests found</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900 dark:text-white">Skills</label>
                
                <div className="flex flex-wrap gap-2 max-h-[200px] overflow-y-auto p-2 border rounded-md border-indigo-100 dark:border-gray-700">
                  {filteredSkillCategories.map(category => (
                    <div key={category.name} className="w-full">
                      <h4 className="text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">{category.name}</h4>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {category.skills.map((skill) => (
                          <Badge
                            key={skill}
                            variant={selectedSkills.includes(skill) ? "default" : "outline"}
                            className={`cursor-pointer transition-all hover:shadow-md ${
                              selectedSkills.includes(skill) 
                                ? 'bg-indigo-500 hover:bg-indigo-600 text-white dark:bg-indigo-600 dark:hover:bg-indigo-700' 
                                : 'bg-white dark:bg-gray-700 hover:bg-indigo-50 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100'
                            }`}
                            onClick={() => toggleSkill(skill)}
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                  {filteredSkillCategories.length === 0 && (
                    <p className="text-sm text-gray-500 dark:text-gray-400 p-2">No matching skills found</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className={`space-y-6 transition-all duration-300 ${isFlipped ? 'opacity-0' : 'animate-fade-in'}`}>
            <h2 className="text-2xl font-bold text-center bg-gradient-to-r from-purple-600 to-indigo-600 text-transparent bg-clip-text">
              Career Goals & Links
            </h2>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900 dark:text-white">Dream Company *</label>
                <Input
                  placeholder="Where do you dream to work?"
                  value={profileData.dreamCompany}
                  onChange={(e) => handleInputChange('dreamCompany', e.target.value)}
                  className="border-indigo-200 focus:border-indigo-400 hover-lift dark:bg-gray-800 dark:text-white dark:border-gray-700"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900 dark:text-white">Target Role *</label>
                <Input
                  placeholder="What position are you aiming for?"
                  value={profileData.targetRole}
                  onChange={(e) => handleInputChange('targetRole', e.target.value)}
                  className="border-indigo-200 focus:border-indigo-400 hover-lift dark:bg-gray-800 dark:text-white dark:border-gray-700"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900 dark:text-white flex items-center gap-2">
                  <LinkIcon className="h-4 w-4" />
                  LinkedIn Profile
                </label>
                <Input
                  placeholder="https://linkedin.com/in/yourprofile"
                  value={profileData.linkedinUrl || ''}
                  onChange={(e) => handleInputChange('linkedinUrl', e.target.value)}
                  className="border-indigo-200 focus:border-indigo-400 hover-lift dark:bg-gray-800 dark:text-white dark:border-gray-700"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900 dark:text-white flex items-center gap-2">
                  <LinkIcon className="h-4 w-4" />
                  GitHub Profile
                </label>
                <Input
                  placeholder="https://github.com/yourusername"
                  value={profileData.githubUrl || ''}
                  onChange={(e) => handleInputChange('githubUrl', e.target.value)}
                  className="border-indigo-200 focus:border-indigo-400 hover-lift dark:bg-gray-800 dark:text-white dark:border-gray-700"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-900 dark:text-white flex items-center gap-2">
                  <LinkIcon className="h-4 w-4" />
                  Portfolio Website
                </label>
                <Input
                  placeholder="https://yourportfolio.com"
                  value={profileData.portfolioUrl || ''}
                  onChange={(e) => handleInputChange('portfolioUrl', e.target.value)}
                  className="border-indigo-200 focus:border-indigo-400 hover-lift dark:bg-gray-800 dark:text-white dark:border-gray-700"
                />
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  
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
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Profile Setup Content */}
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-indigo-50 dark:from-gray-950 dark:via-purple-950/20 dark:to-gray-950 overflow-hidden p-4 pt-20">
        <div className="absolute inset-0 overflow-hidden -z-10">
        <div className="absolute top-[10%] -left-[10%] w-[500px] h-[500px] bg-purple-100 dark:bg-purple-900/30 rounded-full mix-blend-multiply filter blur-3xl opacity-30 dark:opacity-20 animate-float"></div>
        <div className="absolute top-[40%] -right-[10%] w-[600px] h-[600px] bg-indigo-100 dark:bg-indigo-900/30 rounded-full mix-blend-multiply filter blur-3xl opacity-30 dark:opacity-20 animate-float" style={{ animationDelay: '1s' }}></div>
        <div className="absolute -bottom-[10%] left-[20%] w-[500px] h-[500px] bg-blue-100 dark:bg-blue-900/30 rounded-full mix-blend-multiply filter blur-3xl opacity-30 dark:opacity-20 animate-float" style={{ animationDelay: '2s' }}></div>
      </div>
      
      <Card 
        className={`w-full max-w-md p-6 transition-all duration-500 transform shadow-lg bg-white/90 dark:bg-gray-900/90 backdrop-blur-md rounded-xl ${
          isFlipped ? 'scale-95 opacity-90' : 'scale-100'
        }`}
      >
        <div className="space-y-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-1 text-gray-800 dark:text-white">Create Your Profile</h1>
            <p className="text-gray-500 dark:text-gray-400">Let us know more about you to personalize your experience</p>
          </div>
          
          <div className="mb-8">
            <div className="flex justify-between text-xs text-gray-400 dark:text-gray-500 mb-1">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {renderStepHeader()}

          <div className="min-h-[320px]">
            {renderStep()}
          </div>

          <div className="flex justify-between items-center mt-6 pt-4 border-t border-gray-100 dark:border-gray-700">
            {currentStep > 1 ? (
              <Button
                variant="outline"
                onClick={goToPreviousStep}
                disabled={isSubmitting}
                className="flex items-center gap-1 hover-lift"
              >
                <ChevronLeft size={16} /> Back
              </Button>
            ) : (
              <div></div>
            )}

            <Button
              onClick={currentStep < 4 ? goToNextStep : handleFinalSubmit}
              disabled={isSubmitting || !isStepComplete()}
              className={`${isSubmitting ? 'opacity-80' : ''} flex items-center gap-1 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 transition-all hover-lift`}
            >
              {currentStep < 4 ? (
                <>
                  Next <ChevronRight size={16} />
                </>
              ) : isSubmitting ? (
                'Creating Profile...'
              ) : (
                'Complete Profile'
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
    </>
  );
};

export default ProfileSetup;