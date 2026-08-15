import React, { useEffect, useState } from 'react';
import { 
  Trophy, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  Clock, 
  RotateCcw, 
  Eye, 
  LayoutDashboard,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import api from '../api/client';

interface ResultsProps {
  quizId: string;
  onNavigate: (path: string) => void;
}

export const Results: React.FC<ResultsProps> = ({ quizId, onNavigate }) => {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/quizzes/${quizId}`);
        setResult(res.data);
      } catch (err: any) {
        console.error('Error fetching quiz result:', err);
        setError('Failed to load quiz results.');
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [quizId]);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
          <p className="text-sm text-slate-400 font-medium">Calculating official score from MongoDB...</p>
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="p-8 max-w-xl mx-auto text-center space-y-4">
        <div className="p-6 rounded-2xl glass-card border border-rose-500/30 space-y-3">
          <AlertCircle className="w-10 h-10 text-rose-400 mx-auto" />
          <h2 className="text-lg font-bold text-white">Results Error</h2>
          <p className="text-sm text-slate-400">{error || 'Result not found.'}</p>
          <button
            onClick={() => onNavigate('/dashboard')}
            className="px-5 py-2.5 rounded-xl bg-purple-600 text-white font-bold text-xs"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const {
    percentage = 0,
    score = 0,
    total = result.questionCount || 0,
    correct = 0,
    incorrect = 0,
    unanswered = 0,
    language = 'JavaScript',
    difficulty = 'Medium',
    timeTaken = 0,
  } = result;

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  const getPassBadge = () => {
    if (percentage >= 80) return { label: 'Outstanding!', color: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/40' };
    if (percentage >= 60) return { label: 'Good Job!', color: 'text-purple-400 bg-purple-950/40 border-purple-500/40' };
    return { label: 'Keep Practicing!', color: 'text-amber-400 bg-amber-950/40 border-amber-500/40' };
  };

  const badge = getPassBadge();

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-8">
      {/* Title Header */}
      <div className="text-center space-y-2">
        <div className={`inline-flex items-center space-x-2 px-4 py-1.5 rounded-full border text-xs font-bold ${badge.color}`}>
          <Sparkles className="w-4 h-4" />
          <span>{badge.label}</span>
        </div>
        <h1 className="text-4xl font-black text-white">Quiz Completed</h1>
        <p className="text-sm text-slate-400">
          Official backend score for <span className="text-purple-400 font-bold">{language} ({difficulty})</span>
        </p>
      </div>

      {/* Main Score Hero Card */}
      <div className="p-8 rounded-3xl glass-card border border-purple-500/20 text-center space-y-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl -z-10"></div>

        <div className="w-36 h-36 rounded-full bg-gradient-to-tr from-purple-950 via-[#13162b] to-indigo-950 border-4 border-purple-500/40 flex flex-col items-center justify-center mx-auto shadow-glow-purple">
          <span className="text-4xl font-black text-white">{percentage}%</span>
          <span className="text-xs text-purple-300 font-bold mt-0.5">{score} / {total} Score</span>
        </div>

        {/* Breakdown Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto text-left pt-4">
          <div className="p-4 rounded-xl bg-[#0d0f1f] border border-emerald-500/20 space-y-1">
            <div className="flex items-center space-x-2 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span className="text-xs font-semibold">Correct</span>
            </div>
            <p className="text-2xl font-black text-white">{correct}</p>
          </div>

          <div className="p-4 rounded-xl bg-[#0d0f1f] border border-rose-500/20 space-y-1">
            <div className="flex items-center space-x-2 text-rose-400">
              <XCircle className="w-4 h-4" />
              <span className="text-xs font-semibold">Incorrect</span>
            </div>
            <p className="text-2xl font-black text-white">{incorrect}</p>
          </div>

          <div className="p-4 rounded-xl bg-[#0d0f1f] border border-amber-500/20 space-y-1">
            <div className="flex items-center space-x-2 text-amber-400">
              <HelpCircle className="w-4 h-4" />
              <span className="text-xs font-semibold">Unanswered</span>
            </div>
            <p className="text-2xl font-black text-white">{unanswered}</p>
          </div>

          <div className="p-4 rounded-xl bg-[#0d0f1f] border border-purple-500/20 space-y-1">
            <div className="flex items-center space-x-2 text-purple-400">
              <Clock className="w-4 h-4" />
              <span className="text-xs font-semibold">Time Taken</span>
            </div>
            <p className="text-xl font-black text-white">{formatTime(timeTaken)}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <button
            onClick={() => onNavigate(`/review/${quizId}`)}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-glow-purple flex items-center justify-center space-x-2 transition-all"
          >
            <Eye className="w-4 h-4" />
            <span>Review Answers</span>
          </button>

          <button
            onClick={() => onNavigate('/practice')}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#13162b] border border-purple-500/20 hover:border-purple-500/40 text-slate-200 font-bold text-sm flex items-center justify-center space-x-2 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>

          <button
            onClick={() => onNavigate('/dashboard')}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#13162b] border border-purple-500/20 hover:border-purple-500/40 text-slate-200 font-bold text-sm flex items-center justify-center space-x-2 transition-all"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>
        </div>
      </div>
    </div>
  );
};
