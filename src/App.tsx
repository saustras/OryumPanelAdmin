import { useEffect, useState } from 'react';
import { DemoPage } from '@/pages/Demo';
import { AuthPage } from '@/pages/AuthPage';
import { DashboardPage } from '@/pages/Dashboard';
import { UsersPage } from '@/pages/UsersPage';
import { useAuth } from '@/hooks/useAuth';
import { useRealtimeSync } from '@/hooks/useRealtimeSync';
import { logger } from '@/lib/logger';
import { supabase } from '@/lib/supabase';
import { redis } from '@/lib/redis-client';
import { Spinner } from '@/components/atoms/Spinner';

type Page = 'demo' | 'auth' | 'dashboard' | 'users';

function App() {
  const { isAuthenticated, initialized } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('demo');
  
  // Activar sincronización en tiempo real
  useRealtimeSync();

  useEffect(() => {
    // Test connections on mount
    const testConnections = async () => {
      logger.info('🚀 Orium Admin Panel - Testing service connections...');

      // Test Supabase
      try {
        const { error } = await supabase.from('profiles').select('count').limit(1);
        if (error) throw error;
        logger.info('✅ Supabase connection successful');
      } catch (err) {
        logger.warn({ err }, '⚠️ Supabase not configured or connection failed');
      }

      // Test Redis (Mock in browser)
      try {
        const pong = await redis.ping();
        if (pong === 'PONG') {
          logger.info('✅ Redis Mock connected (browser mode)');
        }
      } catch (err) {
        logger.warn({ err }, '⚠️ Redis connection failed');
      }

      logger.info('📦 App initialized');
    };

    testConnections();
  }, []);

  // Show loading while auth initializes
  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="text-center">
          <Spinner size="xl" />
          <p className="mt-4 text-neutral-600">Inicializando...</p>
        </div>
      </div>
    );
  }

  // Helper function for button classes
  const getButtonClass = (page: Page) => {
    return `px-4 py-2 rounded-lg transition-colors ${
      currentPage === page
        ? 'bg-primary-100 text-primary-700'
        : 'text-neutral-600 hover:bg-neutral-100'
    }`;
  };

  // Render current page content
  const renderPageContent = () => {
    switch (currentPage) {
      case 'auth':
        return <AuthPage />;
      
      case 'dashboard':
        if (!isAuthenticated) {
          return <AuthPage />;
        }
        return <DashboardPage />;
      
      case 'users':
        if (!isAuthenticated) {
          return <AuthPage />;
        }
        return <UsersPage />;
      
      case 'demo':
      default:
        return <DemoPage />;
    }
  };

  // Don't show navbar on auth page
  if (currentPage === 'auth' || ((currentPage === 'dashboard' || currentPage === 'users') && !isAuthenticated)) {
    return renderPageContent();
  }

  return (
    <div>
      <nav className="bg-white shadow-sm border-b border-neutral-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-primary-500">Orium Admin Panel</h1>
          <div className="flex items-center gap-4">
            <button onClick={() => setCurrentPage('demo')} className={getButtonClass('demo')}>
              Demo
            </button>
            <button onClick={() => setCurrentPage('auth')} className={getButtonClass('auth')}>
              Auth
            </button>
            {isAuthenticated && (
              <>
                <button onClick={() => setCurrentPage('dashboard')} className={getButtonClass('dashboard')}>
                  Dashboard
                </button>
                <button onClick={() => setCurrentPage('users')} className={getButtonClass('users')}>
                  Usuarios (React Query)
                </button>
              </>
            )}
          </div>
        </div>
      </nav>
      {renderPageContent()}
    </div>
  );
}

export default App;
