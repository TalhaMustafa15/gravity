import React from 'react';
import { 
  LayoutDashboard, 
  PlayCircle, 
  Clock, 
  Trophy, 
  Database, 
  BarChart3, 
  Bookmark, 
  Settings, 
  LogOut, 
  Plus, 
  ShieldAlert, 
  Users,
  Sparkles,
  Code2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPath, onNavigate }) => {
  const { user, logout } = useAuth();

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Practice', path: '/practice', icon: PlayCircle },
    { label: 'History', path: '/history', icon: Clock },
    { label: 'Analytics', path: '/analytics', icon: BarChart3 },
  ];

  if (user?.role === 'admin') {
    navItems.push(
      { label: 'Question Bank', path: '/admin/questions', icon: Database },
      { label: 'Admin Members', path: '/admin/users', icon: Users },
      { label: 'Admin Stats', path: '/admin', icon: ShieldAlert }
    );
  }

  return (
    <aside className="w-64 bg-[#0d0f1f] border-r border-purple-500/10 flex flex-col justify-between p-4 min-h-screen text-slate-300">
      <div className="space-y-6">
        {/* Brand Logo */}
        <div className="flex items-center space-x-3 px-2 py-1 cursor-pointer" onClick={() => onNavigate('/')}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center shadow-glow-purple">
            <Code2 className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-extrabold text-white tracking-wide font-sans">
            CodeQuiz <span className="text-purple-400">Pro</span>
          </span>
        </div>

        {/* User Card */}
        {user && (
          <div 
            onClick={() => onNavigate('/profile')}
            className="flex items-center space-x-3 p-2.5 rounded-xl bg-[#13162b]/80 border border-purple-500/10 cursor-pointer hover:border-purple-500/30 transition-all"
          >
            <img 
              src={user.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${user.name}`} 
              alt={user.name} 
              className="w-10 h-10 rounded-full border border-purple-500/30 bg-purple-950/40 object-cover"
            />
            <div className="overflow-hidden">
              <h4 className="text-sm font-semibold text-white truncate">{user.name}</h4>
              <span className="text-xs text-purple-400 flex items-center gap-1 font-medium">
                {user.role === 'admin' ? '🛡️ Admin Developer' : `Level ${Math.max(1, (user.streak || 0) * 5)} Architect`}
              </span>
            </div>
          </div>
        )}

        {/* Start New Quiz Button */}
        <button
          onClick={() => onNavigate('/practice')}
          className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold flex items-center justify-center space-x-2 shadow-glow-purple transition-all transform hover:-translate-y-0.5 active:translate-y-0"
        >
          <Plus className="w-5 h-5" />
          <span>New Quiz</span>
        </button>

        {/* Navigation Menu */}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;
            return (
              <button
                key={item.path}
                onClick={() => onNavigate(item.path)}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all ${
                  isActive
                    ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30 shadow-inner'
                    : 'text-slate-400 hover:text-white hover:bg-[#13172e]'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-purple-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Upgrade / Footer Section */}
      <div className="space-y-4 pt-4 border-t border-purple-500/10">
        <div className="p-3.5 rounded-xl bg-gradient-to-b from-purple-900/30 to-indigo-950/40 border border-purple-500/20 space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-300 uppercase tracking-wider">Upgrade to Pro</span>
            <Sparkles className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-xs text-slate-400 leading-snug">
            Unlock AI hints, advanced analytics, and custom question banks.
          </p>
          <button 
            onClick={() => alert("Pro subscription active! All features unlocked.")}
            className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-semibold shadow-sm transition-all"
          >
            Upgrade Now →
          </button>
        </div>

        <div className="space-y-1">
          <button
            onClick={() => onNavigate('/settings')}
            className="w-full flex items-center space-x-3 px-3.5 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-[#13172e] transition-all"
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </button>

          <button
            onClick={logout}
            className="w-full flex items-center space-x-3 px-3.5 py-2 rounded-lg text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/20 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
