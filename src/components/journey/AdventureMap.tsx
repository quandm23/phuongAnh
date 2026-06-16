'use client';
import React, { useState } from 'react';
import { useIslandStore } from '@/store/islandStore';
import { Flag, CheckCircle2, Navigation } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';

interface Point {
  id: string;
  top: string;
  left: string;
}

const ISLANDS: Point[] = [
  { id: 'island-1', top: '38%', left: '18%' },
  { id: 'island-2', top: '72%', left: '22%' },
  { id: 'island-3', top: '75%', left: '50%' },
  { id: 'island-4', top: '28%', left: '50%' },
  { id: 'island-5', top: '22%', left: '82%' },
  { id: 'island-6', top: '58%', left: '82%' },
];

export function AdventureMap() {
  const { islandNames, setIslandName } = useIslandStore();
  const [selectedIsland, setSelectedIsland] = useState<string | null>(null);
  const [tempName, setTempName] = useState('');

  const handleIconClick = (id: string) => {
    setSelectedIsland(id);
    setTempName(islandNames[id] || '');
  };

  const handleSave = () => {
    if (selectedIsland) {
      setIslandName(selectedIsland, tempName);
      setSelectedIsland(null);
    }
  };

  const hasNames = Object.keys(islandNames).length > 0;

  return (
    <section className="w-full h-[calc(100vh-72px)] relative z-10 flex flex-col items-center justify-center p-4">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, transparent 20%, #0D9488 120%)' }}></div>

      <div className="relative w-[90%] md:w-[80%] max-w-[1200px] h-auto rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] bg-[#FDFBF7] p-2 md:p-4 transform -rotate-1 transition-all hover:rotate-0 duration-500 z-10">
        <div className="relative w-full rounded-lg">
          {/* Bản đồ nền */}
          <img 
            src="/images/image.png" 
            alt="Tinh Hoa Map" 
            className="w-full h-auto block rounded-lg shadow-inner"
          />

          {/* Các Hotspot trên bản đồ */}
          {ISLANDS.map((island, idx) => (
            <div
              key={island.id}
              className="absolute group cursor-pointer z-10"
              style={{ top: island.top, left: island.left, transform: 'translate(-50%, -50%)' }}
              onClick={() => handleIconClick(island.id)}
            >
              {/* Empty state arrow */}
              {!hasNames && island.id === 'island-1' && (
                <div className="absolute bottom-[120%] left-1/2 -translate-x-1/2 text-primary animate-bounce flex flex-col items-center pointer-events-none">
                  <div className="bg-white text-primary text-xs font-bold px-3 py-1.5 rounded-full mb-1 shadow-lg whitespace-nowrap border border-primary/20">Bắt đầu hành trình tại đây</div>
                  <Navigation className="w-5 h-5 text-white fill-primary transform rotate-180" />
                </div>
              )}

              {/* Tooltip khi hover */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-max px-4 py-2 bg-slate-800 text-white text-sm rounded-xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-20 font-bold shadow-xl transform translate-y-2 group-hover:translate-y-0">
                {islandNames[island.id] || `Đảo Tinh Hoa 0${idx + 1}`}
                <span className="block text-xs text-slate-400 font-normal mt-0.5">{islandNames[island.id] ? 'Đã khám phá' : 'Chưa mở khóa'}</span>
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-[6px] border-transparent border-t-slate-800"></div>
              </div>

              {/* Numbered Hotspot Button */}
              <div className="relative">
                {islandNames[island.id] && (
                  <div className="absolute inset-0 rounded-full border-2 border-primary animate-ping opacity-40"></div>
                )}
                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center font-bold shadow-lg transition-transform hover:scale-110 relative z-10 ${islandNames[island.id] ? 'bg-primary text-white border-2 border-white' : 'bg-white text-slate-700 border-2 border-slate-200'}`}>
                  0{idx + 1}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Dock Navigation */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md px-6 py-3 rounded-2xl shadow-2xl border border-white/50 flex items-center gap-3 md:gap-5 z-20">
        {ISLANDS.map((island, idx) => (
          <React.Fragment key={`dock-${island.id}`}>
            <div 
              className={`w-10 h-10 md:w-14 md:h-14 rounded-xl border-2 overflow-hidden cursor-pointer transition-all hover:scale-110 shadow-sm ${islandNames[island.id] ? 'border-primary ring-2 ring-primary/20' : 'border-slate-200 opacity-60 grayscale hover:grayscale-0'}`}
              onClick={() => handleIconClick(island.id)}
            >
              <img src="/images/image.png" className="w-full h-full object-cover" />
            </div>
            {idx < ISLANDS.length - 1 && (
              <div className="flex gap-1">
                <div className={`w-1 h-1 md:w-1.5 md:h-1.5 rounded-full ${islandNames[island.id] ? 'bg-primary' : 'bg-slate-300'}`}></div>
                <div className={`w-1 h-1 md:w-1.5 md:h-1.5 rounded-full ${islandNames[ISLANDS[idx+1].id] ? 'bg-primary' : 'bg-slate-300'}`}></div>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Modal để nhập tên Custom hoặc xem chi tiết */}
      <AnimatePresence>
        {selectedIsland && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-[4px] z-[100] flex items-center justify-center p-4" 
            onClick={() => setSelectedIsland(null)}
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl" 
              onClick={e => e.stopPropagation()}
            >
              {islandNames[selectedIsland] && tempName === islandNames[selectedIsland] ? (
                /* DETAIL VIEW */
                <div className="flex flex-col items-center">
                  <div className="flex items-center justify-center w-20 h-20 bg-blue-50 rounded-[24px] mb-6 shadow-sm border border-blue-100">
                    <Flag className="w-10 h-10 text-primary" />
                  </div>
                  <h3 className="text-3xl font-black text-slate-800 text-center mb-2">{islandNames[selectedIsland]}</h3>
                  <p className="text-slate-500 text-center mb-8 text-sm max-w-[280px] leading-relaxed">
                    Hòn đảo này đã được bạn khám phá và đặt tên. Hãy tiếp tục thu thập thêm các mảnh ghép nhé!
                  </p>
                  
                  <div className="w-full bg-slate-50 rounded-2xl p-5 border border-slate-100 mb-8">
                     <div className="flex justify-between items-center mb-3">
                       <span className="text-slate-500 font-semibold text-sm">Tiến độ khám phá</span>
                       <span className="text-primary font-black">100%</span>
                     </div>
                     <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                       <div className="w-full h-full bg-primary rounded-full"></div>
                     </div>
                  </div>
                  
                  <div className="flex gap-3 w-full">
                    <button 
                      onClick={() => setTempName('')}
                      className="px-5 min-h-[44px] py-3.5 rounded-xl font-bold text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors"
                    >
                      Đổi Tên
                    </button>
                    <Link 
                      href={`/island/${selectedIsland}`}
                      className="flex-1 px-6 min-h-[44px] py-3.5 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 shadow-lg shadow-primary/30 transition-all hover:-translate-y-0.5 flex items-center justify-center"
                    >
                      Vào Đảo
                    </Link>
                  </div>
                </div>
              ) : (
                /* EDIT VIEW */
                <div>
                  <div className="flex items-center justify-center w-16 h-16 bg-blue-50 rounded-2xl mb-6 mx-auto">
                    <Flag className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 text-center mb-2">Đặt tên cho Đảo của bạn 🏝️</h3>
                  <p className="text-slate-500 text-center mb-8 text-sm">Tên này sẽ xuất hiện trên bản đồ hành trình của bạn.</p>
                  
                  <div className="space-y-6">
                    <div className="relative">
                      <input
                        type="text"
                        value={tempName}
                        onChange={(e) => setTempName(e.target.value.slice(0, 30))}
                        placeholder="Ví dụ: Đảo Công Nghệ..."
                        className="w-full px-5 py-4 rounded-2xl border-2 border-slate-200 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition-all text-slate-700 font-medium pr-12"
                        autoFocus
                        onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                      />
                      {tempName.length >= 3 && (
                        <CheckCircle2 className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 text-success" />
                      )}
                      <div className="absolute -bottom-6 right-2 text-xs font-medium text-slate-400">
                        {tempName.length}/30
                      </div>
                    </div>
                    
                    <div className="flex gap-3 pt-2">
                      <button 
                        onClick={() => {
                          if (islandNames[selectedIsland]) setTempName(islandNames[selectedIsland]);
                          else setSelectedIsland(null);
                        }}
                        className="flex-1 px-6 min-h-[44px] py-3.5 rounded-xl font-bold text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors"
                      >
                        Hủy
                      </button>
                      <button 
                        onClick={handleSave}
                        disabled={tempName.length < 3}
                        className="flex-1 px-6 min-h-[44px] py-3.5 rounded-xl font-bold text-white bg-primary hover:bg-primary/90 shadow-lg shadow-primary/30 transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0"
                      >
                        Lưu Tên
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
