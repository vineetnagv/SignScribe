import React, { useState, useEffect } from 'react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { store } from './store';
import { Header } from './components/layout/Header';
import { SettingsPanel } from './components/features/SettingsPanel';
import { Toast } from './components/ui/Toast';
import { useAccessibility } from './hooks/useAccessibility';
import { useAuth } from './hooks/useAuth';
import { useTheme } from './hooks/useTheme';
import { useAppSelector, useAppDispatch } from './store';
import { AppRouter } from './router';
import { Dock, DockIcon, DockItem, DockLabel } from './components/ui/dock';
import { Home, History, Video as VideoCall, Info, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { TranslationHistoryDropdown } from './components/ui/TranslationHistoryDropdown';
import { MobileNavigation } from './components/ui/MobileNavigation';
import { initializePreferencesFromStorage } from './utils/preferences';
import { updatePreferences } from './store/slices/userSlice';
import ErrorBoundary from './components/ErrorBoundary';
import { initializeAccessibility } from './utils/accessibility';

const AppContent: React.FC = () => {
  const [showSettingsPanel, setShowSettingsPanel] = useState(false);
  const [showHistoryDropdown, setShowHistoryDropdown] = useState(false);
  const [forceShowLogin, setForceShowLogin] = useState(false);
  
  const { loading, authError } = useAuth();
  const { isAuthenticated, currentUser } = useAppSelector(state => state.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  
  
  // Force show login after 3 seconds if still loading
  useEffect(() => {
    const forceTimeout = setTimeout(() => {
      if (loading && !isAuthenticated) {
        setForceShowLogin(true);
      }
    }, 3000);
    
    return () => clearTimeout(forceTimeout);
  }, [loading, isAuthenticated]);
  
  // Additional failsafe - force navigate to login if we're stuck
  useEffect(() => {
    if (forceShowLogin && !isAuthenticated) {
      navigate('/login');
    }
  }, [forceShowLogin, navigate, isAuthenticated]);
  
  useAccessibility();
  useTheme();

  // Initialize preferences from localStorage on app start
  useEffect(() => {
    const storedPreferences = initializePreferencesFromStorage();
    if (!currentUser && Object.keys(storedPreferences).length > 0) {
      // If no user is logged in but we have stored preferences, apply them for immediate use
      dispatch(updatePreferences(storedPreferences));
    }
  }, [dispatch, currentUser]);

  // Initialize accessibility features
  useEffect(() => {
    initializeAccessibility();
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowSettingsPanel(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (loading && !forceShowLogin) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="text-center max-w-md mx-auto">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400 mb-4">Loading SignScribe...</p>
          
          {/* Fallback navigation after timeout */}
          <div className="text-sm text-gray-500 dark:text-gray-500">
            <p className="mb-2">Taking longer than expected?</p>
            <button
              onClick={() => navigate('/login')}
              className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 underline mr-4"
            >
              Go to Login
            </button>
            <button
              onClick={() => window.location.reload()}
              className="text-gray-600 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 underline"
            >
              Refresh Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show authentication error with navigation options
  if (authError) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="text-center max-w-md mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="text-red-500 mb-4">
            <svg className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Connection Issue
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {authError}
          </p>
          <div className="space-y-2">
            <button
              onClick={() => navigate('/login')}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            >
              Continue to Login
            </button>
            <button
              onClick={() => window.location.reload()}
              className="w-full px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
            >
              Retry Connection
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
        {/* Always render Header and Dock for authenticated users */}
        {isAuthenticated && (
          <>
            <Header 
              onSettingsClick={() => setShowSettingsPanel(true)}
            />
            
            {/* Global Dock */}
            <Dock>
              <DockItem onClick={() => navigate('/')}>
                <DockLabel>Home</DockLabel>
                <DockIcon>
                  <Home className="w-full h-full" />
                </DockIcon>
              </DockItem>
              
              <DockItem onClick={() => setShowHistoryDropdown(true)}>
                <DockLabel>Translation History</DockLabel>
                <DockIcon>
                  <History className="w-full h-full" />
                </DockIcon>
              </DockItem>
              
              <DockItem onClick={() => navigate('/video-chat')}>
                <DockLabel>Video Chat</DockLabel>
                <DockIcon>
                  <VideoCall className="w-full h-full" />
                </DockIcon>
              </DockItem>
              
              <DockItem onClick={() => navigate('/about')}>
                <DockLabel>About</DockLabel>
                <DockIcon>
                  <Info className="w-full h-full" />
                </DockIcon>
              </DockItem>
              
              <DockItem onClick={() => setShowSettingsPanel(true)}>
                <DockLabel>Settings</DockLabel>
                <DockIcon>
                  <Settings className="w-full h-full" />
                </DockIcon>
              </DockItem>
            </Dock>
          </>
        )}
        
        {/* Always render router - this ensures Login page always shows */}
        <AppRouter onSettingsClick={() => setShowSettingsPanel(true)} />
        
        {/* Show a subtle indicator for unauthenticated users on dashboard routes */}
        {!isAuthenticated && !loading && (
          <div className="fixed bottom-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg text-sm z-50">
            <span>Not logged in - </span>
            <button 
              onClick={() => navigate('/login')}
              className="underline hover:text-blue-200"
            >
              Sign In
            </button>
          </div>
        )}

        {/* Panels only for authenticated users */}
        {isAuthenticated && (
          <>
            <SettingsPanel 
              isOpen={showSettingsPanel} 
              onClose={() => setShowSettingsPanel(false)} 
            />
            
            <TranslationHistoryDropdown 
              isOpen={showHistoryDropdown}
              onClose={() => setShowHistoryDropdown(false)}
              className="bottom-24 left-32"
            />
          </>
        )}

        {/* Mobile Navigation */}
        <MobileNavigation
          onSettingsClick={() => setShowSettingsPanel(true)}
          onHistoryClick={() => setShowHistoryDropdown(true)}
        />

        {/* Always show toast notifications */}
        <Toast />
      </div>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <BrowserRouter>
          <ErrorBoundary>
            <AppContent />
          </ErrorBoundary>
        </BrowserRouter>
      </Provider>
    </ErrorBoundary>
  );
}

export default App;