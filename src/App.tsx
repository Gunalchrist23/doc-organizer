import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Dashboard } from './pages/Dashboard';
import { Upload } from './pages/Upload';
import { Search } from './pages/Search';
import { Settings } from './pages/Settings';
import { DocumentDetail } from './pages/DocumentDetail';

type Page = 'login' | 'signup' | 'dashboard' | 'upload' | 'search' | 'settings' | 'document';

interface NavigationState {
  id?: string;
}

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('login');
  const [navigationState, setNavigationState] = useState<NavigationState>({});

  useEffect(() => {
    if (!loading) {
      if (user && currentPage === 'login') {
        setCurrentPage('dashboard');
      } else if (!user && currentPage !== 'signup') {
        setCurrentPage('login');
      }
    }
  }, [user, loading]);

  useEffect(() => {
    const handleNavigate = (event: Event) => {
      const customEvent = event as CustomEvent<Page>;
      const page = customEvent.detail;
      const state = (event as CustomEvent).detail;

      if (typeof state === 'object' && state !== null && 'id' in state) {
        setNavigationState(state as NavigationState);
      } else {
        setNavigationState({});
      }

      setCurrentPage(page);
    };

    window.addEventListener('navigate', handleNavigate as EventListener);
    return () => window.removeEventListener('navigate', handleNavigate as EventListener);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return currentPage === 'signup' ? (
      <Signup onSwitchToLogin={() => setCurrentPage('login')} />
    ) : (
      <Login onSwitchToSignup={() => setCurrentPage('signup')} />
    );
  }

  return (
    <ProtectedRoute>
      {currentPage === 'dashboard' && <Dashboard />}
      {currentPage === 'upload' && <Upload />}
      {currentPage === 'search' && <Search />}
      {currentPage === 'settings' && <Settings />}
      {currentPage === 'document' && navigationState.id && (
        <DocumentDetail documentId={navigationState.id} />
      )}
    </ProtectedRoute>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
