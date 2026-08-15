import React, { useState } from 'react';
import { User as UserIcon, Mail, Shield, Flame, Check, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface ProfileProps {
  onNavigate: (path: string) => void;
}

export const Profile: React.FC<ProfileProps> = ({ onNavigate }) => {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      await updateProfile(name, avatar);
      setMsg('Profile updated successfully!');
    } catch (err: any) {
      setMsg('Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div className="p-8 text-center text-slate-400">Please log in to view profile.</div>;
  }

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-8 font-sans">
      <div className="border-b border-purple-500/10 pb-6">
        <h1 className="text-3xl font-black text-white">Developer Profile</h1>
        <p className="text-sm text-slate-400 mt-1">Manage your account identity and avatar.</p>
      </div>

      {msg && (
        <div className="p-4 rounded-xl bg-purple-950/40 border border-purple-500/30 text-purple-300 text-xs flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{msg}</span>
        </div>
      )}

      <div className="p-8 rounded-2xl glass-card border border-purple-500/20 space-y-6">
        <div className="flex items-center space-x-4">
          <img
            src={avatar || user.avatar || `https://api.dicebear.com/7.x/identicon/svg?seed=${user.name}`}
            alt={user.name}
            className="w-16 h-16 rounded-full border-2 border-purple-500/50 object-cover"
          />
          <div>
            <h3 className="text-xl font-bold text-white">{user.name}</h3>
            <p className="text-xs text-slate-400">{user.email} • Role: <span className="text-purple-400 font-bold uppercase">{user.role}</span></p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-slate-300 mb-1 block">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#0d0f1f] border border-purple-500/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="font-semibold text-slate-300 mb-1 block">Avatar URL</label>
            <input
              type="text"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              placeholder="https://..."
              className="w-full bg-[#0d0f1f] border border-purple-500/10 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-glow-purple"
          >
            {loading ? 'Saving...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};
