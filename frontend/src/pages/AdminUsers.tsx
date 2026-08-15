import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Search, 
  ShieldAlert, 
  UserCheck, 
  UserX, 
  Eye, 
  Trash2, 
  Flame, 
  X,
  AlertCircle,
  Clock
} from 'lucide-react';
import api from '../api/client';

interface AdminUsersProps {
  onNavigate: (path: string) => void;
}

export const AdminUsers: React.FC<AdminUsersProps> = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Selected User Modal state
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [userDetail, setUserDetail] = useState<any>(null);
  const [modalLoading, setModalLoading] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/users');
      setUsers(res.data.users || []);
    } catch (err) {
      console.error('Error fetching admin users list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleOpenDetail = async (id: string) => {
    setSelectedUserId(id);
    setModalLoading(true);
    try {
      const res = await api.get(`/admin/users/${id}`);
      setUserDetail(res.data);
    } catch (err) {
      console.error('Error fetching user detail:', err);
    } finally {
      setModalLoading(false);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'active' ? 'deactivated' : 'active';
    try {
      await api.put(`/admin/users/${id}/status`, { status: nextStatus });
      fetchUsers();
      if (selectedUserId === id) {
        handleOpenDetail(id);
      }
    } catch (err) {
      console.error('Failed to change user status:', err);
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      fetchUsers();
      if (selectedUserId === id) {
        setSelectedUserId(null);
      }
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to delete user.');
    }
  };

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-purple-500/10 pb-6">
        <div>
          <div className="text-xs text-slate-400 mb-1">Admin › Members</div>
          <h1 className="text-3xl font-black text-white flex items-center gap-2">
            Admin <span className="text-purple-400">Members</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Real registered platform users, roles, streaks, and quiz attempt history.
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="p-4 rounded-2xl glass-card border border-purple-500/10">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search member by name or email..."
            className="w-full bg-[#0d0f1f] border border-purple-500/10 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500/50"
          />
        </div>
      </div>

      {/* Members Table */}
      <div className="p-6 rounded-2xl glass-card border border-purple-500/10 overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-slate-400 font-medium">Fetching registered members from MongoDB...</div>
        ) : filteredUsers.length > 0 ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-purple-500/10 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3 px-4">Member</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Streak</th>
                <th className="py-3 px-4">Quizzes</th>
                <th className="py-3 px-4">Avg Score</th>
                <th className="py-3 px-4">Registered</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-purple-500/10 text-sm">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-[#13172e] transition-colors">
                  <td className="py-4 px-4 flex items-center space-x-3">
                    <img
                      src={u.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${u.name}`}
                      alt={u.name}
                      className="w-9 h-9 rounded-full border border-purple-500/30 object-cover"
                    />
                    <div>
                      <h4 className="font-bold text-white text-sm">{u.name}</h4>
                      <span className="text-xs text-slate-400">{u.email}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`inline-block px-2.5 py-0.5 text-xs font-bold rounded-md uppercase tracking-wider ${
                      u.role === 'admin' ? 'bg-purple-950/80 text-purple-300 border border-purple-500/40' : 'bg-slate-800 text-slate-300'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`inline-block px-2.5 py-0.5 text-[11px] font-bold rounded-md ${
                      u.status === 'active' ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30' : 'bg-rose-950/60 text-rose-400 border border-rose-500/30'
                    }`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="py-4 px-4 font-bold text-amber-400 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{u.streak}</span>
                  </td>
                  <td className="py-4 px-4 font-extrabold text-white">{u.totalQuizzes}</td>
                  <td className="py-4 px-4 font-bold text-purple-300">{u.totalQuizzes > 0 ? `${u.averageScore}%` : '—'}</td>
                  <td className="py-4 px-4 text-xs text-slate-400">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => handleOpenDetail(u.id)}
                        className="p-1.5 rounded-lg bg-[#13162b] border border-purple-500/10 text-slate-300 hover:text-purple-400"
                        title="Inspect User Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(u.id, u.status)}
                        className="p-1.5 rounded-lg bg-[#13162b] border border-purple-500/10 text-slate-300 hover:text-amber-400"
                        title={u.status === 'active' ? 'Deactivate User' : 'Activate User'}
                      >
                        {u.status === 'active' ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="p-1.5 rounded-lg bg-[#13162b] border border-purple-500/10 text-slate-300 hover:text-rose-400"
                        title="Delete User"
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
          <div className="py-8 text-center text-slate-400">No members found matching search.</div>
        )}
      </div>

      {/* Member Detail Inspector Modal */}
      {selectedUserId && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0f1f] border border-purple-500/30 rounded-2xl max-w-3xl w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-purple-500/10 pb-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span>Member Inspector</span>
              </h3>
              <button onClick={() => setSelectedUserId(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalLoading || !userDetail ? (
              <div className="p-8 text-center text-slate-400">Loading user profile & attempt statistics...</div>
            ) : (
              <div className="space-y-6">
                {/* User Profile Header */}
                <div className="flex items-center space-x-4 p-4 rounded-xl bg-[#13162b] border border-purple-500/10">
                  <img
                    src={userDetail.user.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${userDetail.user.name}`}
                    alt={userDetail.user.name}
                    className="w-12 h-12 rounded-full border border-purple-500/30"
                  />
                  <div>
                    <h4 className="text-lg font-bold text-white">{userDetail.user.name}</h4>
                    <p className="text-xs text-slate-400">{userDetail.user.email} • Role: <span className="text-purple-300 font-bold uppercase">{userDetail.user.role}</span></p>
                  </div>
                </div>

                {/* Stats Breakdown */}
                <div className="grid grid-cols-4 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-[#13162b] border border-purple-500/10">
                    <span className="text-[11px] text-slate-400 block">Total Quizzes</span>
                    <span className="text-xl font-black text-white">{userDetail.stats.totalQuizzes}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#13162b] border border-purple-500/10">
                    <span className="text-[11px] text-slate-400 block">Average Score</span>
                    <span className="text-xl font-black text-purple-400">{userDetail.stats.averageScore}%</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#13162b] border border-purple-500/10">
                    <span className="text-[11px] text-slate-400 block">Best Score</span>
                    <span className="text-xl font-black text-emerald-400">{userDetail.stats.bestScore}%</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#13162b] border border-purple-500/10">
                    <span className="text-[11px] text-slate-400 block">Streak</span>
                    <span className="text-xl font-black text-amber-400">{userDetail.user.streak} Days</span>
                  </div>
                </div>

                {/* Quiz History List */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Attempt History</h4>
                  {userDetail.quizHistory.length > 0 ? (
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {userDetail.quizHistory.map((q: any) => (
                        <div key={q.quizId} className="p-3 rounded-xl bg-[#13162b] border border-purple-500/10 flex items-center justify-between text-xs">
                          <div>
                            <span className="font-bold text-white">{q.language}</span> ({q.difficulty})
                            <span className="text-slate-500 block text-[10px]">{new Date(q.completedAt).toLocaleString()}</span>
                          </div>
                          <span className="font-black text-purple-300 text-sm">
                            {q.score}/{q.totalQuestions} ({q.percentage}%)
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">No completed quizzes yet for this member.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
