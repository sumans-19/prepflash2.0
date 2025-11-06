import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FileText, BookOpen, ArrowLeft, ArrowRight, Lightbulb } from 'lucide-react';
import { jobRoles } from '@/data/jobRoles';
import { ThemeToggle } from '@components/ui/theme-toggle';
import { DashboardNav } from '@layouts/DashboardNav';

// Concept categories for different roles
const roleConcepts: Record<string, string[]> = {
    'devops-engineer': [
        'CI/CD Pipelines',
        'Docker & Containers',
        'Kubernetes Orchestration',
        'Infrastructure as Code',
        'Monitoring & Logging',
        'Cloud Platforms (AWS/Azure/GCP)',
        'Version Control (Git)',
        'Automation & Scripting'
    ],
    'software-dev': [
        'Data Structures & Algorithms',
        'Object-Oriented Programming',
        'Design Patterns',
        'System Design',
        'API Development',
        'Database Management',
        'Testing & Debugging',
        'Version Control'
    ],
    'frontend-dev': [
        'HTML/CSS Fundamentals',
        'JavaScript & ES6+',
        'React/Angular/Vue',
        'Responsive Design',
        'State Management',
        'Web Performance',
        'Browser APIs',
        'CSS Frameworks'
    ],
    'backend-dev': [
        'RESTful APIs',
        'Database Design',
        'Authentication & Security',
        'Server Architecture',
        'Caching Strategies',
        'Message Queues',
        'Microservices',
        'API Documentation'
    ],
    'fullstack-dev': [
        'Full Stack Architecture',
        'Frontend Frameworks',
        'Backend Development',
        'Database Management',
        'API Design',
        'DevOps Basics',
        'Security Best Practices',
        'Cloud Deployment'
    ],
    'ml-engineer': [
        'Machine Learning Algorithms',
        'Neural Networks',
        'Model Training & Evaluation',
        'Feature Engineering',
        'MLOps & Deployment',
        'Deep Learning Frameworks',
        'Data Preprocessing',
        'Model Optimization'
    ],
    'data-scientist': [
        'Statistical Analysis',
        'Data Visualization',
        'Machine Learning',
        'Python/R Programming',
        'SQL & Databases',
        'Big Data Technologies',
        'A/B Testing',
        'Business Intelligence'
    ],
    'cloud-engineer': [
        'Cloud Architecture',
        'AWS/Azure/GCP Services',
        'Serverless Computing',
        'Cloud Security',
        'Cost Optimization',
        'High Availability',
        'Disaster Recovery',
        'Cloud Migration'
    ],
    'uiux-designer': [
        'Design Principles',
        'User Research',
        'Wireframing & Prototyping',
        'Design Tools (Figma)',
        'Information Architecture',
        'Usability Testing',
        'Interaction Design',
        'Design Systems'
    ],
    'default': [
        'Core Concepts',
        'Technical Skills',
        'Problem Solving',
        'System Design',
        'Best Practices',
        'Industry Standards',
        'Tools & Technologies',
        'Project Management'
    ]
};

const PrepOptions: React.FC = () => {
    const { roleId } = useParams<{ roleId: string }>();
    const navigate = useNavigate();
    const [showConcepts, setShowConcepts] = useState(false);
    const [selectedConcept, setSelectedConcept] = useState<string | null>(null);

    // Find the selected job role
    const selectedRole = jobRoles.find(role => role.id === roleId);
    const concepts = roleConcepts[roleId || ''] || roleConcepts['default'];

    if (!selectedRole) {
        return (
            <div className="text-center py-12">
                <h2 className="text-xl font-medium text-muted-foreground">Role not found. Please select a valid role.</h2>
                <button
                    onClick={() => navigate('/')}
                    className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-md"
                >
                    Go Back
                </button>
            </div>
        );
    }

    const handleConceptSelect = (concept: string) => {
        setSelectedConcept(concept);
        // Navigate to flash cards with the selected concept
        navigate(`/flash-cards/${roleId}?concept=${encodeURIComponent(concept)}`);
    };

    const options = [
        {
            id: 'concepts',
            title: 'Learn by Concepts',
            description: 'Select specific topics and concepts to study with targeted flashcards',
            icon: <Lightbulb size={24} />,
            onClick: () => setShowConcepts(true)
        },
        {
            id: 'flash-cards',
            title: 'All Flash Cards',
            description: 'Learn and review all key concepts with our interactive flash cards',
            icon: <BookOpen size={24} />,
            path: `/flash-cards/${roleId}`
        },
        {
            id: 'mini-quiz',
            title: 'Mini Quiz',
            description: 'Test your knowledge with timed quizzes specific to your role',
            icon: <FileText size={24} />,
            path: `/quiz/${roleId}`
        }
    ];

    return (
        <>
            <div className="min-h-screen bg-gradient-to-br from-background via-muted to-background dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
                  <DashboardNav />

            <div className="max-w-6xl mx-auto mt-10 px-4">
                <button
                    onClick={() => showConcepts ? setShowConcepts(false) : navigate('/prep-kit')}
                    className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
                >
                    <ArrowLeft size={16} />
                    {showConcepts ? 'Back to Options' : 'Back to Role Selection'}
                </button>

                {!showConcepts ? (
                    <>
                        <div className="text-center mb-12">
                            <h1 className="text-3xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                                Prepare for {selectedRole.name} Interview
                            </h1>
                            <p className="text-muted-foreground max-w-2xl mx-auto">
                                Choose how you'd like to prepare for your upcoming interview. All options are tailored specifically for {selectedRole.name} positions.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {options.map((option) => (
                                <div
                                    key={option.id}
                                    onClick={() => option.path ? navigate(option.path) : option.onClick?.()}
                                    className="
                                        relative overflow-hidden rounded-xl border border-border bg-card 
                                        hover:shadow-md hover:border-primary/50 transition-all duration-300
                                        cursor-pointer group
                                    "
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                    <div className="relative p-8 flex flex-col items-center text-center gap-4">
                                        <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                                            {option.icon}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-medium">{option.title}</h3>
                                            <p className="text-muted-foreground mt-2">{option.description}</p>
                                        </div>
                                        <span className="mt-4 inline-flex items-center text-primary font-medium">
                                            Get Started
                                            <ArrowRight size={16} className="ml-2 group-hover:translate-x-1 transition-transform" />
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                ) : (
                    <>
                        <div className="text-center mb-12">
                            <h1 className="text-3xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                                Select a Concept to Study
                            </h1>
                            <p className="text-muted-foreground max-w-2xl mx-auto">
                                Choose a specific concept to focus your learning. Each concept includes targeted flashcards and practice questions.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {concepts.map((concept, index) => (
                                <div
                                    key={index}
                                    onClick={() => handleConceptSelect(concept)}
                                    className="
                                        relative overflow-hidden rounded-lg border-2 border-border bg-card 
                                        hover:shadow-lg hover:border-primary/50 transition-all duration-300
                                        cursor-pointer group p-6
                                    "
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                    <div className="relative flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center text-primary flex-shrink-0">
                                            <span className="font-bold">{index + 1}</span>
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                                                {concept}
                                            </h3>
                                        </div>
                                        <ArrowRight size={18} className="text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-12 text-center">
                            <button
                                onClick={() => navigate(`/flash-cards/${roleId}`)}
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-muted hover:bg-muted/80 text-foreground transition-colors"
                            >
                                <BookOpen size={18} />
                                View All Flash Cards Instead
                            </button>
                        </div>
                    </>
                )}
            </div>
            </div>
        </>
    );
};

export default PrepOptions;