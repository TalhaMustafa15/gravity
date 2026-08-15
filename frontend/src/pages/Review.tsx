import React, { useEffect, useState } from 'react';
import { 
  CheckCircle2, 
  XCircle, 
  ChevronLeft, 
  ChevronRight, 
  LayoutDashboard, 
  Lightbulb, 
  Code2, 
  AlertCircle,
  HelpCircle
} from 'lucide-react';
import api from '../api/client';

interface ReviewProps {
  quizId: string;
  onNavigate: (path: string) => void;
}

export const Review: React.FC<ReviewProps> = ({ quizId, onNavigate }) => {
  const [reviewData, setReviewData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const fetchReview = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/quizzes/${quizId}`);
        setReviewData(res.data);
      } catch (err: any) {
        console.error('Error fetching review:', err);
        setError('Failed to load quiz review data.');
      } finally {
        setLoading(false);
      }
    };

    fetchReview();
  }, [quizId]);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
          <p className="text-sm text-slate-400 font-medium">Fetching complete question breakdown and explanations...</p>
        </div>
      </div>
    );
  }

  if (error || !reviewData || !reviewData.questions) {
    return (
      <div className="p-8 max-w-xl mx-auto text-center space-y-4">
        <div className="p-6 rounded-2xl glass-card border border-rose-500/30 space-y-3">
          <AlertCircle className="w-10 h-10 text-rose-400 mx-auto" />
          <h2 className="text-lg font-bold text-white">Review Error</h2>
          <p className="text-sm text-slate-400">{error || 'Review data unavailable.'}</p>
          <button
            onClick={() => onNavigate('/history')}
            className="px-5 py-2.5 rounded-xl bg-purple-600 text-white font-bold text-xs"
          >
            Back to History
          </button>
        </div>
      </div>
    );
  }

  const { questions, language, difficulty, correct = 0, incorrect = 0 } = reviewData;
  const currentQ = questions[currentIndex];
  const total = questions.length;

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-[#070913] text-slate-100 font-sans">
      {/* Left Sidebar (Screenshot #1 Reference) */}
      <div className="w-full lg:w-80 bg-[#0d0f1f] border-r border-purple-500/10 p-5 space-y-6 shrink-0">
        <div>
          <span className="text-[10px] font-bold text-purple-400 uppercase tracking-widest">QUIZ REVIEW</span>
          <h3 className="text-lg font-black text-white mt-1">{language} ({difficulty})</h3>
          <div className="flex items-center space-x-3 mt-2 text-xs font-semibold">
            <span className="flex items-center gap-1 text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" /> {correct} Correct
            </span>
            <span className="flex items-center gap-1 text-rose-400">
              <XCircle className="w-3.5 h-3.5" /> {incorrect} Incorrect
            </span>
          </div>
        </div>

        {/* Question List Sidebar */}
        <div className="space-y-1.5 overflow-y-auto max-h-[calc(100vh-220px)] pr-1">
          {questions.map((q: any, idx: number) => {
            const isSelected = idx === currentIndex;
            const isCorrect = q.isCorrect;

            return (
              <button
                key={q.questionId}
                onClick={() => setCurrentIndex(idx)}
                className={`w-full p-3 rounded-xl border text-left transition-all flex items-center space-x-3 ${
                  isSelected
                    ? 'bg-purple-600/20 border-purple-500 text-white shadow-glow-purple'
                    : 'bg-[#13162b] border-purple-500/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                {isCorrect ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                )}
                <span className="text-xs font-medium truncate flex-1">
                  {idx + 1}. {q.question.slice(0, 35)}...
                </span>
              </button>
            );
          })}
        </div>

        <button
          onClick={() => onNavigate(`/results/${quizId}`)}
          className="w-full py-2.5 rounded-xl bg-[#13162b] border border-purple-500/20 text-xs font-bold text-slate-300 hover:text-white flex items-center justify-center gap-2"
        >
          <LayoutDashboard className="w-3.5 h-3.5" />
          <span>Back to Results</span>
        </button>
      </div>

      {/* Main Right Pane (Screenshot #1 Reference) */}
      <div className="flex-1 p-6 md:p-10 space-y-8 overflow-y-auto">
        {/* Status Badge Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {currentQ.isCorrect ? (
              <span className="px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 font-extrabold text-xs flex items-center gap-1.5 uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5" /> CORRECT
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-rose-950/60 border border-rose-500/40 text-rose-400 font-extrabold text-xs flex items-center gap-1.5 uppercase tracking-wider">
                <XCircle className="w-3.5 h-3.5" /> INCORRECT
              </span>
            )}
          </div>
          <span className="text-xs font-bold text-slate-400 bg-[#13162b] px-3 py-1.5 rounded-xl border border-purple-500/10">
            Question {currentIndex + 1} of {total}
          </span>
        </div>

        {/* Question Text */}
        <h2 className="text-2xl md:text-3xl font-extrabold text-white leading-relaxed">
          {currentQ.question}
        </h2>

        {/* Code Snippet if present */}
        {currentQ.code && (
          <div className="p-5 rounded-2xl code-box text-sm text-purple-200 overflow-x-auto shadow-inner">
            <pre className="font-mono">{currentQ.code}</pre>
          </div>
        )}

        {/* Options List with Exact Color Scheme from Screenshot #1 */}
        <div className="space-y-3 pt-2">
          {currentQ.options.map((optText: string, optIdx: number) => {
            const isCorrectOption = optIdx === currentQ.correctAnswer;
            const isUserSelected = optIdx === currentQ.userAnswer;
            const letter = String.fromCharCode(65 + optIdx);

            let cardStyle = 'bg-[#13162b] border-purple-500/10 text-slate-300';
            let badgeText: string | null = null;
            let badgeColor = '';

            if (isCorrectOption) {
              cardStyle = 'bg-emerald-950/40 border-emerald-500 text-white font-semibold ring-1 ring-emerald-500/30';
              if (isUserSelected) {
                badgeText = 'Correct Answer (You selected this)';
                badgeColor = 'text-emerald-400';
              }
            } else if (isUserSelected && !isCorrectOption) {
              cardStyle = 'bg-rose-950/40 border-rose-500 text-white font-semibold ring-1 ring-rose-500/30';
              badgeText = 'You selected this';
              badgeColor = 'text-rose-400';
            }

            return (
              <div
                key={optIdx}
                className={`p-4 rounded-xl border transition-all flex flex-col space-y-1 ${cardStyle}`}
              >
                <div className="flex items-center space-x-3">
                  <div className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 ${
                    isCorrectOption ? 'bg-emerald-500 text-white' :
                    isUserSelected ? 'bg-rose-500 text-white' : 'bg-[#1f2444] text-slate-400'
                  }`}>
                    {letter}
                  </div>
                  <span className="text-sm md:text-base font-medium flex-1">{optText}</span>
                </div>

                {badgeText && (
                  <div className="pl-10">
                    <span className={`text-[11px] font-bold flex items-center gap-1 ${badgeColor}`}>
                      {isCorrectOption ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                      <span>{badgeText}</span>
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Explanation Card (Matching Screenshot #1) */}
        <div className="p-6 rounded-2xl bg-purple-950/20 border border-purple-500/30 space-y-4">
          <div className="flex items-center space-x-2 text-purple-300 border-b border-purple-500/20 pb-3">
            <Lightbulb className="w-5 h-5 text-amber-400" />
            <h3 className="text-base font-extrabold text-white">Explanation</h3>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed font-sans">
            {currentQ.explanation}
          </p>
        </div>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between pt-6 border-t border-purple-500/10">
          <button
            onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentIndex === 0}
            className="px-5 py-2.5 rounded-xl bg-[#13162b] border border-purple-500/10 text-slate-300 font-bold text-sm flex items-center gap-2 hover:border-purple-500/30 disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <button
            onClick={() => onNavigate(`/results/${quizId}`)}
            className="px-5 py-2.5 rounded-xl bg-[#13162b] border border-purple-500/20 text-slate-300 font-bold text-sm hover:text-white"
          >
            Back to Results
          </button>

          <button
            onClick={() => setCurrentIndex((prev) => Math.min(total - 1, prev + 1))}
            disabled={currentIndex === total - 1}
            className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm flex items-center gap-2 disabled:opacity-40"
          >
            <span>Next Question</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
