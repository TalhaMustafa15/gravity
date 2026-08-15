import React from 'react';
import { Search, Bell, HelpCircle, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface HeaderProps {
  breadcrumbs?: string[];
  onNavigate: (path: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ breadcrumbs = ['Dashboard'], onNavigate }) => {
  const { user } = useAuth();

  return (
    <header className="h-16 border-b border-purple-500/10 bg-[#0d0f1f]/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Breadcrumbs */}
      <div className="flex items-center space-x-2 text-sm text-slate-400">
        {breadcrumbs.map((crumb, idx) => (
          <React.Fragment key={crumb}>
            {idx > 0 && <span className="text-slate-600">/</span>}
            <span className={idx === breadcrumbs.length - 1 ? 'text-white font-semibold' : 'hover:text-slate-200 cursor-pointer'}>
              {crumb}
            </span>
          </React.Fragment>
        ))}
      </div>

      {/* Action Controls */}
      <div className="flex items-center space-x-4">
        {/* Global Search Box */}
        <div className="relative hidden md:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search topics, questions..."
            className="w-64 bg-[#13162b] border border-purple-500/10 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500/50 transition-all"
          />
        </div>

        {/* Notifications */}
        <button 
          onClick={() => alert("No new notifications.")}
          className="p-2 rounded-xl bg-[#13162b] border border-purple-500/10 text-slate-400 hover:text-white hover:border-purple-500/30 transition-all relative"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
        </button>

        {/* Help */}
        <button 
          onClick={() => alert("CodeQuiz Pro Help Center: Practice coding MCQs, earn streaks, and track real progress!")}
          className="p-2 rounded-xl bg-[#13162b] border border-purple-500/10 text-slate-400 hover:text-white hover:border-purple-500/30 transition-all"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Profile Avatar / Login */}
        {user ? (
          <div 
            onClick={() => onNavigate('/profile')}
            className="flex items-center space-x-2 cursor-pointer p-1 rounded-xl hover:bg-[#13162b] transition-all"
          >
            <img
              src={user.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${user.name}`}
              alt={user.name}
              className="w-8 h-8 rounded-full border border-purple-500/40 object-cover"
            />
          </div>
        ) : (
          <button
            onClick={() => onNavigate('/login')}
            className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-sm transition-all"
          >
            Log In
          </button>
        )}
      </div>
    </header>
  );
};
