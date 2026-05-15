import { useEffect, useState } from 'react';
import { isSupabaseConfigured } from './lib/supabaseConfig';
import SupabaseSetup from './components/SupabaseSetup';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import ToastContainer from './components/ui/ToastContainer';
import AppLayout from './components/AppLayout';
import LoadingSpinner from './components/ui/LoadingSpinner';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import ProjectsPage from './pages/ProjectsPage';
import TaskBoardPage from './pages/TaskBoardPage';
import ProfilePage from './pages/ProfilePage';

function Router() {
  const [route, setRoute] = useState(window.location.hash.slice(1) || '/');

  useEffect(() => {
    const handler = () => setRoute(window.location.hash.slice(1) || '/');
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);

  const publicRoutes: Record<string, React.ReactNode> = {
    '/': <LandingPage />,
    '/login': <LoginPage />,
    '/signup': <SignupPage />,
  };

  const protectedRoutes: Record<string, React.ReactNode> = {
    '/dashboard': <DashboardPage />,
    '/projects': <ProjectsPage />,
    '/board': <TaskBoardPage />,
    '/profile': <ProfilePage />,
  };

  if (publicRoutes[route]) return <>{publicRoutes[route]}</>;
  if (protectedRoutes[route]) return <ProtectedRoute>{protectedRoutes[route]}</ProtectedRoute>;

  window.location.hash = '#/';
  return null;
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner size="lg" />;
  if (!user) {
    window.location.hash = '#/login';
    return null;
  }

  return <AppLayout>{children}</AppLayout>;
}

function AppContent() {
  return (
    <>
      <Router />
      <ToastContainer />
    </>
  );
}

export default function App() {
  if (!isSupabaseConfigured()) {
    return (
      <ThemeProvider>
        <SupabaseSetup />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
