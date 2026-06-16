'use client';

import * as React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, CheckCircle2 } from 'lucide-react';
import { journeyVi } from '@/locales/journey.vi';

interface InterviewSlotPickerProps {
  onConfirm: (date: string, time: string) => void;
}

export function InterviewSlotPicker({ onConfirm }: InterviewSlotPickerProps) {
  const [selectedDate, setSelectedDate] = React.useState<string | null>(null);
  const [selectedTime, setSelectedTime] = React.useState<string | null>(null);

  // Giả lập dữ liệu ngày và giờ
  const dates = ['2026-06-25', '2026-06-26', '2026-06-27'];
  const times = ['09:00', '10:00', '14:00', '15:30'];

  return (
    <Card className="shadow-lg border-slate-200">
      <CardContent className="p-6 md:p-8 space-y-8">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-primary" />
            Chọn Ngày
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {dates.map(date => (
              <button
                key={date}
                onClick={() => { setSelectedDate(date); setSelectedTime(null); }}
                className={`p-3 text-sm font-medium rounded-xl border transition-all ${
                  selectedDate === date 
                  ? 'border-primary bg-primary/5 text-primary ring-1 ring-primary' 
                  : 'border-slate-200 hover:border-primary/50 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {new Date(date).toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' })}
              </button>
            ))}
          </div>
        </div>

        {selectedDate && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
            <h3 className="text-lg font-semibold flex items-center">
              <Clock className="w-5 h-5 mr-2 text-primary" />
              Chọn Giờ
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {times.map(time => (
                <button
                  key={time}
                  onClick={() => setSelectedTime(time)}
                  className={`p-3 text-sm font-medium rounded-xl border transition-all ${
                    selectedTime === time 
                    ? 'border-primary bg-primary/5 text-primary ring-1 ring-primary' 
                    : 'border-slate-200 hover:border-primary/50 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="pt-6 border-t flex justify-end">
          <Button 
            disabled={!selectedDate || !selectedTime}
            onClick={() => onConfirm(selectedDate!, selectedTime!)}
            className="w-full sm:w-auto"
          >
            {journeyVi.interview.confirmSlotBtn}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
