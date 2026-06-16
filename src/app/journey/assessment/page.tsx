'use client';

import * as React from 'react';
import JourneyStageLayout from '../layout';
import { useStageGuard } from '@/hooks/useStageGuard';
import { AssessmentIntro } from '@/components/journey/AssessmentIntro';
import { AssessmentRunner } from '@/components/journey/AssessmentRunner';
import { AssessmentResultSummary } from '@/components/journey/AssessmentResultSummary';
import { journeyVi } from '@/locales/journey.vi';
import { Loader2 } from 'lucide-react';

type AssessmentState = 'intro' | 'running' | 'analyzing' | 'result';

export default function AssessmentPage() {
  const { isLoading, program } = useStageGuard('ai-assessment');
  const [currentState, setCurrentState] = React.useState<AssessmentState>('intro');

  if (isLoading) return null;

  const stage = program?.stages.find(s => s.id === 'ai-assessment');
  // Nếu đã completed thì show kết quả luôn
  if (stage?.status === 'completed' && currentState !== 'result') {
    setCurrentState('result');
  }

  const handleStart = () => setCurrentState('running');
  const handleComplete = () => {
    setCurrentState('analyzing');
    setTimeout(() => {
      setCurrentState('result');
      // Thêm logic call API update stage status thành 'completed' ở đây
    }, 3000);
  };

  return (
    <>
      <div className="mb-8 text-center animate-in fade-in slide-in-from-top-4 duration-700">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-3 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
          {journeyVi.assessment.title}
        </h1>
        <p className="text-lg text-slate-500 max-w-xl mx-auto">
          {journeyVi.assessment.desc}
        </p>
      </div>

      <div className="animate-in fade-in zoom-in-95 duration-500">
        {currentState === 'intro' && <AssessmentIntro onStart={handleStart} />}
        {currentState === 'running' && <AssessmentRunner onComplete={handleComplete} />}
        
        {currentState === 'analyzing' && (
          <div className="flex flex-col items-center justify-center p-12 space-y-4 bg-white/80 backdrop-blur-md rounded-2xl border border-white/40 shadow-xl">
            <Loader2 className="w-12 h-12 text-primary animate-spin" />
            <p className="text-lg font-medium text-slate-700">{journeyVi.assessment.aiAnalyzing}</p>
          </div>
        )}

        {currentState === 'result' && <AssessmentResultSummary />}
      </div>
    </>
  );
}
