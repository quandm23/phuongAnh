'use client';

import * as React from 'react';
import { AssessmentTimer } from './AssessmentTimer';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { journeyVi } from '@/locales/journey.vi';

interface AssessmentRunnerProps {
  onComplete: () => void;
}

export function AssessmentRunner({ onComplete }: AssessmentRunnerProps) {
  const [currentQ, setCurrentQ] = React.useState(0);
  const totalQ = 5;

  React.useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        alert('CẢNH BÁO: Bạn vừa rời khỏi tab làm bài. Hành động này đã được hệ thống ghi nhận. Xin vui lòng không rời khỏi trang!');
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const handleSubmit = () => {
    // Show skeleton mock 3s then complete
    onComplete();
  };

  return (
    <Card className="w-full shadow-lg border-slate-200 overflow-hidden">
      <div className="bg-slate-50 border-b p-4 flex items-center justify-between">
        <div>
          <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">
            Câu hỏi {currentQ + 1} / {totalQ}
          </span>
          <div className="w-48 h-2 bg-slate-200 rounded-full mt-2 overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${((currentQ + 1) / totalQ) * 100}%` }}
            />
          </div>
        </div>
        <AssessmentTimer initialMinutes={30} onTimeUp={handleSubmit} />
      </div>

      <CardContent className="p-8 min-h-[300px]">
        <h3 className="text-lg font-medium text-slate-900 mb-6">
          Đây là nội dung câu hỏi giả lập {currentQ + 1}?
        </h3>
        
        <div className="space-y-3">
          {['Lựa chọn A', 'Lựa chọn B', 'Lựa chọn C', 'Lựa chọn D'].map((opt, i) => (
            <label key={i} className="flex items-center p-4 border rounded-xl hover:bg-slate-50 cursor-pointer transition-colors">
              <input type="radio" name={`q${currentQ}`} className="w-4 h-4 text-primary" />
              <span className="ml-3 text-slate-700">{opt}</span>
            </label>
          ))}
        </div>
      </CardContent>

      <div className="p-4 border-t bg-slate-50 flex justify-between">
        <Button 
          variant="outline" 
          onClick={() => setCurrentQ(prev => Math.max(0, prev - 1))}
          disabled={currentQ === 0}
        >
          {journeyVi.common.previous}
        </Button>
        
        {currentQ < totalQ - 1 ? (
          <Button onClick={() => setCurrentQ(prev => prev + 1)}>
            {journeyVi.common.next}
          </Button>
        ) : (
          <Button onClick={handleSubmit}>
            {journeyVi.common.submit}
          </Button>
        )}
      </div>
    </Card>
  );
}
