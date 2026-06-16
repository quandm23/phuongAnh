'use client';
import React, { useMemo } from 'react';
import { JourneyProgram } from '@/types/journey';
import { calculateDynamicPositions, generateAllPaths } from '@/lib/journey/generatePath';
import { JourneyNode } from './JourneyNode';
import { JourneyPath } from './JourneyPath';

interface AdventureMapProps {
  program: JourneyProgram;
}

export function AdventureMap({ program }: AdventureMapProps) {
  const containerWidth = 1200;
  
  // Calculate positions using the existing utility
  const positions = useMemo(
    () => calculateDynamicPositions(program.stages.length, containerWidth, 120, 250, 150),
    [program.stages.length]
  );

  const paths = useMemo(
    () => generateAllPaths(positions, 60),
    [positions]
  );

  // Enhance stages with new specific names based on Duolingo/Trello concepts
  const enhancedStages = program.stages.map((stage, i) => ({
    ...stage,
    title: [
      'Welcome Village (Đăng ký)', 
      'Knowledge Forest (Kiểm tra)', 
      'AI Laboratory (Thử thách AI)',
      'Interview Hall (Phỏng vấn)',
      'Scholarship Castle (Xét học bổng)',
      'Future Launch Station (Kết quả)'
    ][i] || stage.title
  }));

  return (
    <section className="w-full overflow-x-auto py-16 relative z-10">
      <div className="min-w-[800px] w-full flex items-center justify-center">
        <svg
          viewBox={`0 0 ${containerWidth} 400`}
          className="w-full h-auto"
          role="img"
          aria-label={`Bản đồ hành trình chương trình ${program.name}`}
        >
          {/* Paths connecting nodes */}
          {paths.map((d, i) => (
            <JourneyPath
              key={`path-${i}`}
              d={d}
              precedingStatus={enhancedStages[i].status}
            />
          ))}

          {/* Interactive Nodes */}
          {enhancedStages.map((stage, i) => (
            <JourneyNode
              key={stage.id}
              stage={stage}
              position={positions[i]}
            />
          ))}
        </svg>
      </div>
    </section>
  );
}
