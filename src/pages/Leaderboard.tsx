import { useState, useEffect } from 'react';
import { useStore } from '../store';
import { Trophy, Shield, ChevronUp, ChevronDown, Minus } from 'lucide-react';
import clsx from 'clsx';

interface LeaderboardEntry {
  username: string;
  total_xp: number;
  current_streak: number;
}

export default function Leaderboard() {
  const user = useStore((state) => state.user);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        const res = await fetch('/api/leaderboard');
        const data = await res.json();
        setLeaderboard(data);
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchLeaderboard();
  }, []);

  if (loading) {
    return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-[#6C47FF]"></div></div>;
  }

  return (
    <div className="max-w-2xl mx-auto pb-24">
      <header className="mb-8 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FFD700] to-[#FFA500] mb-4 shadow-[0_0_30px_rgba(255,215,0,0.3)]">
          <Trophy size={32} className="text-white" />
        </div>
        <h1 className="text-3xl font-black tracking-tight mb-2">Gold League</h1>
        <p className="text-[#8888AA]">Top 10 advance to the next league</p>
      </header>

      <div className="bg-[#1A1A24] rounded-2xl border border-white/5 overflow-hidden shadow-xl">
        <div className="divide-y divide-white/5">
          {leaderboard.map((entry, index) => {
            const isCurrentUser = user?.username === entry.username;
            const rank = index + 1;
            
            let RankIcon = Minus;
            let rankColor = "text-[#8888AA]";
            
            if (rank <= 3) {
              RankIcon = ChevronUp;
              rankColor = "text-[#00D9A5]";
            } else if (rank > leaderboard.length - 5) {
              RankIcon = ChevronDown;
              rankColor = "text-red-500";
            }

            return (
              <div 
                key={entry.username}
                className={clsx(
                  "flex items-center p-4 transition-colors",
                  isCurrentUser ? "bg-[#6C47FF]/10" : "hover:bg-white/5"
                )}
              >
                <div className="flex items-center justify-center w-12 font-bold text-lg text-[#8888AA]">
                  {rank}
                </div>
                
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#252533] mr-4 border border-white/10 overflow-hidden">
                  <span className="text-sm font-bold uppercase">{entry.username.substring(0, 2)}</span>
                </div>
                
                <div className="flex-1">
                  <h3 className={clsx("font-bold text-lg", isCurrentUser ? "text-[#6C47FF]" : "text-[#F0F0F8]")}>
                    {entry.username}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-[#8888AA]">
                    <span className="flex items-center gap-1"><Shield size={14} /> {entry.current_streak}</span>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="font-bold text-[#00D9A5]">{entry.total_xp} XP</div>
                  <div className="flex items-center justify-end text-xs mt-1">
                    <RankIcon size={14} className={rankColor} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
