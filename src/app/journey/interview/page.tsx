'use client';

import * as React from 'react';
import JourneyStageLayout from '../layout';
import { useStageGuard } from '@/hooks/useStageGuard';
import { journeyVi } from '@/locales/journey.vi';
import { InterviewSlotPicker } from '@/components/journey/InterviewSlotPicker';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, Video, User } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function InterviewPage() {
  const { isLoading } = useStageGuard('interview');
  const [isBooked, setIsBooked] = React.useState(false);
  const [bookingDetails, setBookingDetails] = React.useState<{date: string, time: string} | null>(null);

  if (isLoading) return null;

  const handleConfirm = (date: string, time: string) => {
    setBookingDetails({ date, time });
    setIsBooked(true);
    alert('Đặt lịch phỏng vấn thành công!');
  };

  return (
    <>
      <div className="mb-8 text-center animate-in fade-in slide-in-from-top-4 duration-700">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mb-3 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
          {journeyVi.interview.title}
        </h1>
        <p className="text-lg text-slate-500 max-w-xl mx-auto">
          {!isBooked ? journeyVi.interview.noSlotDesc : 'Lịch phỏng vấn của bạn đã được xác nhận. Vui lòng chuẩn bị kỹ càng nhé!'}
        </p>
      </div>

      <div className="animate-in fade-in zoom-in-95 duration-500">
        {!isBooked ? (
          <InterviewSlotPicker onConfirm={handleConfirm} />
        ) : (
          <div className="space-y-6">
            <Card className="shadow-lg border-primary/20 bg-primary/5">
              <CardContent className="p-8">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-primary mb-2">Thông tin lịch hẹn</h2>
                    <p className="text-slate-700 font-medium text-lg">
                      {bookingDetails?.time} - {new Date(bookingDetails?.date || '').toLocaleDateString('vi-VN')}
                    </p>
                    <div className="flex items-center mt-4 text-slate-600">
                      <Video className="w-5 h-5 mr-2" />
                      Online via Google Meet
                    </div>
                    <div className="flex items-center mt-2 text-slate-600">
                      <User className="w-5 h-5 mr-2" />
                      Hội đồng tuyển sinh
                    </div>
                  </div>
                  <CheckCircle2 className="w-12 h-12 text-primary opacity-20" />
                </div>
                <div className="mt-6 pt-6 border-t border-primary/10">
                  <Button variant="outline" onClick={() => setIsBooked(false)}>
                    {journeyVi.interview.rescheduleBtn}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4 text-slate-900 text-lg">Checklist chuẩn bị</h3>
                <div className="space-y-3">
                  {['Cập nhật CV mới nhất', 'Trang phục lịch sự, gọn gàng', 'Kiểm tra đường truyền Internet', 'Kiểm tra Camera và Microphone'].map((item, idx) => (
                    <label key={idx} className="flex items-center space-x-3 cursor-pointer p-2 hover:bg-slate-50 rounded-lg">
                      <input type="checkbox" className="w-5 h-5 text-primary rounded border-slate-300 focus:ring-primary" />
                      <span className="text-slate-700 font-medium">{item}</span>
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </>
  );
}
