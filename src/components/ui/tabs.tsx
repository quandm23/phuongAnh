'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface TabsProps {
  tabs: { id: string; label: string; content: React.ReactNode }[];
  defaultTab?: string;
  onTabChange?: (id: string) => void;
  activeTabOverride?: string;
}

export function Tabs({ tabs, defaultTab, onTabChange, activeTabOverride }: TabsProps) {
  const [activeId, setActiveId] = React.useState(defaultTab || tabs[0]?.id);
  
  const currentId = activeTabOverride !== undefined ? activeTabOverride : activeId;

  const handleTabClick = (id: string) => {
    setActiveId(id);
    if (onTabChange) onTabChange(id);
  };

  return (
    <div className="w-full flex flex-col">
      <div className="flex space-x-2 bg-slate-200/50 backdrop-blur-sm p-1.5 rounded-2xl mb-8 relative">
        {tabs.map((tab) => {
          const isActive = currentId === tab.id;
          return (
            <button
              key={tab.id}
              onClick={(e) => {
                e.preventDefault();
                handleTabClick(tab.id);
              }}
              className={cn(
                'flex-1 text-sm font-semibold py-3 px-4 rounded-xl transition-all duration-500 ease-out outline-none relative z-10',
                isActive
                  ? 'text-white shadow-md bg-gradient-to-r from-blue-600 to-indigo-600'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-white/50'
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      <div className="flex-1 w-full relative">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            className={cn(
              'transition-opacity duration-300 ease-in-out',
              currentId === tab.id ? 'opacity-100 block' : 'opacity-0 hidden'
            )}
          >
            {tab.content}
          </div>
        ))}
      </div>
    </div>
  );
}
