'use client';

import { StageStatus } from '@/types/journey';

interface JourneyPathProps {
  d: string;
  /** status của stage TRƯỚC node đích — quyết định path có "fill" hay chưa */
  precedingStatus: StageStatus;
}

export function JourneyPath({ d, precedingStatus }: JourneyPathProps) {
  const isActive = precedingStatus === 'completed';

  return (
    <path
      d={d}
      fill="none"
      stroke="var(--journey-path-color, hsl(var(--muted-foreground)))"
      strokeWidth={3}
      strokeLinecap="round"
      strokeDasharray="8 8"
      className={isActive ? 'journey-path-active' : 'journey-path-inactive'}
      style={{
        opacity: isActive ? 1 : 0.35,
      }}
    />
  );
}
