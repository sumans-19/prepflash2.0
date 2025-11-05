import React from 'react';
import { Progress } from '@components/ui/progress';
import { Brain } from 'lucide-react';

interface WeeklyGoalsProps {
  courseType?: string;
}

const WeeklyGoals: React.FC<WeeklyGoalsProps> = ({ courseType }) => {
  const goals = [
    { id: 1, title: "Complete Neural Networks basics", progress: 80 },
    { id: 2, title: "Build first classification model", progress: 60 },
    { id: 3, title: "Read 3 research papers", progress: 30 },
    { id: 4, title: "Complete Kaggle exercise", progress: 0 }
  ];

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
          <Brain className="w-6 h-6 text-white" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">Your AI/ML Learning Goals</h2>
      </div>
      <div className="space-y-4">
        {goals.map(goal => (
          <div key={goal.id} className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-medium text-gray-800 dark:text-gray-200">{goal.title}</h3>
              <span className="text-sm text-gray-500 dark:text-gray-400">{goal.progress}%</span>
            </div>
            <Progress value={goal.progress} className="h-2" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default WeeklyGoals;
