import { create } from 'zustand';
import { User } from './types';

interface AppState {
  user: User | null;
  setUser: (user: User) => void;
  fetchUser: () => Promise<void>;
  updateUserStats: (xpGain: number, heartsChange: number) => Promise<void>;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  fetchUser: async () => {
    try {
      const res = await fetch('/api/user');
      const data = await res.json();
      set({ user: data });
    } catch (error) {
      console.error('Failed to fetch user:', error);
    }
  },
  updateUserStats: async (xpGain, heartsChange) => {
    try {
      const res = await fetch('/api/user/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ xp_gain: xpGain, hearts_change: heartsChange }),
      });
      const data = await res.json();
      set({ user: data });
    } catch (error) {
      console.error('Failed to update user stats:', error);
    }
  },
}));
