import React from 'react';
import { 
  Code2, 
  Sparkles, 
  ArrowRight, 
  Zap, 
  Clock, 
  BarChart2, 
  CheckCircle2, 
  ShieldCheck 
} from 'lucide-react';
import { Footer } from '../components/layout/Footer';

interface LandingProps {
  onNavigate: (path: string) => void;
}

export const Landing: React.FC<LandingProps> = ({ onNavigate }) => {
  const languages = [
    { name: 'Python', icon: '🐍', count: '1,280+ Qs', color: 'border-yellow-500/20 bg-yellow-950/10' },
    { name: 'JavaScript', icon: '🟨', count: '1,500+ Qs', color: 'border-amber-500/20 bg-amber-950/10' },
    { name: 'Java', icon: '☕', count: '950+ Qs', color: 'border-red-500/20 bg-red-950/10' },
    { name: 'SQL', icon: '🛢️', count: '800+ Qs', color: 'border-blue-500/20 bg-blue-950/10' },
    { name: 'C++', icon: '⚡', count: '1,100+ Qs', color: 'border-indigo-500/20 bg-indigo-950/10' },
    { name: 'React', icon: '⚛️', count: '750+ Qs', color: 'border-cyan-500/20 bg-cyan-950/10' },
    { name: 'Node.js', icon: '🟢', count: '650+ Qs', color: 'border-emerald-500/20 bg-emerald-950/10' },
    { name: 'C#', icon: '🔷', count: '600+ Qs', color: 'border-purple-500/20 bg-purple-950/10' },
  ];

  return (
    <div className="min-h-screen bg-[#070913] text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <header className="h-20 border-b border-purple-500/10 px-8 flex items-center justify-between max-w-7xl w-full mx-auto">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onNavigate('/')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center shadow-glow-purple">
            <Code2 className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-black text-white tracking-tight">
            CodeQuiz <span className="text-purple-400">Pro</span>
          </span>
        </div>

        <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-300">
          <button onClick={() => onNavigate('/practice')} className="hover:text-purple-400 transition-colors">Explore</button>
          <button onClick={() => onNavigate('/practice')} className="hover:text-purple-400 transition-colors">Practice</button>
          <button onClick={() => onNavigate('/dashboard')} className="hover:text-purple-400 transition-colors">Dashboard</button>
          <button onClick={() => onNavigate('/admin/questions')} className="hover:text-purple-400 transition-colors">Question Bank</button>
        </nav>

        <div className="flex items-center space-x-4">
          <button
            onClick={() => onNavigate('/login')}
            className="text-sm font-semibold text-slate-300 hover:text-white px-3 py-2 transition-colors"
          >
            Log In
          </button>
          <button
            onClick={() => onNavigate('/practice')}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-sm shadow-glow-purple transition-all transform hover:-translate-y-0.5"
          >
            Start Quiz →
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-16 flex flex-col items-center text-center space-y-12">
        {/* Version Badge */}
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-purple-900/30 border border-purple-500/30 text-purple-300 text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping"></span>
          <span>v2.0 Now Live</span>
        </div>

        {/* Hero Title */}
        <div className="space-y-6 max-w-4xl">
          <h1 className="text-5xl md:text-7xl font-black text-white tracking-tight leading-tight">
            Master Programming Through <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-400 to-cyan-400">
              Smart Practice
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Challenge yourself with programming MCQs across multiple languages and difficulty levels. Build confidence for interviews and certifications.
          </p>
        </div>

        {/* Hero CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
          <button
            onClick={() => onNavigate('/practice')}
            className="px-8 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-base shadow-glow-purple flex items-center space-x-3 transition-all transform hover:-translate-y-0.5"
          >
            <span>Start Quiz</span>
            <ArrowRight className="w-5 h-5" />
          </button>
          <button
            onClick={() => onNavigate('/practice')}
            className="px-8 py-4 rounded-xl bg-[#13162b] border border-purple-500/20 hover:border-purple-500/50 text-slate-200 font-bold text-base transition-all"
          >
            Explore Languages
          </button>
        </div>

        {/* Social Proof */}
        <div className="flex items-center space-x-3 pt-4 text-xs text-slate-400">
          <div className="flex -space-x-2">
            <img className="w-8 h-8 rounded-full border-2 border-[#070913]" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100" alt="Dev" />
            <img className="w-8 h-8 rounded-full border-2 border-[#070913]" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100" alt="Dev" />
            <img className="w-8 h-8 rounded-full border-2 border-[#070913]" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100" alt="Dev" />
          </div>
          <span>Trusted by 50,000+ developers worldwide</span>
        </div>

        {/* Feature Cards Grid */}
        <div className="w-full pt-16 space-y-6">
          <div className="text-center space-y-2">
            <span className="text-purple-400 font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Precision Engineered Learning
            </span>
            <h2 className="text-3xl font-extrabold text-white">Why Engineers Choose CodeQuiz Pro</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left pt-4">
            <div className="p-6 rounded-2xl glass-card glass-card-hover space-y-4">
              <div className="w-12 h-12 rounded-xl bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Adaptive Difficulty</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Questions automatically scale from Easy to Hard based on your performance, ensuring optimal learning flow without frustration.
              </p>
            </div>

            <div className="p-6 rounded-2xl glass-card glass-card-hover space-y-4">
              <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Timed Quizzes</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Simulate real interview pressure with customizable time limits per question or per assessment session.
              </p>
            </div>

            <div className="p-6 rounded-2xl glass-card glass-card-hover space-y-4">
              <div className="w-12 h-12 rounded-xl bg-cyan-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <BarChart2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Deep Analytics</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Identify knowledge gaps instantly with detailed post-quiz breakdowns and historical performance tracking.
              </p>
            </div>
          </div>
        </div>

        {/* Supported Languages Section */}
        <div className="w-full pt-16 space-y-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="text-left">
              <h2 className="text-3xl font-extrabold text-white">15+ Supported Languages</h2>
              <p className="text-sm text-slate-400 mt-1">Dive deep into the syntax and semantics of your preferred stack.</p>
            </div>
            <button 
              onClick={() => onNavigate('/practice')}
              className="mt-4 md:mt-0 text-sm font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1"
            >
              View All Languages →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {languages.map((lang) => (
              <div
                key={lang.name}
                onClick={() => onNavigate('/practice')}
                className={`p-4 rounded-xl border ${lang.color} flex items-center space-x-3 cursor-pointer hover:scale-105 transition-all`}
              >
                <span className="text-2xl">{lang.icon}</span>
                <div className="text-left">
                  <h4 className="text-sm font-bold text-white">{lang.name}</h4>
                  <span className="text-xs text-slate-400">{lang.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
