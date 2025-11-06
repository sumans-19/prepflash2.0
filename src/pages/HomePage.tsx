
import { Navigation } from "@layouts/Navigation";
import { Hero } from "@layouts/Hero";
import { Features } from "@components/Features";
// import  {PracticeMode}  from "@components/PracticeMode";
import ParticlesBackground from '@components/legacy/ParticlesBackground';
// import InterviewModesDemo from "@components/InterviewModesDemo";
import {AnalyticsInsights} from "@components/AnalyticsInsights";
import { AnimatedBackground } from '@components/legacy/AnimatedBackground';
import HowItWorksSection from '@components/legacy/HowItWorksSection';
import { InterviewModes }from '@components/legacy/InterviewModes';
import { Footer } from "@components/ui/Footer";
/**
 * Home page layout:
 * - Hero
 * - Features shortlist (if present)
 * - PracticeMode (choose practice, short)
 * - HowItWorksSection (NEW: App explanation/cards/visual)
 * - InterviewModesDemo (toggle between chat/audio/video demo)
 * - AnalyticsInsightsDemo (analytics, charts, stats etc.)
 */
const Index = () => {
  return (
    <div className="min-h-screen bg-background text-foreground relative font-playfair">
      <ParticlesBackground />
      <AnimatedBackground />
      <Navigation />
      <Hero />
      <Features />
      <InterviewModes/>
      <HowItWorksSection />
      <Footer/>
    </div>
  );
};
export default Index;
