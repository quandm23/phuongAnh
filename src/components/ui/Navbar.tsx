'use client';
import React, { useState, useEffect } from 'react';
import { Bell, Menu, Rocket } from 'lucide-react';
import { motion } from 'framer-motion';

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`fixed top-0 w-full z-50 transition-all duration-300 h-[72px] ${isScrolled ? 'bg-white/70 backdrop-blur-xl shadow-sm border-b border-slate-200' : 'bg-transparent'}`}>
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 lg:px-8 h-full flex items-center justify-between">
        {/* Left: Logo & Brand */}
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Rocket className="w-5 h-5 text-primary" />
          </div>
          <span className="font-bold text-lg hidden sm:block">Nhân Tài Kỷ Nguyên Số</span>
        </div>

        {/* Center: Navigation */}
        <nav className="hidden md:flex items-center gap-8 font-medium text-sm text-slate-600">
          <a href="#" className="text-primary font-semibold">Hành Trình</a>
          <a href="#" className="hover:text-primary transition-colors">Hồ Sơ</a>
          <a href="#" className="hover:text-primary transition-colors">Thử Thách AI</a>
          <a href="#" className="hover:text-primary transition-colors">Phỏng Vấn</a>
          <a href="#" className="hover:text-primary transition-colors">Kết Quả</a>
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-4">
          <button className="p-2 text-slate-500 hover:text-primary transition-colors hidden sm:block">
            <Bell className="w-5 h-5" />
          </button>
          <div className="w-9 h-9 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden hidden sm:block">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="Avatar" className="w-full h-full object-cover" />
          </div>
          <button className="hidden md:block px-5 py-2 bg-primary text-white text-sm font-semibold rounded-full shadow-md shadow-primary/20 hover:bg-primary/90 transition-all">
            Tiếp tục hành trình
          </button>
          
          {/* Mobile Menu Toggle */}
          <button className="md:hidden p-2 text-slate-600">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>
    </header>
  );
}
