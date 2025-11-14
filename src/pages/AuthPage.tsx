import { useState } from 'react';
import { LoginForm } from '@/components/features/auth/LoginForm';
import { RegisterForm } from '@/components/features/auth/RegisterForm';
import { useAuth } from '@/hooks/useAuth';

type AuthView = 'login' | 'register';

export function AuthPage() {
  const [view, setView] = useState<AuthView>('login');
  const { isAuthenticated } = useAuth();

  const handleLoginSuccess = () => {
    // Redirect to dashboard or home
    window.location.href = '/';
  };

  const handleRegisterSuccess = () => {
    // Switch to login view after successful registration
    setView('login');
  };

  // If already authenticated, redirect
  if (isAuthenticated) {
    window.location.href = '/';
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-neutral-50 to-info-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {view === 'login' ? (
          <LoginForm
            onSuccess={handleLoginSuccess}
            onRegisterClick={() => setView('register')}
          />
        ) : (
          <RegisterForm
            onSuccess={handleRegisterSuccess}
            onLoginClick={() => setView('login')}
          />
        )}

        <div className="mt-8 text-center">
          <p className="text-sm text-neutral-600">
            🔒 Protegido con sanitización, rate limiting y RBAC
          </p>
        </div>
      </div>
    </div>
  );
}
