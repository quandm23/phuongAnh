import React from 'react';
import { Navbar } from '@/components/ui/Navbar';
import { HeroSection } from '@/components/journey/HeroSection';

export default function Home() {
  return (
    <div className="relative min-h-screen bg-[#F8FAFC]">
      <Navbar />
      
      <HeroSection />
      
      {/* Simple Footer Placeholder */}
      <footer className="w-full py-8 text-center text-slate-400 text-sm border-t border-slate-200 mt-auto">
        &copy; 2026 Digital Era Talent. Copyright by FPT.
      </footer>
    </div>
  );
}

