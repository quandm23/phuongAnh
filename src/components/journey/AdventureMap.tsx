'use client';
import React, { useMemo, useState } from 'react';
import { JourneyProgram, JourneyStage } from '@/types/journey';
import { calculateDynamicPositions, generateAllPaths } from '@/lib/journey/generatePath';
import { JourneyNode } from './JourneyNode';
import { JourneyPath } from './JourneyPath';
import { JourneyStageModal } from './JourneyStageModal';

interface AdventureMapProps {
  program: JourneyProgram;
}

export function AdventureMap({ program }: AdventureMapProps) {
  const [selectedStage, setSelectedStage] = useState<JourneyStage | null>(null);
  const containerWidth = 1200;
  
  // Calculate positions using the existing utility
  const positions = useMemo(
    () => calculateDynamicPositions(program.stages.length, containerWidth, 200, 600, 150),
    [program.stages.length]
  );

  const paths = useMemo(
    () => generateAllPaths(positions, 100),
    [positions]
  );

  return (
    <section className="w-full overflow-x-auto py-16 relative z-10">
      <div className="min-w-[1000px] w-full flex items-center justify-center relative rounded-3xl overflow-hidden shadow-2xl border-8 border-[#E6D5B8]">
        {/* Map Background */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-90 mix-blend-multiply" 
          style={{ backgroundImage: `url('/images/map_bg.png')` }}
        />
        
        <svg
          viewBox={`0 0 ${containerWidth} 800`}
          className="w-full h-auto relative z-10"
          role="img"
          aria-label={`Bản đồ hành trình chương trình ${program.name}`}
        >
          {/* Paths connecting nodes */}
          {paths.map((d, i) => (
            <JourneyPath
              key={`path-${i}`}
              d={d}
              precedingStatus={program.stages[i].status}
            />
          ))}

          {/* Interactive Nodes */}
          {program.stages.map((stage, i) => (
            <JourneyNode
              key={stage.id}
              stage={stage}
              position={positions[i]}
              onClick={() => setSelectedStage(stage)}
            />
          ))}
        </svg>
      </div>

      <JourneyStageModal 
        stage={selectedStage} 
        onClose={() => setSelectedStage(null)} 
      />
    </section>
  );
}
