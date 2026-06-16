'use client';
import React from 'react';
import { useJourneyProgress } from '@/hooks/useJourneyProgress';
import { Navbar } from '@/components/ui/Navbar';
import { AdventureMap } from '@/components/journey/AdventureMap';
import { ProgressAndAchievements } from '@/components/journey/ProgressAndAchievements';
import { QuickActions } from '@/components/journey/QuickActions';

export default function MapPage() {
  const { program, isLoading, error } = useJourneyProgress();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !program) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 space-y-4">
        <div className="text-danger text-lg font-semibold">Đã xảy ra lỗi khi tải dữ liệu!</div>
        <button className="px-4 py-2 bg-slate-200 rounded-lg hover:bg-slate-300 transition" onClick={() => window.location.reload()}>Thử lại</button>
      </div>
    );
  }

  return (
    <div className="relative h-screen bg-gradient-to-b from-blue-50 via-[#A4D7CC] to-teal-700 overflow-hidden flex flex-col">
      <Navbar />
      
      <main className="flex-1 w-full pt-[72px]">
        <AdventureMap />
      </main>
    </div>
  );
}
