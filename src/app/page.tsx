'use client';
import React from 'react';
import { useJourneyProgress } from '@/hooks/useJourneyProgress';
import { Navbar } from '@/components/ui/Navbar';
import { HeroSection } from '@/components/journey/HeroSection';
import { AdventureMap } from '@/components/journey/AdventureMap';
import { ProgressAndAchievements } from '@/components/journey/ProgressAndAchievements';
import { QuickActions } from '@/components/journey/QuickActions';

export default function Home() {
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
        <button className="px-4 py-2 bg-slate-200 rounded-lg hover:bg-slate-300 transition">Thử lại</button>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#F8FAFC]">
      <Navbar />
      
      <HeroSection />
      
      <main className="mx-auto max-w-[1440px] px-4 md:px-6 lg:px-8 space-y-16 pb-24 pt-16">
        <div className="space-y-4">
          <div className="text-center space-y-2">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800">
              Bản đồ Khám phá
            </h2>
            <p className="text-slate-500">
              Hành trình trở thành Nhân Tài Kỷ Nguyên Số của bạn bắt đầu từ đây
            </p>
          </div>
          <AdventureMap program={program} />
        </div>

        <ProgressAndAchievements />
        <QuickActions />
      </main>
      
      {/* Simple Footer Placeholder */}
      <footer className="w-full py-8 text-center text-slate-400 text-sm border-t border-slate-200">
        &copy; 2026 Nhân Tài Kỷ Nguyên Số. Bản quyền thuộc về FPT.
      </footer>
    </div>
  );
}
