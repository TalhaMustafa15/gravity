import React, { useEffect, useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Target, 
  Award, 
  AlertCircle,
  Play
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import api from '../api/client';

interface AnalyticsProps {
  onNavigate: (path: string) => void;
}

export const Analytics: React.FC<AnalyticsProps> = ({ onNavigate }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await api.get('/dashboard');
        setData(res.data);
      } catch (err) {
        console.error('Error loading analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
          <p className="text-sm text-slate-400 font-medium">Aggregating database performance analytics...</p>
        </div>
      </div>
    );
  }

  const {
    totalQuizzes = 0,
    averageScore = 0,
    bestScore = 0,
    accuracy = 0,
    correctAnswers = 0,
    incorrectAnswers = 0,
    unanswered = 0,
    languagePerformance = [],
    difficultyPerformance = [],
    recentQuizzes = [],
  } = data || {};

  const lineChartData = recentQuizzes.length > 0
    ? [...recentQuizzes].reverse().map((q: any, idx: number) => ({
        name: `Quiz #${idx + 1}`,
        Score: q.percentage,
        Language: q.language,
      }))
    : [];

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-purple-500/10 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-2">
            Skill <span className="text-purple-400">Analytics</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real-time performance metrics and accuracy breakdowns across language stacks.
          </p>
        </div>

        <button
          onClick={() => onNavigate('/practice')}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-glow-purple flex items-center gap-2"
        >
          <Play className="w-4 h-4" />
          <span>New Assessment</span>
        </button>
      </div>

      {totalQuizzes === 0 ? (
        /* Empty state - NO fake charts */
        <div className="p-12 rounded-2xl glass-card border border-purple-500/10 text-center space-y-4 max-w-xl mx-auto">
          <AlertCircle className="w-12 h-12 text-purple-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">No Quiz Data Available Yet</h2>
          <p className="text-sm text-slate-400">
            Complete practice quizzes to generate real performance charts, accuracy breakdowns, and skill growth indicators.
          </p>
          <button
            onClick={() => onNavigate('/practice')}
            className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm shadow-glow-purple"
          >
            Start Your First Quiz
          </button>
        </div>
      ) : (
        /* Real analytics charts */
        <div className="space-y-8">
          {/* Top Metrics Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl glass-card border border-purple-500/10 space-y-1">
              <span className="text-xs text-slate-400 font-semibold">Total Quizzes</span>
              <h3 className="text-3xl font-black text-white">{totalQuizzes}</h3>
            </div>
            <div className="p-5 rounded-2xl glass-card border border-purple-500/10 space-y-1">
              <span className="text-xs text-slate-400 font-semibold">Average Score</span>
              <h3 className="text-3xl font-black text-purple-400">{averageScore}%</h3>
            </div>
            <div className="p-5 rounded-2xl glass-card border border-purple-500/10 space-y-1">
              <span className="text-xs text-slate-400 font-semibold">Best Score</span>
              <h3 className="text-3xl font-black text-emerald-400">{bestScore}%</h3>
            </div>
            <div className="p-5 rounded-2xl glass-card border border-purple-500/10 space-y-1">
              <span className="text-xs text-slate-400 font-semibold">Accuracy</span>
              <h3 className="text-3xl font-black text-amber-400">{accuracy}%</h3>
            </div>
          </div>

          {/* Row 1: Score Trend over time */}
          <div className="p-6 rounded-2xl glass-card border border-purple-500/10 space-y-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              <h3 className="text-lg font-bold text-white">Score Trend Over Time</h3>
            </div>
            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={lineChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e2444" />
                  <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#13162b', borderColor: '#7c3aed', borderRadius: '12px' }} />
                  <Line type="monotone" dataKey="Score" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 6, fill: '#8b5cf6' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Row 2: Performance by Language & Difficulty */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Language Performance Bar Chart */}
            <div className="p-6 rounded-2xl glass-card border border-purple-500/10 space-y-4">
              <div className="flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-blue-400" />
                <h3 className="text-lg font-bold text-white">Accuracy by Language</h3>
              </div>
              <div className="h-64 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={languagePerformance}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e2444" />
                    <XAxis dataKey="language" stroke="#64748b" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#13162b', borderColor: '#3b82f6', borderRadius: '12px' }} />
                    <Bar dataKey="averageScore" name="Average %" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Difficulty Breakdown */}
            <div className="p-6 rounded-2xl glass-card border border-purple-500/10 space-y-4">
              <div className="flex items-center space-x-2">
                <Target className="w-5 h-5 text-emerald-400" />
                <h3 className="text-lg font-bold text-white">Performance by Difficulty</h3>
              </div>
              <div className="h-64 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={difficultyPerformance}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e2444" />
                    <XAxis dataKey="difficulty" stroke="#64748b" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#13162b', borderColor: '#10b981', borderRadius: '12px' }} />
                    <Bar dataKey="averageScore" name="Average %" fill="#10b981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
