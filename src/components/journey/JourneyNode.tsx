'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Lock, Play, MapPin } from 'lucide-react';
import { JourneyStage } from '@/types/journey';

interface JourneyNodeProps {
  stage: JourneyStage;
  position: { x: number; y: number };
  onClick: () => void;
}

export function JourneyNode({ stage, position, onClick }: JourneyNodeProps) {
  const isLocked = stage.status === 'locked';
  const isActive = stage.status === 'active';
  const isCompleted = stage.status === 'completed';

  const size = 160; // Increased size to give more room for larger pins

  return (
    <g style={{ transform: `translate(${position.x}px, ${position.y}px)` }}>
      <foreignObject x={-size/2} y={-(size/2 + 40)} width={size} height={size + 60} className="overflow-visible">
        <motion.button
          onClick={onClick}
          whileHover={!isLocked ? { scale: 1.15, y: -15 } : {}}
          whileTap={!isLocked ? { scale: 0.95 } : {}}
          className={`
            relative w-full h-full flex flex-col items-center justify-end transition-colors group
            ${isLocked ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'}
          `}
        >
          {/* Node Label Tooltip - ALWAYS VISIBLE */}
          <div className="absolute top-2 w-[200px] text-center transform -translate-y-8 z-20">
             <span className="inline-block font-extrabold text-[#4A3B32] bg-[#FDFBF7] border-4 border-[#E6D5B8] px-4 py-2 rounded-2xl shadow-xl text-base whitespace-nowrap">
               {stage.title}
             </span>
          </div>

          {/* Map Pin Icon - LARGER */}
          <div className={`
            relative flex items-center justify-center rounded-full shadow-2xl border-4 w-20 h-20 z-10
            ${isActive ? 'bg-warning border-white shadow-warning/60 ring-4 ring-warning/30' : ''}
            ${isCompleted ? 'bg-[#4A3B32] border-[#E6D5B8]' : ''}
            ${isLocked ? 'bg-slate-300 border-slate-200' : ''}
          `}>
            {isActive && <Play className="w-10 h-10 text-white ml-1" />}
            {isCompleted && <CheckCircle className="w-10 h-10 text-[#E6D5B8]" />}
            {isLocked && <Lock className="w-8 h-8 text-slate-500" />}

            {/* Pin pointer part - LARGER */}
            <div className={`absolute -bottom-5 w-6 h-6 rotate-45 border-r-4 border-b-4 
              ${isActive ? 'border-white bg-warning' : ''}
              ${isCompleted ? 'border-[#E6D5B8] bg-[#4A3B32]' : ''}
              ${isLocked ? 'border-slate-200 bg-slate-300' : ''}
            `} style={{ zIndex: -1 }} />
          </div>

          {/* Active Pulse Glow - STRONGER */}
          {isActive && (
            <motion.div
              animate={{ scale: [1, 1.8, 1], opacity: [0.8, 0, 0.8] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-8 rounded-full bg-warning -z-20 w-24 h-24 blur-md"
            />
          )}
        </motion.button>
      </foreignObject>
    </g>
  );
}
