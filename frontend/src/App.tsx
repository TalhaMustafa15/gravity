import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';

import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { Dashboard } from './pages/Dashboard';
import { PracticeConfig } from './pages/PracticeConfig';
import { QuizEngine } from './pages/QuizEngine';
import { Results } from './pages/Results';
import { Review } from './pages/Review';
import { History } from './pages/History';
import { Analytics } from './pages/Analytics';
import { Profile } from './pages/Profile';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminUsers } from './pages/AdminUsers';
import { AdminQuestions } from './pages/AdminQuestions';

const MainRouter: React.FC = () => {
  const { user, loading } = useAuth();
  const [currentPath, setCurrentPath] = useState<string>(window.location.pathname || '/');

  // Listen for popstate (browser back/forward navigation)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070913] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Handle Public Unauthenticated Routes
  if (currentPath === '/') {
    return <Landing onNavigate={navigate} />;
  }

  if (currentPath === '/login') {
    return <Login onNavigate={navigate} />;
  }

  if (currentPath === '/register') {
    return <Register onNavigate={navigate} />;
  }

  if (currentPath === '/forgot-password' || currentPath.startsWith('/forgot-password')) {
    return <ForgotPassword onNavigate={navigate} />;
  }

  // Protected Route Guard
  if (!user) {
    return <Login onNavigate={navigate} />;
  }

  // Parse Dynamic Routes (e.g. /quiz/123, /results/123, /review/123)
  let content = null;
  let breadcrumbs = ['Dashboard'];

  if (currentPath === '/dashboard') {
    content = <Dashboard onNavigate={navigate} />;
    breadcrumbs = ['Dashboard'];
  } else if (currentPath === '/practice') {
    content = <PracticeConfig onNavigate={navigate} onStartQuiz={(qId) => navigate(`/quiz/${qId}`)} />;
    breadcrumbs = ['Dashboard', 'Practice', 'Configure Quiz'];
  } else if (currentPath.startsWith('/quiz/')) {
    const quizId = currentPath.split('/quiz/')[1];
    content = <QuizEngine quizId={quizId} onNavigate={navigate} />;
    breadcrumbs = ['Practice', 'Active Quiz'];
  } else if (currentPath.startsWith('/results/')) {
    const quizId = currentPath.split('/results/')[1];
    content = <Results quizId={quizId} onNavigate={navigate} />;
    breadcrumbs = ['Practice', 'Results'];
  } else if (currentPath.startsWith('/review/')) {
    const quizId = currentPath.split('/review/')[1];
    content = <Review quizId={quizId} onNavigate={navigate} />;
    breadcrumbs = ['History', 'Quiz Review'];
  } else if (currentPath === '/history') {
    content = <History onNavigate={navigate} />;
    breadcrumbs = ['Dashboard', 'History'];
  } else if (currentPath === '/analytics') {
    content = <Analytics onNavigate={navigate} />;
    breadcrumbs = ['Dashboard', 'Analytics'];
  } else if (currentPath === '/profile' || currentPath === '/settings') {
    content = <Profile onNavigate={navigate} />;
    breadcrumbs = ['Dashboard', 'Profile'];
  } else if (currentPath.startsWith('/admin')) {
    // Admin Protection Guard
    if (user.role !== 'admin') {
      return (
        <div className="p-8 text-center text-rose-400 font-bold space-y-4">
          <p>Access Denied: Admin privileges required.</p>
          <button onClick={() => navigate('/dashboard')} className="px-4 py-2 bg-purple-600 text-white text-xs rounded-xl">
            Go to Dashboard
          </button>
        </div>
      );
    }

    if (currentPath === '/admin/questions') {
      content = <AdminQuestions onNavigate={navigate} />;
      breadcrumbs = ['Dashboard', 'Admin', 'Question Bank'];
    } else if (currentPath === '/admin/users') {
      content = <AdminUsers onNavigate={navigate} />;
      breadcrumbs = ['Dashboard', 'Admin', 'Members'];
    } else {
      content = <AdminDashboard onNavigate={navigate} />;
      breadcrumbs = ['Dashboard', 'Admin', 'Overview'];
    }
  } else {
    content = <Dashboard onNavigate={navigate} />;
    breadcrumbs = ['Dashboard'];
  }

  return (
    <div className="min-h-screen bg-[#070913] flex font-sans">
      {/* Sidebar */}
      <Sidebar currentPath={currentPath} onNavigate={navigate} />

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header breadcrumbs={breadcrumbs} onNavigate={navigate} />
        <main className="flex-1 overflow-y-auto">
          {content}
        </main>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainRouter />
    </AuthProvider>
  );
}
