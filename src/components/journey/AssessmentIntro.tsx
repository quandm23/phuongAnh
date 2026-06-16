'use client';

import * as React from 'react';
import { journeyVi } from '@/locales/journey.vi';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface AssessmentIntroProps {
  onStart: () => void;
}

export function AssessmentIntro({ onStart }: AssessmentIntroProps) {
  return (
    <Card className="w-full shadow-lg border-slate-200">
      <CardContent className="p-8 text-center space-y-6">
        <div className="mx-auto w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
          <svg className="w-10 h-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        
        <h2 className="text-2xl font-bold text-slate-900">
          {journeyVi.assessment.introTitle}
        </h2>
        
        <p className="text-slate-500 max-w-md mx-auto">
          {journeyVi.assessment.introDesc}
        </p>

        <div className="pt-6">
          <Button size="lg" onClick={onStart} className="px-8 py-6 text-lg rounded-xl">
            {journeyVi.assessment.startBtn}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
