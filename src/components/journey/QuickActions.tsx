'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Cpu, Calendar, Award } from 'lucide-react';

const actions = [
  {
    id: 'registration',
    title: 'Hoàn thiện hồ sơ',
    description: 'Cập nhật thông tin và bảng điểm mới nhất.',
    icon: FileText,
    color: 'text-primary',
    bg: 'bg-primary/10',
    cta: 'Cập nhật',
  },
  {
    id: 'assessment',
    title: 'Làm bài AI',
    description: 'Thử thách năng lực công nghệ với AI.',
    icon: Cpu,
    color: 'text-secondary',
    bg: 'bg-secondary/10',
    cta: 'Bắt đầu',
  },
  {
    id: 'interview',
    title: 'Đặt lịch phỏng vấn',
    description: 'Chọn khung giờ phù hợp với bạn.',
    icon: Calendar,
    color: 'text-accent',
    bg: 'bg-accent/10',
    cta: 'Đặt lịch',
  },
  {
    id: 'result',
    title: 'Xem kết quả',
    description: 'Tra cứu điểm thi và học bổng đạt được.',
    icon: Award,
    color: 'text-warning',
    bg: 'bg-warning/10',
    cta: 'Tra cứu',
  },
];

export function QuickActions() {
  return (
    <section className="w-full space-y-6 relative z-10">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Thao tác nhanh</h2>
          <p className="text-slate-500">Truy cập nhanh vào các vòng thi</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {actions.map((action, index) => (
          <motion.div
            key={action.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            whileHover={{ y: -5 }}
            className="bg-white/70 backdrop-blur-xl border border-white/40 shadow-xl rounded-3xl p-6 group cursor-pointer flex flex-col justify-between h-full"
          >
            <div className="space-y-4">
              <div className={`w-14 h-14 rounded-2xl ${action.bg} flex items-center justify-center`}>
                <action.icon className={`w-7 h-7 ${action.color}`} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800 group-hover:text-primary transition-colors">
                  {action.title}
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  {action.description}
                </p>
              </div>
            </div>
            <div className="pt-6 mt-auto">
              <button className="w-full py-3 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold rounded-xl transition-colors">
                {action.cta}
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
