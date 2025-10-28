import React from 'react';
import { DashboardNav } from "@layouts/DashboardNav";
import { FeatureHero } from '@components/legacy/features/FeatureHero';
import { AIChat } from '@components/legacy/features/AIChat';
import { MultilingualSupport } from '@components/legacy/features/MultilingualSupport';
import { LearningTools } from '@components/legacy/features/LearningTools';
import { Community } from '@components/legacy/features/Community';
import { Footer } from '@components/legacy/Footer';

export function Features() {
  return (
    <div className="min-h-screen bg-gray-900 text-white relative overflow-x-hidden">
      <DashboardNav />

      <section id="feature-hero" className="relative z-10">
        <FeatureHero />
      </section>
      <section className="relative z-10">
        <AIChat />
      </section>
      <section className="relative z-10">
        <MultilingualSupport />
      </section>
      <section className="relative z-10">
        <LearningTools />
      </section>
      <section className="relative z-10">
        <Community />
      </section>

      <Footer />
    </div>
  );
}
