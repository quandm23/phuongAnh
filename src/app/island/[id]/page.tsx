import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/ui/Navbar';
import { Construction, ArrowLeft } from 'lucide-react';

export default async function IslandIncoming({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const islandNumber = resolvedParams.id.replace('island-', '');
  
  return (
    <div className="relative min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      
      <main className="flex-1 flex flex-col items-center justify-center p-4 pt-[72px]">
        <div className="w-full max-w-lg bg-white rounded-[2rem] shadow-xl border border-slate-100 p-10 flex flex-col items-center text-center relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-warning/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2"></div>
          
          <div className="w-24 h-24 bg-gradient-to-tr from-primary/20 to-primary/5 rounded-3xl flex items-center justify-center mb-8 relative">
            <Construction className="w-12 h-12 text-primary" />
          </div>
          
          <h1 className="text-4xl font-black text-slate-800 mb-4">Incoming...</h1>
          <p className="text-slate-500 mb-8 text-lg">
            Đảo Tinh Hoa <span className="font-bold text-primary">{islandNumber}</span> đang trong quá trình xây dựng. Các tính năng và thử thách tại khu vực này sẽ sớm ra mắt!
          </p>
          
          <Link href="/map" className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/30 hover:bg-primary/90 hover:-translate-y-0.5 transition-all">
            <ArrowLeft className="w-5 h-5" />
            <span>Quay lại Bản Đồ</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
