import { useStore } from '../store';
import { User, Settings, LogOut, Flame, Star, Shield, Gem } from 'lucide-react';

export default function Profile() {
  const user = useStore((state) => state.user);

  if (!user) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-[#6C47FF]"></div></div>;

  return (
    <div className="max-w-2xl mx-auto pb-24">
      <header className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-black tracking-tight">Profile</h1>
        <div className="flex gap-4">
          <button className="p-3 bg-[#1A1A24] rounded-2xl hover:bg-white/10 transition-colors border border-white/5 shadow-lg">
            <Settings size={24} className="text-[#8888AA]" />
          </button>
          <button className="p-3 bg-[#1A1A24] rounded-2xl hover:bg-white/10 transition-colors border border-white/5 shadow-lg">
            <LogOut size={24} className="text-red-500" />
          </button>
        </div>
      </header>

      <div className="bg-[#1A1A24] rounded-3xl p-8 mb-8 border border-white/5 shadow-xl flex flex-col items-center text-center">
        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-[#6C47FF] to-[#00D9A5] mb-6 flex items-center justify-center border-4 border-[#0F0F14] shadow-[0_0_40px_rgba(108,71,255,0.3)]">
          <span className="text-5xl font-black text-white uppercase">{user.username.substring(0, 2)}</span>
        </div>
        <h2 className="text-3xl font-bold mb-2">{user.username}</h2>
        <p className="text-[#8888AA] font-medium tracking-wide">Joined March 2026</p>
      </div>

      <h3 className="text-xl font-bold mb-4 tracking-tight">Statistics</h3>
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-[#1A1A24] p-6 rounded-2xl border border-white/5 shadow-lg flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#FF6B35]/20 flex items-center justify-center">
            <Flame size={28} className="text-[#FF6B35]" />
          </div>
          <div>
            <div className="text-2xl font-black">{user.current_streak}</div>
            <div className="text-[#8888AA] text-sm uppercase tracking-wider font-medium">Day Streak</div>
          </div>
        </div>
        
        <div className="bg-[#1A1A24] p-6 rounded-2xl border border-white/5 shadow-lg flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#00D9A5]/20 flex items-center justify-center">
            <Star size={28} className="text-[#00D9A5]" />
          </div>
          <div>
            <div className="text-2xl font-black">{user.total_xp}</div>
            <div className="text-[#8888AA] text-sm uppercase tracking-wider font-medium">Total XP</div>
          </div>
        </div>
        
        <div className="bg-[#1A1A24] p-6 rounded-2xl border border-white/5 shadow-lg flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center">
            <Gem size={28} className="text-blue-400" />
          </div>
          <div>
            <div className="text-2xl font-black">{user.gems}</div>
            <div className="text-[#8888AA] text-sm uppercase tracking-wider font-medium">Gems</div>
          </div>
        </div>
        
        <div className="bg-[#1A1A24] p-6 rounded-2xl border border-white/5 shadow-lg flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center">
            <Shield size={28} className="text-purple-400" />
          </div>
          <div>
            <div className="text-2xl font-black">Gold</div>
            <div className="text-[#8888AA] text-sm uppercase tracking-wider font-medium">Current League</div>
          </div>
        </div>
      </div>

      <h3 className="text-xl font-bold mb-4 tracking-tight">Achievements</h3>
      <div className="bg-[#1A1A24] rounded-2xl border border-white/5 p-6 shadow-lg">
        <div className="flex items-center gap-6 opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all cursor-pointer">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg">
            <Flame size={32} className="text-white" />
          </div>
          <div>
            <h4 className="text-lg font-bold mb-1">Wildfire</h4>
            <p className="text-[#8888AA] text-sm">Reach a 30-day streak</p>
            <div className="w-full h-2 bg-[#252533] rounded-full mt-3 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 w-[10%]"></div>
            </div>
            <p className="text-xs text-right mt-1 text-[#8888AA]">{user.current_streak} / 30</p>
          </div>
        </div>
      </div>
    </div>
  );
}
