'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Lock, Play, ChevronRight, X } from 'lucide-react';
import * as Dialog from '@radix-ui/react-dialog';
import { JourneyStage } from '@/types/journey';

interface JourneyNodeProps {
  stage: JourneyStage;
  position: { x: number; y: number };
}

export function JourneyNode({ stage, position }: JourneyNodeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isLocked = stage.status === 'locked';
  const isActive = stage.status === 'active';
  const isCompleted = stage.status === 'completed';

  // Determine size based on breakpoints (simulated with CSS vars in actual implementation, 
  // but here we use a fixed desktop size for the SVG foreignObject and handle responsive via CSS)
  const size = 120;

  return (
    <>
      <g style={{ transform: `translate(${position.x}px, ${position.y}px)` }}>
        <foreignObject x={-size/2} y={-size/2} width={size} height={size} className="overflow-visible">
          <Dialog.Root open={isOpen} onOpenChange={(open) => !isLocked && setIsOpen(open)}>
            <Dialog.Trigger asChild>
              <motion.button
                whileHover={!isLocked ? { scale: 1.05, y: -5 } : {}}
                whileTap={!isLocked ? { scale: 0.95 } : {}}
                className={`
                  relative w-full h-full rounded-full flex flex-col items-center justify-center transition-colors
                  ${isLocked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer shadow-xl'}
                  ${isActive ? 'bg-primary border-4 border-white' : ''}
                  ${isCompleted ? 'bg-success border-4 border-white' : ''}
                  ${isLocked ? 'bg-slate-200 border-4 border-white' : ''}
                `}
              >
                {/* Active Pulse Glow */}
                {isActive && (
                  <motion.div
                    animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-0 rounded-full bg-primary -z-10"
                  />
                )}
                
                {/* Floating animation for active node */}
                <motion.div
                  animate={isActive ? { y: [-5, 5, -5] } : {}}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="flex flex-col items-center justify-center w-full h-full"
                >
                  {isActive && <Play className="w-8 h-8 text-white ml-1" />}
                  {isCompleted && <CheckCircle className="w-8 h-8 text-white" />}
                  {isLocked && <Lock className="w-8 h-8 text-slate-400" />}
                </motion.div>

                {/* Node Label Tooltip equivalent (visible on hover or always for context) */}
                <div className="absolute top-[110%] w-[160px] text-center">
                   <span className="font-bold text-slate-800 bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm text-sm">
                     {stage.title}
                   </span>
                </div>
              </motion.button>
            </Dialog.Trigger>

            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
              <Dialog.Content className="fixed z-50 gap-4 bg-white p-6 shadow-2xl transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out right-0 top-0 h-full w-full sm:max-w-[420px] data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right flex flex-col">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-slate-900">{stage.title}</h2>
                  <Dialog.Close asChild>
                    <button className="p-2 rounded-full hover:bg-slate-100 transition-colors">
                      <X className="w-6 h-6 text-slate-500" />
                    </button>
                  </Dialog.Close>
                </div>
                
                <div className="flex-1 overflow-y-auto py-6 space-y-6">
                  <div>
                    <h4 className="font-semibold text-slate-800 mb-2">Trạng thái hiện tại</h4>
                    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold
                      ${isActive ? 'bg-primary/10 text-primary' : ''}
                      ${isCompleted ? 'bg-success/10 text-success' : ''}
                      ${isLocked ? 'bg-slate-100 text-slate-500' : ''}
                    `}>
                      {isActive && <Play className="w-4 h-4" />}
                      {isCompleted && <CheckCircle className="w-4 h-4" />}
                      {isLocked && <Lock className="w-4 h-4" />}
                      <span className="uppercase">{stage.status}</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-slate-800 mb-2">Mô tả vòng thi</h4>
                    <p className="text-slate-600 leading-relaxed">
                      {stage.description || 'Thông tin chi tiết về vòng thi này sẽ được cập nhật sớm. Bạn vui lòng theo dõi tiến độ hành trình.'}
                    </p>
                  </div>

                  {stage.deadline && (
                    <div className="bg-warning/10 p-4 rounded-xl">
                      <h4 className="font-semibold text-warning mb-1">Hạn chót</h4>
                      <p className="text-warning-foreground font-medium">{new Date(stage.deadline).toLocaleDateString('vi-VN')}</p>
                    </div>
                  )}
                </div>

                <div className="pt-6 border-t border-slate-100">
                  <button className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-primary text-white font-semibold rounded-xl hover:bg-primary/90 transition-all">
                    <span>Đến trang chi tiết</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </foreignObject>
      </g>
    </>
  );
}
