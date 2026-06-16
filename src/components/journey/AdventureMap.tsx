'use client';
import React, { useState } from 'react';
import { useIslandStore } from '@/store/islandStore';
import { MapPin } from 'lucide-react';

interface Point {
  id: string;
  top: string;
  left: string;
}

// Tọa độ tương đối của 6 hòn đảo trên ảnh
const ISLANDS: Point[] = [
  { id: 'island-1', top: '38%', left: '18%' }, // Đảo 01
  { id: 'island-2', top: '72%', left: '22%' }, // Đảo 02
  { id: 'island-3', top: '75%', left: '50%' }, // Đảo 03
  { id: 'island-4', top: '28%', left: '50%' }, // Đảo 04
  { id: 'island-5', top: '22%', left: '82%' }, // Đảo 05
  { id: 'island-6', top: '58%', left: '82%' }, // Đảo 06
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

  return (
    <section className="w-full h-full relative z-10 overflow-hidden flex items-center justify-center">
      <div className="relative inline-block max-w-full max-h-full">
        {/* Bản đồ nền */}
        <img 
          src="/images/image.png" 
          alt="Tinh Hoa Map" 
          className="max-h-[calc(100vh-72px)] max-w-full w-auto h-auto block"
        />

        {/* Các Vùng tương tác trên bản đồ */}
        {ISLANDS.map((island) => (
          <div
            key={island.id}
            className="absolute group cursor-pointer"
            style={{ top: island.top, left: island.left, transform: 'translate(-50%, -50%)' }}
            onClick={() => handleIconClick(island.id)}
          >
            {/* Tooltip khi hover */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-4 py-2 bg-slate-800 text-white text-sm rounded-xl opacity-0 group-hover:opacity-100 transition-all pointer-events-none z-20 font-bold shadow-xl transform translate-y-2 group-hover:translate-y-0">
              {islandNames[island.id] || `Đảo Tinh Hoa ${island.id.split('-')[1]}`}
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-[6px] border-transparent border-t-slate-800"></div>
            </div>

            {/* Vùng ẩn tương tác to ra chính giữa hình (w-40 h-32) */}
            <div className="w-40 h-32 bg-transparent rounded-full flex items-center justify-center">
              {/* Vùng này ẩn hoàn toàn, chỉ dùng để bắt sự kiện click & hover */}
            </div>
          </div>
        ))}
      </div>

      {/* Modal để nhập tên Custom */}
      {selectedIsland && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[100] flex items-center justify-center p-4" onClick={() => setSelectedIsland(null)}>
          <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl transform transition-all" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-6 mx-auto">
              <MapPin className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 text-center mb-2">Đặt tên cho Đảo</h3>
            <p className="text-slate-500 text-center mb-8 text-sm">Cá nhân hóa hòn đảo này. Tên sẽ được lưu trữ vĩnh viễn trên trình duyệt của bạn.</p>
            
            <div className="space-y-4">
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                placeholder="Ví dụ: Đảo Công Nghệ..."
                className="w-full px-5 py-4 rounded-2xl border-2 border-slate-100 bg-slate-50 focus:bg-white focus:ring-0 focus:border-primary outline-none transition-all text-slate-700 font-medium"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              />
              
              <div className="flex gap-3 pt-4">
                <button 
                  onClick={() => setSelectedIsland(null)}
                  className="flex-1 px-6 py-3.5 rounded-2xl font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Hủy
                </button>
                <button 
                  onClick={handleSave}
                  className="flex-1 px-6 py-3.5 rounded-2xl font-bold text-white bg-primary hover:bg-primary/90 shadow-lg shadow-primary/30 transition-all hover:-translate-y-0.5"
                >
                  Lưu Tên
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
