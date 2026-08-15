import React, { useState } from 'react';
import { 
  Code2, 
  Sparkles, 
  Rocket, 
  Check, 
  HelpCircle, 
  Clock, 
  AlertCircle,
  Lightbulb
} from 'lucide-react';
import api from '../api/client';

interface PracticeConfigProps {
  onNavigate: (path: string) => void;
  onStartQuiz: (quizId: string) => void;
}

export const PracticeConfig: React.FC<PracticeConfigProps> = ({ onNavigate, onStartQuiz }) => {
  const [language, setLanguage] = useState<string>('JavaScript');
  const [difficulty, setDifficulty] = useState<string>('Medium');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [timeLimit, setTimeLimit] = useState<number>(15); // in minutes
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const languages = [
    { id: 'JavaScript', name: 'JavaScript', icon: '🟨' },
    { id: 'Python', name: 'Python', icon: '🐍' },
    { id: 'React', name: 'React', icon: '⚛️' },
    { id: 'C++', name: 'C++', icon: '⚡' },
    { id: 'Java', name: 'Java', icon: '☕' },
    { id: 'SQL', name: 'SQL', icon: '🛢️' },
    { id: 'Node.js', name: 'Node.js', icon: '🟢' },
    { id: 'HTML', name: 'HTML', icon: '🌐' },
    { id: 'CSS', name: 'CSS', icon: '🎨' },
    { id: 'PHP', name: 'PHP', icon: '🐘' },
    { id: 'C#', name: 'C#', icon: '🔷' },
    { id: 'C', name: 'C Language', icon: '💻' },
  ];

  const difficulties = [
    { id: 'Easy', label: 'Easy', color: 'border-emerald-500/40 text-emerald-400 bg-emerald-950/20' },
    { id: 'Medium', label: 'Medium', color: 'border-purple-500/40 text-purple-400 bg-purple-950/20' },
    { id: 'Hard', label: 'Hard', color: 'border-rose-500/40 text-rose-400 bg-rose-950/20' },
    { id: 'Mixed', label: 'Mixed', color: 'border-blue-500/40 text-blue-400 bg-blue-950/20' },
  ];

  const questionOptions = [5, 10, 20, 30];
  const timeOptions = [
    { value: 5, label: '5 Minutes' },
    { value: 10, label: '10 Minutes' },
    { value: 15, label: '15 Minutes' },
    { value: 20, label: '20 Minutes' },
    { value: 30, label: '30 Minutes' },
    { value: 0, label: 'No Limit' },
  ];

  const handleStartQuiz = async () => {
    setError(null);
    setLoading(true);

    try {
      const res = await api.post('/quizzes/start', {
        language,
        difficulty,
        questionCount,
        timeLimit,
      });

      const { quizId } = res.data;
      onStartQuiz(quizId);
    } catch (err: any) {
      console.error('Failed to start quiz:', err);
      setError(err.response?.data?.error || 'Could not start quiz for selected configuration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-purple-500/10 pb-6">
        <div>
          <div className="text-xs text-slate-400 mb-1 flex items-center gap-1">
            <span>Dashboard</span> <span>›</span> <span>Practice</span> <span>›</span> <span className="text-purple-400 font-semibold">Configure Quiz</span>
          </div>
          <h1 className="text-3xl font-black text-white flex items-center gap-2">
            Configure Your <span className="text-purple-400">Quiz</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Set your parameters to start a new practice session and test your knowledge.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Configuration Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Form Selection */}
        <div className="lg:col-span-2 space-y-8">
          {/* Step 1: Language / Topic */}
          <div className="p-6 rounded-2xl glass-card border border-purple-500/10 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-7 h-7 rounded-full bg-purple-600/30 border border-purple-500/40 flex items-center justify-center font-bold text-xs text-purple-300">
                1
              </div>
              <h3 className="text-base font-bold text-white">Language / Topic</h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {languages.map((lang) => {
                const isSelected = language === lang.id;
                return (
                  <button
                    key={lang.id}
                    onClick={() => setLanguage(lang.id)}
                    className={`p-3.5 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all relative ${
                      isSelected
                        ? 'bg-purple-600/20 border-purple-500 text-white shadow-glow-purple'
                        : 'bg-[#13162b] border-purple-500/10 text-slate-400 hover:border-purple-500/30 hover:text-white'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-purple-500 flex items-center justify-center text-white">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                    )}
                    <span className="text-2xl">{lang.icon}</span>
                    <span className="text-xs font-bold">{lang.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Difficulty Level */}
          <div className="p-6 rounded-2xl glass-card border border-purple-500/10 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-7 h-7 rounded-full bg-purple-600/30 border border-purple-500/40 flex items-center justify-center font-bold text-xs text-purple-300">
                2
              </div>
              <h3 className="text-base font-bold text-white">Difficulty Level</h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {difficulties.map((diff) => {
                const isSelected = difficulty === diff.id;
                return (
                  <button
                    key={diff.id}
                    onClick={() => setDifficulty(diff.id)}
                    className={`p-3.5 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all relative ${
                      isSelected
                        ? `${diff.color} shadow-sm border-2`
                        : 'bg-[#13162b] border-purple-500/10 text-slate-400 hover:border-purple-500/30 hover:text-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                    <span>{diff.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3 & 4: Question Count & Time Limit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Step 3: Question Count */}
            <div className="p-6 rounded-2xl glass-card border border-purple-500/10 space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-7 h-7 rounded-full bg-purple-600/30 border border-purple-500/40 flex items-center justify-center font-bold text-xs text-purple-300">
                  3
                </div>
                <h3 className="text-base font-bold text-white">Number of Questions</h3>
              </div>

              <div className="space-y-2">
                {questionOptions.map((count) => {
                  const isSelected = questionCount === count;
                  return (
                    <button
                      key={count}
                      onClick={() => setQuestionCount(count)}
                      className={`w-full p-3 rounded-xl border text-xs font-bold flex items-center justify-between transition-all ${
                        isSelected
                          ? 'bg-purple-600/20 border-purple-500 text-purple-300'
                          : 'bg-[#13162b] border-purple-500/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>{count} Questions</span>
                      {isSelected && <Check className="w-4 h-4 text-purple-400" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Time Limit */}
            <div className="p-6 rounded-2xl glass-card border border-purple-500/10 space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-7 h-7 rounded-full bg-purple-600/30 border border-purple-500/40 flex items-center justify-center font-bold text-xs text-purple-300">
                  4
                </div>
                <h3 className="text-base font-bold text-white">Time Limit</h3>
              </div>

              <select
                value={timeLimit}
                onChange={(e) => setTimeLimit(Number(e.target.value))}
                className="w-full bg-[#13162b] border border-purple-500/20 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-purple-500"
              >
                {timeOptions.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-[#0d0f1f]">
                    {opt.label}
                  </option>
                ))}
              </select>

              <div className="p-3 rounded-xl bg-purple-950/20 border border-purple-500/10 text-xs text-slate-400 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Recommended: {Math.max(5, Math.round(questionCount * 0.75))} mins for {questionCount} {difficulty.toLowerCase()} questions.</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Summary Panel (Screenshot #5 Reference) */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl glass-card border border-purple-500/20 space-y-6 sticky top-24">
            <div className="flex items-center space-x-2 border-b border-purple-500/10 pb-4">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <div>
                <h3 className="text-lg font-bold text-white">Summary</h3>
                <p className="text-xs text-slate-400">Review your quiz parameters.</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-purple-500/10">
                <span className="text-slate-400">Language</span>
                <span className="font-bold text-white">{language}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-purple-500/10">
                <span className="text-slate-400">Difficulty</span>
                <span className="font-bold text-purple-400">{difficulty}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-purple-500/10">
                <span className="text-slate-400">Questions</span>
                <span className="font-bold text-white">{questionCount}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-purple-500/10">
                <span className="text-slate-400">Time Limit</span>
                <span className="font-bold text-white">{timeLimit > 0 ? `${timeLimit} Minutes` : 'No Limit'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-purple-500/10">
                <span className="text-slate-400">Total Marks</span>
                <span className="font-bold text-white">{questionCount}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-purple-500/10">
                <span className="text-slate-400">Type</span>
                <span className="font-bold text-purple-300">Practice Quiz</span>
              </div>
            </div>

            <button
              onClick={handleStartQuiz}
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-sm shadow-glow-purple flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
            >
              <Rocket className="w-4 h-4" />
              <span>{loading ? 'Generating Quiz...' : 'Start Quiz'}</span>
            </button>

            <p className="text-[11px] text-center text-slate-500">
              🔒 You can review explanations after submission.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
