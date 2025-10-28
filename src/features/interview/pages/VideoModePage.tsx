
import React from 'react';
import InterviewPractice from '@interview/components/InterviewPractice';
import { DashboardNav } from '@layouts/DashboardNav';

const Index = () => {
    return (

        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-purple-950/20">
            <DashboardNav />
            <main className="container mx-auto py-8 px-4 mt-12">
                <InterviewPractice />
            </main>


        </div>
    );
};

export default Index;
