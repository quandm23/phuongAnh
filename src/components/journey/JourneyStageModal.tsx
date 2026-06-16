import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { JourneyStage } from '@/types/journey';
import { X, Trophy, Map, Star, BookOpen, Navigation, Flag, Sword, Tent } from 'lucide-react';

interface JourneyStageModalProps {
  stage: JourneyStage | null;
  onClose: () => void;
}

export function JourneyStageModal({ stage, onClose }: JourneyStageModalProps) {
  if (!stage) return null;

  // Render icon based on stage id
  const renderIcon = () => {
    switch (stage.id) {
      case 'gaming': return <Sword className="w-8 h-8 text-primary" />;
      case 'reading': return <BookOpen className="w-8 h-8 text-secondary" />;
      case 'cooking': return <Tent className="w-8 h-8 text-warning" />;
      case 'sea-of-sorrow': return <Navigation className="w-8 h-8 text-accent" />;
      case 'mount-anxiety': return <Flag className="w-8 h-8 text-danger" />;
      default: return <Star className="w-8 h-8 text-yellow-500" />;
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        />

        {/* Modal Content - Parchment Style */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-md bg-[#FDFBF7] rounded-3xl shadow-2xl p-8 border-4 border-[#E6D5B8] overflow-hidden"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noise)' opacity='0.08'/%3E%3C/svg%3E")`
          }}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-[#E6D5B8]/50 hover:bg-[#E6D5B8] transition-colors text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Decorative Top */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-2xl bg-white shadow-inner flex items-center justify-center border-2 border-[#E6D5B8]">
              {renderIcon()}
            </div>
          </div>

          <div className="text-center space-y-4">
            <div className="inline-block px-3 py-1 bg-[#E6D5B8]/30 rounded-full text-xs font-bold text-slate-600 tracking-wider uppercase mb-2">
              Exploration Zone
            </div>
            
            <h3 className="text-3xl font-extrabold text-[#4A3B32] font-serif">
              {stage.title}
            </h3>
            
            <p className="text-[#6B5B4E] leading-relaxed text-lg">
              {stage.description}
            </p>

            {/* Status indicator */}
            <div className="pt-6 pb-2">
              <div className="flex items-center justify-center gap-2">
                <div className={`w-3 h-3 rounded-full ${
                  stage.status === 'completed' ? 'bg-success' : 
                  stage.status === 'active' ? 'bg-warning animate-pulse' : 'bg-slate-300'
                }`} />
                <span className="font-semibold text-slate-700">
                  {stage.status === 'completed' ? 'Completed' : 
                   stage.status === 'active' ? 'Unlocking' : 'Undiscovered'}
                </span>
              </div>
            </div>

            {/* Action button */}
            <div className="pt-4">
              <button 
                className={`w-full py-4 rounded-xl font-bold text-lg shadow-md transition-all ${
                  stage.status === 'locked' 
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                    : 'bg-[#8B5A2B] text-white hover:bg-[#704822] shadow-[#8B5A2B]/30 hover:shadow-lg'
                }`}
              >
                {stage.status === 'completed' ? 'Review Journey' : 
                 stage.status === 'locked' ? 'Area Locked' : 'Start Exploring'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
