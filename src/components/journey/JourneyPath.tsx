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
    <g>
      {/* Highlight/Shadow to make the dashed line pop against complex map backgrounds */}
      <path
        d={d}
        fill="none"
        stroke="rgba(255, 255, 255, 0.7)"
        strokeWidth={12}
        strokeLinecap="round"
        strokeDasharray="16 16"
      />
      {/* Main path */}
      <path
        d={d}
        fill="none"
        stroke={isActive ? '#F59E0B' : '#6B5B4E'} // Bright Amber for active, Dark Brown for inactive
        strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray="16 16"
        className={isActive ? 'journey-path-active animate-pulse' : 'journey-path-inactive'}
        style={{
          opacity: isActive ? 1 : 0.8,
        }}
      />
    </g>
  );
}
