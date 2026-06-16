'use client';

import * as React from 'react';
import { journeyVi } from '@/locales/journey.vi';
import { cn } from '@/lib/utils';

interface AssessmentTimerProps {
  initialMinutes?: number;
  onTimeUp: () => void;
}

export function AssessmentTimer({ initialMinutes = 30, onTimeUp }: AssessmentTimerProps) {
  const [secondsLeft, setSecondsLeft] = React.useState(initialMinutes * 60);

  React.useEffect(() => {
    if (secondsLeft <= 0) {
      onTimeUp();
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft, onTimeUp]);

  const m = Math.floor(secondsLeft / 60);
  const s = secondsLeft % 60;
  const isUrgent = secondsLeft < 300; // < 5 phút

  return (
    <div className={cn(
      "px-4 py-2 rounded-lg font-mono text-lg font-bold border shadow-sm transition-colors duration-500",
      isUrgent ? "bg-red-50 text-red-600 border-red-200 animate-pulse" : "bg-white text-slate-700 border-slate-200"
    )}>
      {String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
    </div>
  );
}
