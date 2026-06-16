'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Trophy, Star, Target } from 'lucide-react';

const badges = [
  { id: 1, name: 'Hồ sơ hoàn chỉnh', icon: CheckCircle, unlocked: true, color: 'text-success', bg: 'bg-success/10' },
  { id: 2, name: 'AI Master', icon: Trophy, unlocked: false, color: 'text-slate-400', bg: 'bg-slate-100' },
  { id: 3, name: 'Interview Ready', icon: Star, unlocked: false, color: 'text-slate-400', bg: 'bg-slate-100' },
  { id: 4, name: 'Scholarship Candidate', icon: Target, unlocked: false, color: 'text-slate-400', bg: 'bg-slate-100' },
];

export function ProgressAndAchievements() {
  return (
    <section className="w-full space-y-8 relative z-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Progress Card */}
        <motion.div whileHover={{ y: -5 }} className="bg-white/70 backdrop-blur-xl border border-white/40 shadow-xl rounded-3xl p-6 flex flex-col items-center justify-center space-y-4">
          <div className="relative w-24 h-24 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="#f1f5f9" strokeWidth="8" />
              <motion.circle cx="50" cy="50" r="45" fill="none" stroke="#2563EB" strokeWidth="8" strokeDasharray="283" strokeDashoffset="200" animate={{ strokeDashoffset: 141.5 }} transition={{ duration: 1.5, ease: "easeOut" }} strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center flex-col">
              <span className="text-2xl font-bold text-slate-800">50%</span>
            </div>
          </div>
          <div className="text-center">
            <h3 className="font-bold text-slate-800">Tiến độ hành trình</h3>
            <p className="text-sm text-slate-500">Đã hoàn thành 3/6 trạm</p>
          </div>
        </motion.div>

        {/* Achievement Badges (Duolingo Style) */}
        <motion.div whileHover={{ y: -5 }} className="lg:col-span-3 bg-white/70 backdrop-blur-xl border border-white/40 shadow-xl rounded-3xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-slate-800">Bộ sưu tập huy hiệu</h3>
            <span className="text-sm font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">1 / 4 Mở khóa</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {badges.map((badge) => (
              <div key={badge.id} className="flex flex-col items-center justify-center space-y-3">
                <motion.div
                  whileHover={{ scale: badge.unlocked ? 1.1 : 1, rotate: badge.unlocked ? [0, -10, 10, -10, 0] : 0 }}
                  className={`relative w-20 h-20 rounded-full flex items-center justify-center shadow-lg border-4 ${badge.unlocked ? 'border-success/20 bg-white' : 'border-slate-100 bg-slate-50 opacity-60'}`}
                >
                  <badge.icon className={`w-10 h-10 ${badge.color}`} />
                  {badge.unlocked && (
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-success rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                      <CheckCircle className="w-4 h-4 text-white" />
                    </div>
                  )}
                </motion.div>
                <span className={`text-sm font-semibold text-center ${badge.unlocked ? 'text-slate-800' : 'text-slate-400'}`}>
                  {badge.name}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
