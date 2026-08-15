import React, { useEffect, useState } from 'react';
import { 
  Flame, 
  LayoutGrid, 
  TrendingUp, 
  Trophy, 
  Target, 
  Play, 
  Code2, 
  Clock, 
  Award, 
  ArrowRight,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

interface DashboardProps {
  onNavigate: (path: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/dashboard');
      setData(res.data);
    } catch (err: any) {
      console.error('Error fetching dashboard:', err);
      setError('Could not load dashboard data from backend database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
          <p className="text-sm text-slate-400 font-medium">Fetching real database statistics...</p>
        </div>
      </div>
    );
  }

  const {
    totalQuizzes = 0,
    averageScore = 0,
    bestScore = 0,
    accuracy = 0,
    currentStreak = 0,
    recentQuizzes = [],
    strengths = [],
    areasToImprove = [],
  } = data || {};

  // Format line chart data from recent quizzes
  const chartData = recentQuizzes.length > 0
    ? [...recentQuizzes].reverse().map((q: any, idx: number) => ({
        name: `Quiz #${idx + 1}`,
        Score: q.percentage,
        Language: q.language,
      }))
    : [{ name: 'Start Quiz', Score: 0 }];

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header Welcome & Streak Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-2">
            Welcome back, {user?.name || 'Developer'}! 👋
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Keep practicing and improve your coding skills every day with real-time feedback.
          </p>
        </div>

        {/* Current Streak Badge */}
        <div className="p-4 rounded-2xl glass-card border border-purple-500/20 flex items-center space-x-4 min-w-[220px]">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-sm">
            <Flame className="w-6 h-6 fill-amber-400" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Current Streak</span>
            <h3 className="text-2xl font-black text-white">{currentStreak} {currentStreak === 1 ? 'Day' : 'Days'}</h3>
            <p className="text-xs text-amber-400 font-medium">Keep it up!</p>
          </div>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Quizzes Attempted */}
        <div className="p-5 rounded-2xl glass-card glass-card-hover border border-purple-500/10 space-y-3">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <span className="text-xs text-slate-500 font-medium">Database Live</span>
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400">Quizzes Attempted</span>
            <h2 className="text-3xl font-black text-white mt-1">{totalQuizzes}</h2>
            <p className="text-xs text-slate-400 mt-0.5">Total Quizzes</p>
          </div>
        </div>

        {/* Card 2: Average Score */}
        <div className="p-5 rounded-2xl glass-card glass-card-hover border border-purple-500/10 space-y-3">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="text-xs text-slate-500 font-medium">Calculated</span>
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400">Average Score</span>
            <h2 className="text-3xl font-black text-white mt-1">
              {totalQuizzes > 0 ? `${averageScore}%` : '—'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Your Average</p>
          </div>
        </div>

        {/* Card 3: Best Score */}
        <div className="p-5 rounded-2xl glass-card glass-card-hover border border-purple-500/10 space-y-3">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Trophy className="w-5 h-5" />
            </div>
            <span className="text-xs text-slate-500 font-medium">Best Record</span>
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400">Best Score</span>
            <h2 className="text-3xl font-black text-white mt-1">
              {totalQuizzes > 0 ? `${bestScore}%` : '—'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Top Performance</p>
          </div>
        </div>

        {/* Card 4: Accuracy */}
        <div className="p-5 rounded-2xl glass-card glass-card-hover border border-purple-500/10 space-y-3">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Target className="w-5 h-5" />
            </div>
            <span className="text-xs text-slate-500 font-medium">Precision</span>
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400">Accuracy</span>
            <h2 className="text-3xl font-black text-white mt-1">
              {totalQuizzes > 0 ? `${accuracy}%` : '0%'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">Overall Accuracy</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Row 1 (Chart + Recent Quizzes) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Overview Chart */}
        <div className="lg:col-span-2 p-6 rounded-2xl glass-card border border-purple-500/10 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              <h3 className="text-lg font-bold text-white">Performance Overview</h3>
            </div>
            <span className="text-xs text-slate-400 bg-[#13162b] px-3 py-1 rounded-lg border border-purple-500/10">
              Real Data
            </span>
          </div>

          <div className="h-64 w-full pt-4">
            {totalQuizzes > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e2444" />
                  <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#13162b', borderColor: '#7c3aed', borderRadius: '12px', color: '#fff' }}
                  />
                  <Line type="monotone" dataKey="Score" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 5, fill: '#8b5cf6' }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <AlertCircle className="w-8 h-8 text-purple-400/50" />
                <p className="text-sm text-slate-400">No chart data yet. Complete a quiz to view your performance trend line!</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Quizzes List */}
        <div className="p-6 rounded-2xl glass-card border border-purple-500/10 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-purple-500/10 pb-3">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-purple-400" />
                <h3 className="text-lg font-bold text-white">Recent Quizzes</h3>
              </div>
              {totalQuizzes > 0 && (
                <button
                  onClick={() => onNavigate('/history')}
                  className="text-xs font-semibold text-purple-400 hover:text-purple-300 transition-colors"
                >
                  View All
                </button>
              )}
            </div>

            <div className="space-y-3 mt-4">
              {recentQuizzes.length > 0 ? (
                recentQuizzes.map((quiz: any) => (
                  <div
                    key={quiz.quizId}
                    onClick={() => onNavigate(`/results/${quiz.quizId}`)}
                    className="p-3 rounded-xl bg-[#13162b]/80 border border-purple-500/10 hover:border-purple-500/30 transition-all cursor-pointer flex items-center justify-between"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 rounded-lg bg-purple-600/20 border border-purple-500/30 flex items-center justify-center font-bold text-xs text-purple-300">
                        {quiz.language.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">{quiz.language}</h4>
                        <span className="text-xs text-slate-400">{new Date(quiz.completedAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-sm font-extrabold text-purple-300">
                        {quiz.score}/{quiz.totalQuestions} ({quiz.percentage}%)
                      </span>
                      <div>
                        <span className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded-md uppercase tracking-wider ${
                          quiz.difficulty === 'Hard' ? 'bg-rose-950/60 text-rose-400 border border-rose-500/30' :
                          quiz.difficulty === 'Medium' ? 'bg-purple-950/60 text-purple-400 border border-purple-500/30' :
                          'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30'
                        }`}>
                          {quiz.difficulty}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center space-y-4">
                  <p className="text-sm text-slate-400">No quizzes completed yet.</p>
                  <button
                    onClick={() => onNavigate('/practice')}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-bold shadow-glow-purple transition-all"
                  >
                    Start Your First Quiz
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Row 2 (Strengths, Areas to Improve, Quick Actions) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Strengths */}
        <div className="p-6 rounded-2xl glass-card border border-purple-500/10 space-y-4">
          <div className="flex items-center space-x-2 border-b border-purple-500/10 pb-3">
            <Award className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-bold text-white">Strengths</h3>
          </div>
          <div className="space-y-3">
            {strengths.length > 0 ? (
              strengths.map((item: any) => (
                <div key={item.language} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-300">
                    <span>{item.language}</span>
                    <span className="text-emerald-400">{item.averageScore}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#13162b] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${item.averageScore}%` }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 py-4 text-center">Complete quizzes to unlock skill strength insights.</p>
            )}
          </div>
        </div>

        {/* Areas to Improve */}
        <div className="p-6 rounded-2xl glass-card border border-purple-500/10 space-y-4">
          <div className="flex items-center space-x-2 border-b border-purple-500/10 pb-3">
            <Target className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-bold text-white">Areas to Improve</h3>
          </div>
          <div className="space-y-3">
            {areasToImprove.length > 0 ? (
              areasToImprove.map((item: any) => (
                <div key={item.language} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-300">
                    <span>{item.language}</span>
                    <span className="text-amber-400">{item.averageScore}%</span>
                  </div>
                  <div className="w-full h-2 bg-[#13162b] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-500 rounded-full"
                      style={{ width: `${item.averageScore}%` }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 py-4 text-center">No improvement areas logged yet.</p>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="p-6 rounded-2xl glass-card border border-purple-500/10 space-y-4">
          <div className="flex items-center space-x-2 border-b border-purple-500/10 pb-3">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <h3 className="text-lg font-bold text-white">Quick Actions</h3>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => onNavigate('/practice')}
              className="p-3.5 rounded-xl bg-[#13162b] border border-purple-500/10 hover:border-purple-500/30 text-left hover:bg-purple-950/20 transition-all flex flex-col items-start gap-2"
            >
              <Play className="w-5 h-5 text-purple-400" />
              <span className="text-xs font-bold text-white">Start Quiz</span>
            </button>

            <button
              onClick={() => onNavigate('/practice')}
              className="p-3.5 rounded-xl bg-[#13162b] border border-purple-500/10 hover:border-purple-500/30 text-left hover:bg-purple-950/20 transition-all flex flex-col items-start gap-2"
            >
              <Code2 className="w-5 h-5 text-blue-400" />
              <span className="text-xs font-bold text-white">Browse Stacks</span>
            </button>

            <button
              onClick={() => onNavigate('/history')}
              className="p-3.5 rounded-xl bg-[#13162b] border border-purple-500/10 hover:border-purple-500/30 text-left hover:bg-purple-950/20 transition-all flex flex-col items-start gap-2"
            >
              <Clock className="w-5 h-5 text-emerald-400" />
              <span className="text-xs font-bold text-white">View History</span>
            </button>

            <button
              onClick={() => onNavigate('/analytics')}
              className="p-3.5 rounded-xl bg-[#13162b] border border-purple-500/10 hover:border-purple-500/30 text-left hover:bg-purple-950/20 transition-all flex flex-col items-start gap-2"
            >
              <Trophy className="w-5 h-5 text-amber-400" />
              <span className="text-xs font-bold text-white">Analytics</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
