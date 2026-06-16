'use client';

import { useMemo } from 'react';
import { JourneyProgram } from '@/types/journey';
import { generateAllPaths, calculateDynamicPositions } from '@/lib/journey/generatePath';
import { JourneyNode } from './JourneyNode';
import { JourneyPath } from './JourneyPath';
import '@/styles/journey.css';

interface JourneyMapProps {
  program: JourneyProgram;
}

export function JourneyMap({ program }: JourneyMapProps) {
  const containerWidth = 800;
  
  // Tính toán dynamic positions dựa trên số lượng stage
  const positions = useMemo(
    () => calculateDynamicPositions(program.stages.length, containerWidth, 80, 180, 100),
    [program.stages.length]
  );

  const paths = useMemo(
    () => generateAllPaths(positions, 50),
    [positions]
  );

  return (
    <div className="w-full overflow-x-auto py-8">
      <svg
        viewBox={`0 0 ${containerWidth} 260`}
        className="w-full min-w-[640px] h-auto"
        role="img"
        aria-label={`Bản đồ hành trình chương trình ${program.name}`}
      >
        {paths.map((d, i) => (
          <JourneyPath
            key={`path-${i}`}
            d={d}
            precedingStatus={program.stages[i].status}
          />
        ))}

        {program.stages.map((stage, i) => (
          <JourneyNode
            key={stage.id}
            stage={stage}
            position={positions[i]}
            onClick={() => {}}
          />
        ))}
      </svg>
    </div>
  );
}
