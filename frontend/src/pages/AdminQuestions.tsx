import React, { useEffect, useState } from 'react';
import { 
  Database, 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  CheckCircle2, 
  XCircle, 
  Trash2, 
  Edit3, 
  Upload, 
  Globe,
  X,
  Code2,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import api from '../api/client';

interface AdminQuestionsProps {
  onNavigate: (path: string) => void;
}

export const AdminQuestions: React.FC<AdminQuestionsProps> = () => {
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [languageFilter, setLanguageFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');

  // Add / Edit Modal state
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const [formLang, setFormLang] = useState('JavaScript');
  const [formDiff, setFormDiff] = useState('Medium');
  const [formTopic, setFormTopic] = useState('General');
  const [formQuestion, setFormQuestion] = useState('');
  const [formOptionA, setFormOptionA] = useState('');
  const [formOptionB, setFormOptionB] = useState('');
  const [formOptionC, setFormOptionC] = useState('');
  const [formOptionD, setFormOptionD] = useState('');
  const [formCorrect, setFormCorrect] = useState<number>(0);
  const [formExplanation, setFormExplanation] = useState('');
  const [formCode, setFormCode] = useState('');

  // Bulk Import Modal state
  const [showImportModal, setShowImportModal] = useState(false);
  const [importJson, setImportJson] = useState('');

  // External API Fetch Modal state
  const [showApiModal, setShowApiModal] = useState(false);
  const [apiUrl, setApiUrl] = useState('https://opentdb.com/api.php?amount=10&category=18&type=multiple');
  const [apiDefaultLang, setApiDefaultLang] = useState('JavaScript');
  const [apiDefaultDiff, setApiDefaultDiff] = useState('Medium');
  const [apiFetching, setApiFetching] = useState(false);
  const [apiSuccessMsg, setApiSuccessMsg] = useState<string | null>(null);

  const [formError, setFormError] = useState<string | null>(null);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const res = await api.get('/questions', {
        params: {
          language: languageFilter,
          difficulty: difficultyFilter,
          search,
          active: 'All',
        },
      });
      setQuestions(res.data.questions || []);
    } catch (err) {
      console.error('Error fetching questions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [languageFilter, difficultyFilter, search]);

  const handleOpenAddModal = () => {
    setEditId(null);
    setFormLang('JavaScript');
    setFormDiff('Medium');
    setFormTopic('General');
    setFormQuestion('');
    setFormOptionA('');
    setFormOptionB('');
    setFormOptionC('');
    setFormOptionD('');
    setFormCorrect(0);
    setFormExplanation('');
    setFormCode('');
    setFormError(null);
    setShowModal(true);
  };

  const handleOpenEditModal = (q: any) => {
    setEditId(q._id);
    setFormLang(q.language);
    setFormDiff(q.difficulty);
    setFormTopic(q.topic || 'General');
    setFormQuestion(q.question);
    setFormOptionA(q.options[0] || '');
    setFormOptionB(q.options[1] || '');
    setFormOptionC(q.options[2] || '');
    setFormOptionD(q.options[3] || '');
    setFormCorrect(q.correctAnswer || 0);
    setFormExplanation(q.explanation);
    setFormCode(q.code || '');
    setFormError(null);
    setShowModal(true);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const options = [formOptionA, formOptionB, formOptionC, formOptionD].filter((opt) => opt.trim() !== '');

    if (!formQuestion.trim() || options.length < 2 || !formExplanation.trim()) {
      setFormError('Question text, at least 2 options, and explanation are required.');
      return;
    }

    try {
      const payload = {
        language: formLang,
        difficulty: formDiff,
        topic: formTopic,
        question: formQuestion,
        options,
        correctAnswer: Number(formCorrect),
        explanation: formExplanation,
        code: formCode,
      };

      if (editId) {
        await api.put(`/questions/${editId}`, payload);
      } else {
        await api.post('/questions', payload);
      }

      setShowModal(false);
      fetchQuestions();
    } catch (err: any) {
      setFormError(err.response?.data?.error || 'Failed to save question.');
    }
  };

  const handleToggleActive = async (id: string) => {
    try {
      await api.patch(`/questions/${id}/toggle`);
      fetchQuestions();
    } catch (err) {
      console.error('Failed to toggle question status:', err);
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;
    try {
      await api.delete(`/questions/${id}`);
      fetchQuestions();
    } catch (err) {
      console.error('Failed to delete question:', err);
    }
  };

  const handleImportJson = async () => {
    setFormError(null);
    try {
      const parsed = JSON.parse(importJson);
      if (!Array.isArray(parsed)) {
        setFormError('Import data must be a JSON array of question objects.');
        return;
      }
      await api.post('/questions/import', { items: parsed });
      setShowImportModal(false);
      setImportJson('');
      fetchQuestions();
    } catch (err: any) {
      setFormError(err.response?.data?.error || 'Invalid JSON format or server rejection.');
    }
  };

  const handleFetchExternalApi = async () => {
    setFormError(null);
    setApiSuccessMsg(null);
    setApiFetching(true);

    try {
      const res = await api.post('/questions/fetch-external', {
        url: apiUrl,
        defaultLanguage: apiDefaultLang,
        defaultDifficulty: apiDefaultDiff,
      });

      setApiSuccessMsg(res.data.message || 'Questions successfully imported from API link!');
      fetchQuestions();
    } catch (err: any) {
      setFormError(err.response?.data?.error || 'Failed to fetch questions from external URL.');
    } finally {
      setApiFetching(false);
    }
  };

  const languages = ['All', 'JavaScript', 'Python', 'React', 'Java', 'SQL', 'C++', 'Node.js', 'HTML', 'CSS', 'PHP', 'C#', 'C'];
  const difficulties = ['All', 'Easy', 'Medium', 'Hard'];

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-purple-500/10 pb-6">
        <div>
          <div className="text-xs text-slate-400 mb-1">Dashboard › Question Bank</div>
          <h1 className="text-3xl font-black text-white flex items-center gap-2">
            Question <span className="text-purple-400">Bank</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Manage, edit, and organize all quiz questions stored in MongoDB.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => { setShowApiModal(true); setFormError(null); setApiSuccessMsg(null); }}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold flex items-center gap-2 shadow-sm"
          >
            <Globe className="w-4 h-4" />
            <span>Fetch from API / URL</span>
          </button>

          <button
            onClick={() => { setShowImportModal(true); setFormError(null); }}
            className="px-4 py-2.5 rounded-xl bg-[#13162b] border border-purple-500/20 text-purple-300 hover:text-white text-xs font-bold flex items-center gap-2"
          >
            <Upload className="w-4 h-4" />
            <span>Import JSON</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-glow-purple flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Question</span>
          </button>
        </div>
      </div>

      {/* Search & Filters Row */}
      <div className="p-4 rounded-2xl glass-card border border-purple-500/10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions..."
            className="w-full bg-[#0d0f1f] border border-purple-500/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500/50"
          />
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <span>Language:</span>
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="bg-[#0d0f1f] border border-purple-500/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
            >
              {languages.map((l) => (
                <option key={l} value={l} className="bg-[#0d0f1f]">{l}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <span>Difficulty:</span>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="bg-[#0d0f1f] border border-purple-500/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-500"
            >
              {difficulties.map((d) => (
                <option key={d} value={d} className="bg-[#0d0f1f]">{d}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table View */}
      <div className="p-6 rounded-2xl glass-card border border-purple-500/10 overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-slate-400 font-medium">Querying MongoDB Question Bank...</div>
        ) : questions.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-purple-500/10 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4 w-8"><input type="checkbox" className="rounded bg-[#0d0f1f]" /></th>
                <th className="py-3 px-4">Question Text</th>
                <th className="py-3 px-4">Language</th>
                <th className="py-3 px-4">Difficulty</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Last Modified</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-500/10 text-sm">
              {questions.map((q) => (
                <tr key={q._id} className="hover:bg-[#13172e] transition-colors">
                  <td className="py-4 px-4"><input type="checkbox" className="rounded bg-[#0d0f1f]" /></td>
                  <td className="py-4 px-4 max-w-md">
                    <p className="font-semibold text-white truncate">{q.question}</p>
                    <span className="text-[11px] text-slate-500">ID: QZ-{q._id.slice(-6).toUpperCase()}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-purple-950/40 border border-purple-500/20 text-xs font-bold text-purple-300">
                      <span>{q.language}</span>
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`inline-flex items-center space-x-1.5 text-xs font-bold ${
                      q.difficulty === 'Hard' ? 'text-rose-400' :
                      q.difficulty === 'Medium' ? 'text-purple-400' : 'text-emerald-400'
                    }`}>
                      <span className={`w-2 h-2 rounded-full ${
                        q.difficulty === 'Hard' ? 'bg-rose-500' :
                        q.difficulty === 'Medium' ? 'bg-purple-500' : 'bg-emerald-500'
                      }`}></span>
                      <span>{q.difficulty}</span>
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded ${
                      q.source === 'external' ? 'bg-cyan-950/60 text-cyan-400 border border-cyan-500/30' : 'bg-slate-800 text-slate-300'
                    }`}>
                      {q.source || 'admin'}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <button
                      onClick={() => handleToggleActive(q._id)}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        q.active ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {q.active ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td className="py-4 px-4 text-xs text-slate-400">
                    {new Date(q.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => handleOpenEditModal(q)}
                        className="p-1.5 rounded-lg bg-[#13162b] border border-purple-500/10 text-slate-300 hover:text-purple-400"
                        title="Edit Question"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteQuestion(q._id)}
                        className="p-1.5 rounded-lg bg-[#13162b] border border-purple-500/10 text-slate-300 hover:text-rose-400"
                        title="Delete Question"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="py-12 text-center text-slate-400 space-y-2">
            <AlertCircle className="w-8 h-8 text-slate-500 mx-auto" />
            <p>No matching questions found in database.</p>
          </div>
        )}
      </div>

      {/* Fetch External API / URL Modal */}
      {showApiModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0f1f] border border-purple-500/30 rounded-2xl max-w-xl w-full p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-purple-500/10 pb-4">
              <div className="flex items-center space-x-2">
                <Globe className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-bold text-white">Fetch Questions from External API / URL</h3>
              </div>
              <button onClick={() => setShowApiModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {apiSuccessMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{apiSuccessMsg}</span>
              </div>
            )}

            <div className="space-y-4 text-xs">
              {/* Presets */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-300 block">Quick Preset APIs</label>
                <div className="flex gap-2">
                  <button
                    onClick={() => setApiUrl('https://opentdb.com/api.php?amount=10&category=18&type=multiple')}
                    className="px-3 py-1.5 rounded-lg bg-[#13162b] border border-purple-500/20 text-purple-300 hover:text-white"
                  >
                    Open Trivia DB (Computer Science)
                  </button>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-300 mb-1 block">API / Web JSON URL</label>
                <input
                  type="text"
                  required
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  placeholder="https://opentdb.com/api.php?amount=10&category=18..."
                  className="w-full bg-[#13162b] border border-purple-500/20 rounded-xl p-3 text-white text-xs font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold text-slate-300 mb-1 block">Target Language Fallback</label>
                  <select
                    value={apiDefaultLang}
                    onChange={(e) => setApiDefaultLang(e.target.value)}
                    className="w-full bg-[#13162b] border border-purple-500/20 rounded-xl p-2.5 text-white"
                  >
                    {languages.filter((l) => l !== 'All').map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-300 mb-1 block">Difficulty Fallback</label>
                  <select
                    value={apiDefaultDiff}
                    onChange={(e) => setApiDefaultDiff(e.target.value)}
                    className="w-full bg-[#13162b] border border-purple-500/20 rounded-xl p-2.5 text-white"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <p className="text-[11px] text-slate-400">
                • Automatically normalizes, validates, and stores fetched questions directly into MongoDB.
              </p>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-purple-500/10">
              <button
                type="button"
                onClick={() => setShowApiModal(false)}
                className="px-4 py-2 rounded-xl bg-[#13162b] border border-purple-500/10 text-slate-300 font-bold text-xs"
              >
                Close
              </button>
              <button
                onClick={handleFetchExternalApi}
                disabled={apiFetching}
                className="px-6 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-xs shadow-sm flex items-center gap-2 disabled:opacity-50"
              >
                <Globe className="w-4 h-4" />
                <span>{apiFetching ? 'Fetching & Saving...' : 'Fetch & Save to MongoDB'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Question Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0f1f] border border-purple-500/30 rounded-2xl max-w-2xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-purple-500/10 pb-4">
              <h3 className="text-xl font-bold text-white">
                {editId ? 'Edit Question' : 'Add New Question'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveQuestion} className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="font-semibold text-slate-300 mb-1 block">Language</label>
                  <select
                    value={formLang}
                    onChange={(e) => setFormLang(e.target.value)}
                    className="w-full bg-[#13162b] border border-purple-500/20 rounded-xl p-2.5 text-white"
                  >
                    {languages.filter((l) => l !== 'All').map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-300 mb-1 block">Difficulty</label>
                  <select
                    value={formDiff}
                    onChange={(e) => setFormDiff(e.target.value)}
                    className="w-full bg-[#13162b] border border-purple-500/20 rounded-xl p-2.5 text-white"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-300 mb-1 block">Topic</label>
                  <input
                    type="text"
                    value={formTopic}
                    onChange={(e) => setFormTopic(e.target.value)}
                    placeholder="e.g. Arrays, Closures"
                    className="w-full bg-[#13162b] border border-purple-500/20 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-300 mb-1 block">Question Text</label>
                <textarea
                  required
                  rows={3}
                  value={formQuestion}
                  onChange={(e) => setFormQuestion(e.target.value)}
                  placeholder="Enter the question text..."
                  className="w-full bg-[#13162b] border border-purple-500/20 rounded-xl p-3 text-white"
                ></textarea>
              </div>

              <div>
                <label className="font-semibold text-slate-300 mb-1 block">Optional Code Snippet</label>
                <textarea
                  rows={3}
                  value={formCode}
                  onChange={(e) => setFormCode(e.target.value)}
                  placeholder="const x = 10; ..."
                  className="w-full bg-[#13162b] border border-purple-500/20 rounded-xl p-3 text-purple-200 font-mono"
                ></textarea>
              </div>

              <div className="space-y-2">
                <label className="font-semibold text-slate-300 block">Options</label>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={formOptionA}
                    onChange={(e) => setFormOptionA(e.target.value)}
                    placeholder="Option A"
                    className="bg-[#13162b] border border-purple-500/20 rounded-xl p-2.5 text-white"
                  />
                  <input
                    type="text"
                    required
                    value={formOptionB}
                    onChange={(e) => setFormOptionB(e.target.value)}
                    placeholder="Option B"
                    className="bg-[#13162b] border border-purple-500/20 rounded-xl p-2.5 text-white"
                  />
                  <input
                    type="text"
                    value={formOptionC}
                    onChange={(e) => setFormOptionC(e.target.value)}
                    placeholder="Option C"
                    className="bg-[#13162b] border border-purple-500/20 rounded-xl p-2.5 text-white"
                  />
                  <input
                    type="text"
                    value={formOptionD}
                    onChange={(e) => setFormOptionD(e.target.value)}
                    placeholder="Option D"
                    className="bg-[#13162b] border border-purple-500/20 rounded-xl p-2.5 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-300 mb-1 block">Correct Answer Index</label>
                <select
                  value={formCorrect}
                  onChange={(e) => setFormCorrect(Number(e.target.value))}
                  className="w-full bg-[#13162b] border border-purple-500/20 rounded-xl p-2.5 text-white"
                >
                  <option value={0}>Option A (Index 0)</option>
                  <option value={1}>Option B (Index 1)</option>
                  <option value={2}>Option C (Index 2)</option>
                  <option value={3}>Option D (Index 3)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-300 mb-1 block">Explanation</label>
                <textarea
                  required
                  rows={3}
                  value={formExplanation}
                  onChange={(e) => setFormExplanation(e.target.value)}
                  placeholder="Explain why this answer is correct..."
                  className="w-full bg-[#13162b] border border-purple-500/20 rounded-xl p-3 text-white"
                ></textarea>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-purple-500/10">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#13162b] border border-purple-500/10 text-slate-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold shadow-glow-purple"
                >
                  Save Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0f1f] border border-purple-500/30 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-purple-500/10 pb-3">
              <h3 className="text-lg font-bold text-white">Import Questions (JSON)</h3>
              <button onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs">
                {formError}
              </div>
            )}

            <textarea
              rows={10}
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
              placeholder='[\n  {\n    "language": "JavaScript",\n    "difficulty": "Easy",\n    "question": "...",\n    "options": ["A","B"],\n    "correctAnswer": 0,\n    "explanation": "..."\n  }\n]'
              className="w-full bg-[#13162b] border border-purple-500/20 rounded-xl p-3 text-xs text-purple-200 font-mono"
            ></textarea>

            <div className="flex justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="px-4 py-2 rounded-xl bg-[#13162b] border border-purple-500/10 text-slate-300 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleImportJson}
                className="px-5 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold shadow-glow-purple"
              >
                Import
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
