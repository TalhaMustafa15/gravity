import React, { useEffect, useState } from 'react';
import { 
  Clock, 
  Search, 
  Filter, 
  Eye, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Play
} from 'lucide-react';
import api from '../api/client';

interface HistoryProps {
  onNavigate: (path: string) => void;
}

export const History: React.FC<HistoryProps> = ({ onNavigate }) => {
  const [attempts, setAttempts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [languageFilter, setLanguageFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await api.get('/quizzes/history', {
        params: {
          language: languageFilter,
          difficulty: difficultyFilter,
          search,
        },
      });
      setAttempts(res.data.history || []);
    } catch (err) {
      console.error('Error fetching quiz history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [languageFilter, difficultyFilter, search]);

  const languages = ['All', 'JavaScript', 'Python', 'React', 'Java', 'SQL', 'C++', 'Node.js', 'HTML', 'CSS', 'PHP', 'C#', 'C'];
  const difficulties = ['All', 'Easy', 'Medium', 'Hard'];

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-purple-500/10 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-2">
            Quiz <span className="text-purple-400">History</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Review past assessment attempts, scores, and detailed answer explanations stored in database.
          </p>
        </div>

        <button
          onClick={() => onNavigate('/practice')}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-glow-purple flex items-center gap-2"
        >
          <Play className="w-4 h-4" />
          <span>New Quiz</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="p-4 rounded-2xl glass-card border border-purple-500/10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search language or difficulty..."
            className="w-full bg-[#0d0f1f] border border-purple-500/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500/50"
          />
        </div>

        <div className="flex items-center space-x-3 w-full md:w-auto">
          <select
            value={languageFilter}
            onChange={(e) => setLanguageFilter(e.target.value)}
            className="bg-[#0d0f1f] border border-purple-500/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
          >
            {languages.map((l) => (
              <option key={l} value={l} className="bg-[#0d0f1f]">{l === 'All' ? 'All Languages' : l}</option>
            ))}
          </select>

          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="bg-[#0d0f1f] border border-purple-500/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
          >
            {difficulties.map((d) => (
              <option key={d} value={d} className="bg-[#0d0f1f]">{d === 'All' ? 'All Difficulties' : d}</option>
            ))}
          </select>
        </div>
      </div>

      {/* History Table */}
      <div className="p-6 rounded-2xl glass-card border border-purple-500/10 overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-slate-400">Loading history records...</div>
        ) : attempts.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-purple-500/10 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Language</th>
                <th className="py-3 px-4">Difficulty</th>
                <th className="py-3 px-4">Score</th>
                <th className="py-3 px-4">Percentage</th>
                <th className="py-3 px-4">Questions</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-500/10 text-sm">
              {attempts.map((item) => (
                <tr key={item.quizId} className="hover:bg-[#13172e] transition-colors">
                  <td className="py-4 px-4 font-bold text-white flex items-center space-x-2">
                    <span className="w-8 h-8 rounded-lg bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-xs font-bold text-purple-300">
                      {item.language.slice(0, 2).toUpperCase()}
                    </span>
                    <span>{item.language}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-md uppercase tracking-wider ${
                      item.difficulty === 'Hard' ? 'bg-rose-950/60 text-rose-400 border border-rose-500/30' :
                      item.difficulty === 'Medium' ? 'bg-purple-950/60 text-purple-400 border border-purple-500/30' :
                      'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30'
                    }`}>
                      {item.difficulty}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-extrabold text-purple-300">
                    {item.score} / {item.totalQuestions}
                  </td>
                  <td className="py-4 px-4">
                    <span className={`font-black ${item.percentage >= 70 ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {item.percentage}%
                    </span>
                  </td>
                  <td className="py-4 px-4 text-slate-300">{item.totalQuestions} Qs</td>
                  <td className="py-4 px-4 text-slate-400 text-xs">
                    {new Date(item.completedAt).toLocaleString()}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => onNavigate(`/review/${item.quizId}`)}
                      className="px-3 py-1.5 rounded-lg bg-purple-600/20 border border-purple-500/30 text-purple-300 hover:text-white hover:bg-purple-600 text-xs font-semibold transition-all inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Review</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="py-12 text-center space-y-3">
            <AlertCircle className="w-10 h-10 text-slate-500 mx-auto" />
            <h3 className="text-base font-bold text-white">No Quiz Attempts Found</h3>
            <p className="text-xs text-slate-400">Complete your first quiz to build your history log.</p>
            <button
              onClick={() => onNavigate('/practice')}
              className="px-5 py-2 rounded-xl bg-purple-600 text-white font-bold text-xs shadow-glow-purple"
            >
              Start Practice Quiz
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
