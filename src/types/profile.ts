export interface ProfileData {
    // Personal Information
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    age: number;
    gender: string;
    
    // Educational Information
    college: string;
    branch: string; // Major/Department
    engineeringYear: string;
    graduationYear?: string;
    cgpa?: string;
    
    // Professional Information
    bio: string;
    interests: string[];
    skills: string[];
    dreamCompany: string;
    targetRole: string;
    
    // Links & Resume
    linkedinUrl?: string;
    githubUrl?: string;
    portfolioUrl?: string;
    resumeUrl?: string;
    
    // Additional
    location?: string;
    languages?: string[];
    certifications?: string[];
    
    // Metadata
    profileCompleted?: boolean;
    createdAt?: any;
    updatedAt?: any;
  }