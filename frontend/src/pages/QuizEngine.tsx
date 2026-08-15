import React, { useState, useEffect, useRef } from 'react';
import { 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  Bookmark, 
  Send, 
  AlertCircle,
  HelpCircle,
  Code2,
  CheckCircle2
} from 'lucide-react';
import api from '../api/client';

interface QuizEngineProps {
  quizId: string;
  onNavigate: (path: string) => void;
}

export const QuizEngine: React.FC<QuizEngineProps> = ({ quizId, onNavigate }) => {
  const [quiz, setQuiz] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Map of questionId -> selectedAnswer (0, 1, 2, 3 or null)
  const [userAnswers, setUserAnswers] = useState<Record<string, number | null>>({});
  // Map of questionId -> marked boolean
  const [markedMap, setMarkedMap] = useState<Record<string, boolean>>({});

  // Timer state (seconds remaining)
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const timerRef = useRef<any>(null);

  // Fetch initial active quiz session
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/quizzes/${quizId}`);
        const qData = res.data;

        if (qData.completed) {
          // If already completed, redirect to results
          onNavigate(`/results/${quizId}`);
          return;
        }

        setQuiz(qData);

        // Initialize state maps
        const initialAnswers: Record<string, number | null> = {};
        const initialMarked: Record<string, boolean> = {};

        if (qData.answers && Array.isArray(qData.answers)) {
          qData.answers.forEach((ans: any) => {
            initialAnswers[ans.questionId] = ans.selectedAnswer;
            initialMarked[ans.questionId] = Boolean(ans.marked);
          });
        }

        setUserAnswers(initialAnswers);
        setMarkedMap(initialMarked);

        // Set timer if timeLimit > 0
        if (qData.timeLimit > 0) {
          const totalSeconds = qData.timeLimit * 60;
          const startedAtTime = new Date(qData.startedAt).getTime();
          const now = Date.now();
          const elapsedSeconds = Math.floor((now - startedAtTime) / 1000);
          const remaining = Math.max(0, totalSeconds - elapsedSeconds);

          setTimeLeft(remaining);
        }
      } catch (err: any) {
        console.error('Error fetching quiz session:', err);
        setError(err.response?.data?.error || 'Could not load quiz session.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [quizId]);

  // Countdown timer effect
  useEffect(() => {
    if (timeLeft === null) return;

    if (timeLeft <= 0) {
      // Timer expired: auto submit!
      handleSubmitQuiz();
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timeLeft]);

  const handleSelectOption = (optionIndex: number) => {
    if (!quiz || !quiz.questions[currentIndex]) return;
    const currentQ = quiz.questions[currentIndex];
    setUserAnswers((prev) => ({
      ...prev,
      [currentQ.questionId]: prev[currentQ.questionId] === optionIndex ? null : optionIndex,
    }));
  };

  const handleToggleMark = () => {
    if (!quiz || !quiz.questions[currentIndex]) return;
    const currentQ = quiz.questions[currentIndex];
    setMarkedMap((prev) => ({
      ...prev,
      [currentQ.questionId]: !prev[currentQ.questionId],
    }));
  };

  const handleSubmitQuiz = async () => {
    if (submitting) return;
    setSubmitting(true);

    try {
      // Calculate total time taken in seconds
      const startedTime = new Date(quiz.startedAt).getTime();
      const timeTaken = Math.max(1, Math.floor((Date.now() - startedTime) / 1000));

      const payloadAnswers = quiz.questions.map((q: any) => ({
        questionId: q.questionId,
        selectedAnswer: userAnswers[q.questionId] ?? null,
        marked: Boolean(markedMap[q.questionId]),
      }));

      await api.post(`/quizzes/${quizId}/submit`, {
        answers: payloadAnswers,
        timeTaken,
      });

      onNavigate(`/results/${quizId}`);
    } catch (err: any) {
      console.error('Submission failed:', err);
      setError(err.response?.data?.error || 'Failed to submit quiz.');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[70vh]">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
          <p className="text-sm text-slate-400 font-medium">Initializing secure quiz session...</p>
        </div>
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="p-8 max-w-xl mx-auto space-y-4 text-center">
        <div className="p-6 rounded-2xl glass-card border border-rose-500/30 space-y-3">
          <AlertCircle className="w-10 h-10 text-rose-400 mx-auto" />
          <h2 className="text-lg font-bold text-white">Quiz Engine Error</h2>
          <p className="text-sm text-slate-400">{error || 'Quiz not found.'}</p>
          <button
            onClick={() => onNavigate('/practice')}
            className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
          >
            Back to Practice
          </button>
        </div>
      </div>
    );
  }

  const currentQ = quiz.questions[currentIndex];
  const totalQs = quiz.questions.length;
  const answeredCount = Object.values(userAnswers).filter((val) => val !== null && val !== undefined).length;
  const selectedForCurrent = userAnswers[currentQ.questionId] ?? null;
  const isMarkedCurrent = Boolean(markedMap[currentQ.questionId]);

  // Format timer MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Header Bar */}
      <div className="p-4 rounded-2xl glass-card border border-purple-500/20 flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-md bg-purple-950/60 border border-purple-500/30 text-purple-300 font-bold text-xs">
              {quiz.language}
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-indigo-950/60 border border-indigo-500/30 text-indigo-300 font-bold text-xs">
              {quiz.difficulty}
            </span>
          </div>
          <h2 className="text-lg font-bold text-white mt-1">
            Question {currentIndex + 1} of {totalQs}
          </h2>
        </div>

        {/* Timer Display */}
        {timeLeft !== null ? (
          <div className={`flex items-center space-x-2 px-4 py-2 rounded-xl border font-mono font-bold text-sm ${
            timeLeft < 60 ? 'bg-rose-950/40 border-rose-500/50 text-rose-400 animate-pulse' : 'bg-[#13162b] border-purple-500/20 text-purple-300'
          }`}>
            <Clock className="w-4 h-4" />
            <span>{formatTime(timeLeft)}</span>
          </div>
        ) : (
          <div className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#13162b] border border-purple-500/20 text-slate-400 font-mono text-xs font-semibold">
            <span>No Time Limit</span>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-[#13162b] rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-purple-600 to-indigo-500 transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / totalQs) * 100}%` }}
        ></div>
      </div>

      {/* Main Grid: Question Content + Question Navigator */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left 3 Cols: Question & Options */}
        <div className="lg:col-span-3 space-y-6">
          <div className="p-6 md:p-8 rounded-2xl glass-card border border-purple-500/10 space-y-6">
            {/* Question Text */}
            <h3 className="text-xl md:text-2xl font-bold text-white leading-relaxed">
              {currentQ.question}
            </h3>

            {/* Code Block if available */}
            {currentQ.code && (
              <div className="p-4 rounded-xl code-box text-sm text-purple-200 overflow-x-auto">
                <pre className="font-mono">{currentQ.code}</pre>
              </div>
            )}

            {/* Option Cards A, B, C, D */}
            <div className="space-y-3 pt-2">
              {currentQ.options.map((optText: string, optIdx: number) => {
                const isSelected = selectedForCurrent === optIdx;
                const letter = String.fromCharCode(65 + optIdx); // A, B, C, D

                return (
                  <div
                    key={optIdx}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all flex items-start space-x-4 ${
                      isSelected
                        ? 'bg-purple-600/20 border-purple-500 text-white shadow-glow-purple'
                        : 'bg-[#13162b] border-purple-500/10 text-slate-300 hover:border-purple-500/30 hover:bg-[#181c36]'
                    }`}
                  >
                    <div className={`w-7 h-7 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-purple-500 text-white' : 'bg-[#1d2242] text-slate-400'
                    }`}>
                      {letter}
                    </div>
                    <span className="text-sm md:text-base font-medium pt-0.5">{optText}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Navigation & Action Controls */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="px-5 py-2.5 rounded-xl bg-[#13162b] border border-purple-500/10 text-slate-300 font-semibold text-sm flex items-center gap-2 hover:border-purple-500/30 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <button
              onClick={handleToggleMark}
              className={`px-4 py-2.5 rounded-xl border text-sm font-semibold flex items-center gap-2 transition-all ${
                isMarkedCurrent
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                  : 'bg-[#13162b] border-purple-500/10 text-slate-400 hover:text-white'
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isMarkedCurrent ? 'fill-amber-400 text-amber-400' : ''}`} />
              <span>{isMarkedCurrent ? 'Marked' : 'Mark for Review'}</span>
            </button>

            {currentIndex < totalQs - 1 ? (
              <button
                onClick={() => setCurrentIndex((prev) => Math.min(totalQs - 1, prev + 1))}
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm flex items-center gap-2 transition-all"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmitQuiz}
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-sm flex items-center gap-2 transition-all"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Submitting...' : 'Submit Quiz'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Col: Question Navigator */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl glass-card border border-purple-500/10 space-y-4">
            <h4 className="text-sm font-bold text-white border-b border-purple-500/10 pb-3">
              Question Navigator ({answeredCount}/{totalQs} Answered)
            </h4>

            {/* Grid of Question Badges */}
            <div className="grid grid-cols-5 gap-2">
              {quiz.questions.map((q: any, idx: number) => {
                const isCurrent = idx === currentIndex;
                const isAnswered = userAnswers[q.questionId] !== null && userAnswers[q.questionId] !== undefined;
                const isMarked = Boolean(markedMap[q.questionId]);

                let badgeStyle = 'bg-[#13162b] text-slate-400 border-purple-500/10';
                if (isCurrent) {
                  badgeStyle = 'bg-purple-600 text-white border-purple-400 ring-2 ring-purple-400/50';
                } else if (isMarked) {
                  badgeStyle = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
                } else if (isAnswered) {
                  badgeStyle = 'bg-purple-950/60 text-purple-300 border-purple-500/40';
                }

                return (
                  <button
                    key={q.questionId}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-9 rounded-lg border font-bold text-xs flex items-center justify-center transition-all ${badgeStyle}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="space-y-2 text-[11px] text-slate-400 pt-2 border-t border-purple-500/10">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-purple-950/60 border border-purple-500/40 inline-block"></span>
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-amber-500/20 border border-amber-500/40 inline-block"></span>
                <span>Marked for Review</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-[#13162b] border border-purple-500/10 inline-block"></span>
                <span>Unanswered</span>
              </div>
            </div>

            <button
              onClick={handleSubmitQuiz}
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-glow-purple flex items-center justify-center gap-2 mt-4"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Submitting...' : 'Finish & Submit'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
