'use client';

import * as React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Trophy } from 'lucide-react';
import { JourneyProgram } from '@/types/journey';

export function AchievementPanel({ program }: { program?: JourneyProgram }) {
  if (!program) return null;

  const totalStages = program.stages.length;
  const completedStages = program.stages.filter(s => s.status === 'completed').length;
  const progressPercent = totalStages > 0 ? Math.round((completedStages / totalStages) * 100) : 0;

  return (
    <Card className="shadow-md border-slate-200 bg-gradient-to-br from-indigo-500 to-primary text-white">
      <CardContent className="p-6 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold mb-1 flex items-center">
            <Trophy className="w-5 h-5 mr-2 text-yellow-300" />
            Tiến độ hành trình
          </h3>
          <p className="text-indigo-100 text-sm">
            Hoàn thành {completedStages}/{totalStages} thử thách
          </p>
        </div>
        <div className="relative w-16 h-16 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <path
              className="text-white/20"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              className="text-yellow-300"
              strokeDasharray={`${progressPercent}, 100`}
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            />
          </svg>
          <span className="absolute text-sm font-bold">{progressPercent}%</span>
        </div>
      </CardContent>
    </Card>
  );
}
