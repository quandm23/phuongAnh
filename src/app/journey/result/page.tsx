'use client';

import * as React from 'react';
import JourneyStageLayout from '../layout';
import { useStageGuard } from '@/hooks/useStageGuard';
import { journeyVi } from '@/locales/journey.vi';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Award, ArrowRight, Download, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function ResultPage() {
  const { isLoading, program } = useStageGuard('result');
  const [hasTriggeredConfetti, setHasTriggeredConfetti] = React.useState(false);

  // Giả lập trạng thái đã pass
  const isAwarded = true;

  React.useEffect(() => {
    if (isAwarded && !hasTriggeredConfetti) {
      const duration = 3 * 1000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 5,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#2563eb', '#3b82f6', '#60a5fa']
        });
        confetti({
          particleCount: 5,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#2563eb', '#3b82f6', '#60a5fa']
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };
      frame();
      setHasTriggeredConfetti(true);
    }
  }, [isAwarded, hasTriggeredConfetti]);

  if (isLoading) return null;

  return (
    <>
      <div className="animate-in fade-in zoom-in-95 duration-700 max-w-2xl mx-auto space-y-6">
        <Card className="overflow-hidden border-0 shadow-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white relative">
          {/* Decorative background circle */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white opacity-10 blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-blue-400 opacity-20 blur-2xl pointer-events-none" />
          
          <CardContent className="p-10 text-center relative z-10">
            <div className="mx-auto w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mb-6 ring-8 ring-white/10">
              <Award className="w-12 h-12 text-white" />
            </div>
            
            <h1 className="text-4xl font-extrabold mb-4 drop-shadow-md">
              {journeyVi.result.awardedTitle}
            </h1>
            <p className="text-blue-100 text-lg max-w-md mx-auto mb-8 leading-relaxed">
              {journeyVi.result.awardedDesc}
            </p>
            
            <div className="inline-flex flex-col items-center bg-white/10 backdrop-blur-md rounded-2xl p-6 w-full max-w-sm border border-white/20">
              <span className="text-blue-100 font-medium uppercase tracking-wider text-sm mb-2">
                {journeyVi.result.scholarshipLabel}
              </span>
              <span className="text-5xl font-black text-white drop-shadow-lg">
                100%
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-md border-slate-200">
          <CardContent className="p-8">
            <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center">
              Các bước tiếp theo
            </h3>
            
            <div className="space-y-4 relative before:absolute before:inset-0 before:ml-4 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
              <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                <div className="flex items-center justify-center w-8 h-8 rounded-full border border-white bg-slate-200 text-slate-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 group-[.is-active]:bg-primary group-[.is-active]:text-white z-10">
                  1
                </div>
                <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] bg-white p-4 rounded-xl border shadow-sm">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-bold text-slate-900">Xác nhận nhập học</h4>
                  </div>
                  <p className="text-slate-500 text-sm">Điền form xác nhận trước ngày 30/07/2026</p>
                  <Button variant="link" className="px-0 mt-2 h-auto text-primary">
                    Điền form <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
              
              <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                <div className="flex items-center justify-center w-8 h-8 rounded-full border border-white bg-slate-200 text-slate-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                  2
                </div>
                <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] bg-white p-4 rounded-xl border shadow-sm opacity-60">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-bold text-slate-900">Nộp hồ sơ gốc</h4>
                  </div>
                  <p className="text-slate-500 text-sm">Nộp trực tiếp tại phòng Đào tạo</p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t flex flex-col sm:flex-row gap-4 justify-center">
              <Button className="w-full sm:w-auto h-12 px-8 rounded-full shadow-lg hover:shadow-xl transition-shadow" size="lg">
                <Download className="w-5 h-5 mr-2" />
                {journeyVi.result.downloadOffer}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
