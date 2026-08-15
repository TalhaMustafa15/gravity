import React from 'react';
import { Code2, Github, Linkedin, Twitter, Youtube, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-purple-500/10 bg-[#070913] text-slate-400 py-12 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-8">
        {/* Brand info */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center">
              <Code2 className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-white tracking-wide">
              CodeQuiz <span className="text-purple-400">Pro</span>
            </span>
          </div>
          <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
            The most advanced platform to practice programming MCQs and elevate your coding journey with real-time feedback and dynamic skill metrics.
          </p>
          <div className="flex space-x-3 pt-2">
            {[Github, Linkedin, Twitter, Youtube].map((Icon, idx) => (
              <a
                key={idx}
                href="#"
                onClick={(e) => e.preventDefault()}
                className="w-8 h-8 rounded-lg bg-[#13162b] border border-purple-500/10 flex items-center justify-center text-slate-400 hover:text-purple-400 hover:border-purple-500/30 transition-all"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        {/* Platform Links */}
        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Platform</h4>
          <ul className="space-y-2 text-xs">
            <li><a href="/practice" className="hover:text-purple-400 transition-colors">Practice</a></li>
            <li><a href="/analytics" className="hover:text-purple-400 transition-colors">Analytics</a></li>
            <li><a href="/history" className="hover:text-purple-400 transition-colors">History</a></li>
            <li><a href="/admin/questions" className="hover:text-purple-400 transition-colors">Question Bank</a></li>
          </ul>
        </div>

        {/* Resources */}
        <div>
          <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Resources</h4>
          <ul className="space-y-2 text-xs">
            <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-purple-400 transition-colors">Documentation</a></li>
            <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-purple-400 transition-colors">Cheatsheets</a></li>
            <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-purple-400 transition-colors">Developer Roadmap</a></li>
            <li><a href="#" onClick={(e) => e.preventDefault()} className="hover:text-purple-400 transition-colors">API Docs</a></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div className="space-y-3">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Stay in the Loop</h4>
          <p className="text-xs text-slate-400">
            Get the latest updates, new features, and programming tips directly to your inbox.
          </p>
          <div className="flex gap-2">
            <input
              type="email"
              placeholder="Enter your email"
              className="bg-[#13162b] border border-purple-500/10 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500/50 flex-1"
            />
            <button className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium transition-all">
              Join
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto border-t border-purple-500/10 mt-8 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500">
        <p>© 2026 CodeQuiz Pro. All Rights Reserved.</p>
        <p className="flex items-center gap-1 mt-2 md:mt-0">
          Developed by <span className="text-purple-400 font-semibold">Talha Mustafa</span> — Software Engineer
          <Heart className="w-3 h-3 text-rose-500 inline fill-rose-500 ml-1" />
        </p>
      </div>
    </footer>
  );
};
