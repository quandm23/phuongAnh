'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { journeyVi } from '@/locales/journey.vi';
import { usePathname } from 'next/navigation';

export default function JourneyStageLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  
  // Lấy tên stage từ đường dẫn để làm breadcrumb động nếu cần
  // Ví dụ: /journey/registration -> registration
  const stageId = pathname?.split('/').pop() || '';
  
  const stageNames: Record<string, string> = {
    registration: journeyVi.registration.title,
    assessment: journeyVi.assessment.title,
    interview: journeyVi.interview.title,
    result: journeyVi.result.title,
  };

  const currentStageName = stageNames[stageId] || '';

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-50 via-white to-blue-100 flex flex-col">
      {/* Header / Breadcrumb */}
      <header className="bg-white/70 backdrop-blur-md border-b sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link 
              href="/" 
              className="p-2 -ml-2 rounded-full hover:bg-slate-100 text-slate-500 transition-colors"
              aria-label={journeyVi.common.backToMap}
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <nav className="flex text-sm font-medium text-slate-500">
              <span className="hidden sm:inline">{journeyVi.common.journeyName}</span>
              <span className="hidden sm:inline mx-2">/</span>
              <span className="text-slate-900">{currentStageName}</span>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-3xl mx-auto p-4 sm:p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
