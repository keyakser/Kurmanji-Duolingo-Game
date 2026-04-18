import { Link } from 'react-router-dom';
import { useStore } from '../store';
import { Flame, Heart, Gem, Star } from 'lucide-react';
import { motion } from 'motion/react';

const UNITS = [
  { id: 1, title: 'Basics 1', description: 'Greetings & simple phrases', topic: 'Basic Greetings and Introductions', level: 'A1', lessons: 4 },
  { id: 2, title: 'Numbers', description: 'Counting 1-100', topic: 'Numbers 1 to 100', level: 'A1', lessons: 3 },
  { id: 3, title: 'Family', description: 'Family members', topic: 'Family Members', level: 'A1', lessons: 4 },
];

export default function Home() {
  const user = useStore((state) => state.user);

  if (!user) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-[#6C47FF]"></div></div>;

  return (
    <div className="max-w-2xl mx-auto pb-24">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-[#0F0F14]/80 backdrop-blur-md py-4 px-2 flex justify-between items-center border-b border-white/5 mb-8">
        <div className="flex items-center gap-2 text-[#FF6B35] font-bold">
          <Flame size={24} className={user.current_streak > 0 ? "fill-[#FF6B35]" : ""} />
          <span>{user.current_streak}</span>
        </div>
        <div className="flex items-center gap-2 text-[#00D9A5] font-bold">
          <Star size={24} className="fill-[#00D9A5]" />
          <span>{user.total_xp} XP</span>
        </div>
        <div className="flex items-center gap-2 text-red-500 font-bold">
          <Heart size={24} className="fill-red-500" />
          <span>{user.hearts}</span>
        </div>
        <div className="flex items-center gap-2 text-blue-400 font-bold">
          <Gem size={24} className="fill-blue-400" />
          <span>{user.gems}</span>
        </div>
      </header>

      {/* Skill Tree */}
      <div className="flex flex-col gap-12 items-center">
        {UNITS.map((unit, index) => (
          <div key={unit.id} className="w-full">
            <div className="bg-[#1A1A24] rounded-2xl p-6 mb-8 border border-white/5 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#6C47FF] to-[#00D9A5]"></div>
              <h2 className="text-2xl font-bold mb-1">Unit {unit.id}: {unit.title}</h2>
              <p className="text-[#8888AA]">{unit.description}</p>
            </div>

            <div className="flex flex-col items-center gap-6 relative">
              {/* Path line */}
              <div className="absolute top-0 bottom-0 w-2 bg-[#252533] -z-10 rounded-full"></div>
              
              {Array.from({ length: unit.lessons }).map((_, lessonIdx) => {
                const isUnlocked = index === 0 && lessonIdx === 0; // Simplified logic for MVP
                const isCompleted = false;
                
                // Calculate zigzag offset
                const offset = lessonIdx % 2 === 0 ? -40 : 40;

                return (
                  <motion.div
                    key={lessonIdx}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    style={{ x: offset }}
                  >
                    <Link
                      to={`/lesson/${unit.id}/${lessonIdx + 1}?topic=${encodeURIComponent(unit.topic)}&level=${unit.level}`}
                      className={`w-20 h-20 rounded-full flex items-center justify-center border-b-4 shadow-xl transition-all ${
                        isUnlocked 
                          ? 'bg-[#6C47FF] border-[#4B2EBD] text-white hover:brightness-110' 
                          : 'bg-[#252533] border-[#1A1A24] text-[#8888AA] cursor-not-allowed'
                      }`}
                      onClick={(e) => !isUnlocked && e.preventDefault()}
                    >
                      <Star size={32} className={isCompleted ? "fill-white" : ""} />
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
