// ResumeBuilderPage.tsx
import { ResumeProvider } from '@core/contexts/legacy/ResumeContext';
import ResumeBuilder from '@resume/components/ResumeBuilder';
import Header from '@resume/components/ResumeHeader';
import Navigation from '@resume/components/ResumeNav';


const ResumeBuilderPage = () => {
    return (
        <ResumeProvider>
           
            <div className="min-h-screen bg-background text-foreground">
                <Header/>
                <Navigation/>
                <main className="container mx-auto px-4 py-8 mt-32">
                    <ResumeBuilder />
                </main>
            </div>
        </ResumeProvider>

    );
};

export default ResumeBuilderPage;