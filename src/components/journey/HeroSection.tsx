'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Rocket } from 'lucide-react';
import Link from 'next/link';

export function HeroSection() {
  return (
    <section className="relative w-full min-h-[auto] md:min-h-[80vh] lg:min-h-[100vh] flex items-center overflow-hidden pt-24 pb-12 lg:pt-0 lg:pb-0">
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
              <span className="text-sm font-semibold text-slate-700 tracking-wide uppercase">2026 Admissions</span>
            </div>

            <div className="space-y-4">
              <h1 className="text-5xl lg:text-7xl font-extrabold text-slate-900 leading-[1.1] tracking-tight">
                Conquer the journey to become a <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Digital Era Talent</span>
              </h1>
              <p className="text-lg lg:text-xl text-slate-600 max-w-[600px] leading-relaxed">
                Track your admission progress, complete special challenges, and unlock scholarship opportunities up to 100%.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
              <Link href="/map" className="w-full sm:w-auto px-8 py-4 bg-primary text-white font-semibold rounded-full shadow-lg shadow-primary/30 hover:bg-primary/90 hover:shadow-primary/50 transition-all flex items-center justify-center gap-2">
                <span>Tinh Hoa Map</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <button className="w-full sm:w-auto px-8 py-4 bg-white/80 backdrop-blur-md text-slate-700 font-semibold rounded-full border border-slate-200 hover:bg-white transition-all shadow-sm">
                Tìm Hiểu Thêm
              </button>
            </div>
          </motion.div>

          {/* Right Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative h-[400px] lg:h-[600px] w-full flex items-center justify-center"
          >
            {/* Placeholder for actual flat vector illustration */}
            <motion.div 
              animate={{ y: [-10, 10, -10] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="relative w-[80%] h-[80%] bg-white/40 backdrop-blur-3xl rounded-[3rem] border border-white/50 shadow-2xl flex flex-col items-center justify-center p-8"
            >
              <div className="w-32 h-32 bg-gradient-to-tr from-primary to-accent rounded-3xl mb-8 shadow-inner shadow-white/50 flex items-center justify-center">
                <Rocket className="w-16 h-16 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-slate-800">Ready for takeoff!</h3>
              <p className="text-slate-500 mt-2 text-center">The treasure map awaits your exploration below.</p>
              
              {/* Floating micro elements */}
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 20, repeat: Infinity, ease: "linear" }} className="absolute top-10 left-10 w-12 h-12 bg-warning/20 rounded-xl backdrop-blur-md" />
              <motion.div animate={{ rotate: -360 }} transition={{ duration: 15, repeat: Infinity, ease: "linear" }} className="absolute bottom-16 right-12 w-16 h-16 bg-secondary/20 rounded-full backdrop-blur-md" />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
