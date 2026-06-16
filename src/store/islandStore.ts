import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface IslandState {
  islandNames: Record<string, string>;
  setIslandName: (id: string, name: string) => void;
}

export const useIslandStore = create<IslandState>()(
  persist(
    (set) => ({
      islandNames: {},
      setIslandName: (id, name) => set((state) => ({
        islandNames: {
          ...state.islandNames,
          [id]: name
        }
      })),
    }),
    {
      name: 'island-storage',
    }
  )
);
