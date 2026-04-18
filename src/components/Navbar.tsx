import { Link, useLocation } from 'react-router-dom';
import { Home, Trophy, User, BookOpen } from 'lucide-react';
import clsx from 'clsx';

export default function Navbar() {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: Home, label: 'Learn' },
    { path: '/leaderboard', icon: Trophy, label: 'Leagues' },
    { path: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <>
      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#1A1A24] border-t border-white/10 flex justify-around items-center p-4 z-50">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={clsx(
                'flex flex-col items-center gap-1 transition-colors',
                isActive ? 'text-[#6C47FF]' : 'text-[#8888AA] hover:text-[#F0F0F8]'
              )}
            >
              <Icon size={24} />
              <span className="text-[10px] font-medium uppercase tracking-wider">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Desktop Sidebar */}
      <nav className="hidden md:flex flex-col fixed top-0 left-0 bottom-0 w-64 bg-[#1A1A24] border-r border-white/10 p-6 z-50">
        <div className="flex items-center gap-3 mb-12 px-4">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6C47FF] to-[#00D9A5] flex items-center justify-center">
            <BookOpen size={24} className="text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">Kurmanji</span>
        </div>

        <div className="flex flex-col gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={clsx(
                  'flex items-center gap-4 px-4 py-3 rounded-xl transition-all',
                  isActive 
                    ? 'bg-[#6C47FF]/10 text-[#6C47FF] font-semibold' 
                    : 'text-[#8888AA] hover:bg-white/5 hover:text-[#F0F0F8]'
                )}
              >
                <Icon size={24} />
                <span className="text-sm uppercase tracking-wider">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
