import React, { useEffect, useState } from 'react';
import { 
  ShieldAlert, 
  Users, 
  Database, 
  LayoutGrid, 
  TrendingUp, 
  Code2, 
  ArrowRight 
} from 'lucide-react';
import api from '../api/client';

interface AdminDashboardProps {
  onNavigate: (path: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        setLoading(true);
        const res = await api.get('/admin/stats');
        setStats(res.data);
      } catch (err) {
        console.error('Error fetching admin platform stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminStats();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
          <p className="text-sm text-slate-400 font-medium">Fetching platform database totals...</p>
        </div>
      </div>
    );
  }

  const {
    totalUsers = 0,
    activeUsers = 0,
    totalQuestions = 0,
    activeQuestions = 0,
    totalQuizzes = 0,
    averageScore = 0,
    mostPopularLanguage = 'JavaScript',
  } = stats || {};

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-purple-500/10 pb-6">
        <div>
          <div className="text-xs text-purple-400 font-bold uppercase tracking-wider mb-1">SYSTEM OVERVIEW</div>
          <h1 className="text-3xl font-black text-white flex items-center gap-2">
            Admin <span className="text-purple-400">Control Panel</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real platform metrics dynamically calculated across MongoDB collections.
          </p>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-6 rounded-2xl glass-card border border-purple-500/10 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400">Total Members</span>
            <h2 className="text-3xl font-black text-white mt-1">{totalUsers}</h2>
            <p className="text-xs text-emerald-400 mt-0.5">{activeUsers} Active Accounts</p>
          </div>
        </div>

        <div className="p-6 rounded-2xl glass-card border border-purple-500/10 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400">Question Bank</span>
            <h2 className="text-3xl font-black text-white mt-1">{totalQuestions}</h2>
            <p className="text-xs text-blue-400 mt-0.5">{activeQuestions} Active Questions</p>
          </div>
        </div>

        <div className="p-6 rounded-2xl glass-card border border-purple-500/10 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <LayoutGrid className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400">Completed Quizzes</span>
            <h2 className="text-3xl font-black text-white mt-1">{totalQuizzes}</h2>
            <p className="text-xs text-slate-400 mt-0.5">Platform Sessions</p>
          </div>
        </div>

        <div className="p-6 rounded-2xl glass-card border border-purple-500/10 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400">Platform Avg Score</span>
            <h2 className="text-3xl font-black text-white mt-1">{averageScore}%</h2>
            <p className="text-xs text-slate-400 mt-0.5">Overall Performance</p>
          </div>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div 
          onClick={() => onNavigate('/admin/questions')}
          className="p-6 rounded-2xl glass-card glass-card-hover border border-purple-500/20 space-y-4 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <Database className="w-8 h-8 text-purple-400" />
            <ArrowRight className="w-5 h-5 text-slate-400" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Manage Question Bank</h3>
            <p className="text-xs text-slate-400 mt-1">
              Add new coding questions, edit existing items, toggle active status, or bulk import JSON question sets.
            </p>
          </div>
        </div>

        <div 
          onClick={() => onNavigate('/admin/users')}
          className="p-6 rounded-2xl glass-card glass-card-hover border border-purple-500/20 space-y-4 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <Users className="w-8 h-8 text-indigo-400" />
            <ArrowRight className="w-5 h-5 text-slate-400" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Manage Platform Members</h3>
            <p className="text-xs text-slate-400 mt-1">
              Inspect registered user profiles, view individual member quiz attempt histories, or modify account access statuses.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
