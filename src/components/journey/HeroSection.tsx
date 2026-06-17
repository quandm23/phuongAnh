'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Rocket } from 'lucide-react';
import Link from 'next/link';

export function HeroSection() {
  return (
    <section className="relative w-full min-h-[auto] md:min-h-[80vh] lg:min-h-[100vh] flex items-center overflow-hidden pt-[120px] pb-20 lg:pb-0">
      {/* Background Gradient Mesh */}
      <div className="absolute inset-0 z-0 bg-slate-50">
        <div className="absolute top-0 left-0 w-full h-full opacity-40 blur-[100px]">
          <motion.div
            animate={{ scale: [1, 1.2, 1], x: [0, 100, 0], y: [0, -50, 0] }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-primary rounded-full mix-blend-multiply opacity-50"
          />
          <motion.div
            animate={{ scale: [1, 1.5, 1], x: [0, -100, 0], y: [0, 100, 0] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute top-[10%] right-[-20%] w-[70%] h-[90%] bg-secondary rounded-full mix-blend-multiply opacity-50"
          />
          <motion.div
            animate={{ scale: [1, 1.3, 1], x: [0, 50, 0], y: [0, 50, 0] }}
            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
            className="absolute bottom-[-30%] left-[10%] w-[80%] h-[60%] bg-accent rounded-full mix-blend-multiply opacity-40"
          />
        </div>
      </div>

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 backdrop-blur-md border border-white/40 shadow-sm">
              <Sparkles className="w-4 h-4 text-warning" />
              <span className="text-[14px] font-[600] text-slate-700 tracking-widest uppercase">2026 Admissions</span>
            </div>

            <div className="space-y-4">
              <h1 className="text-5xl lg:text-7xl font-[800] text-slate-900 leading-[1.1] tracking-tight">
                Chinh phục hành trình trở thành <span className="text-primary">Digital Era Talent</span>
              </h1>
              <p className="text-[16px] text-slate-600 max-w-[600px] leading-[1.6]">
                Theo dõi tiến trình tuyển sinh, hoàn thành thử thách đặc biệt và mở khóa cơ hội học bổng lên đến 100%.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
              <Link href="/map" className="w-full sm:w-auto px-8 py-4 bg-primary text-white font-semibold rounded-xl shadow-lg shadow-primary/30 hover:bg-primary/90 hover:shadow-primary/50 transition-all flex items-center justify-center gap-2">
                <span>Tinh Hoa Map</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <button className="w-full sm:w-auto px-8 py-4 bg-white text-slate-800 font-semibold rounded-xl shadow-md border border-slate-200 hover:bg-slate-50 transition-all">
                Tìm Hiểu Thêm
              </button>
            </div>
          </motion.div>

          {/* Right Live Progress Widget */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative h-[400px] lg:h-[600px] w-full flex items-center justify-center"
          >
            {/* Live Progress Card */}
            <motion.div 
              animate={{ y: [-5, 5, -5] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative w-full max-w-[400px] bg-white/90 backdrop-blur-3xl rounded-2xl border border-white/50 shadow-2xl p-8"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold text-slate-800">Tiến độ của bạn</h3>
                <span className="px-3 py-1 bg-blue-50 text-primary text-xs font-bold rounded-full">0/6 Đảo</span>
              </div>
              
              <div className="flex items-center gap-6 mb-8">
                {/* Circular Progress */}
                <div className="relative w-24 h-24 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="#E2E8F0" strokeWidth="8" />
                    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" strokeDasharray="283" strokeDashoffset="283" className="text-primary transition-all duration-1000" />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-2xl font-black text-slate-800">0%</span>
                  </div>
                </div>
                
                <div className="flex-1 space-y-3">
                  <div className="text-sm text-slate-500 font-medium">Hoàn thành để nhận</div>
                  <div className="text-lg font-bold text-primary">Học bổng 100%</div>
                </div>
              </div>
              
              <div className="space-y-4 relative">
                <div className="absolute left-5 top-4 bottom-4 w-0.5 bg-slate-100 z-0"></div>
                
                <div className="relative z-10 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white border-2 border-primary flex items-center justify-center shadow-sm">
                    <Rocket className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-800">Tạo Hồ Sơ</div>
                    <div className="text-sm text-slate-500">Bắt đầu hành trình</div>
                  </div>
                </div>
                
                <div className="relative z-10 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-50 border-2 border-slate-200 flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-slate-300"></div>
                  </div>
                  <div>
                    <div className="font-bold text-slate-400">Khám Phá Đảo</div>
                    <div className="text-sm text-slate-400">Mở khóa 6 vùng đất</div>
                  </div>
                </div>
                
                <div className="relative z-10 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-slate-50 border-2 border-slate-200 flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-slate-300"></div>
                  </div>
                  <div>
                    <div className="font-bold text-slate-400">Nhận Học Bổng</div>
                    <div className="text-sm text-slate-400">Hoàn thành thử thách</div>
                  </div>
                </div>
              </div>
              
              {/* Floating micro elements - Island thumbnails */}
              <motion.div animate={{ rotate: 5, y: [-10, 10, -10] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }} className="absolute -top-6 -right-6 w-16 h-16 bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden p-1">
                <img src="/images/imageBg.jpg" className="w-full h-full object-cover rounded-lg opacity-80" />
              </motion.div>
              <motion.div animate={{ rotate: -10, y: [10, -10, 10] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} className="absolute -bottom-8 -left-8 w-20 h-20 bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden p-1">
                <img src="/images/imageBg.jpg" className="w-full h-full object-cover rounded-lg opacity-80 object-left-bottom" />
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
