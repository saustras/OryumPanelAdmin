import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { Mail, Lock, AlertCircle } from 'lucide-react';

interface LoginFormProps {
  onSuccess?: () => void;
  onRegisterClick?: () => void;
}

export function LoginForm({ onSuccess, onRegisterClick }: LoginFormProps) {
  const { login, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Por favor completa todos los campos');
      return;
    }

    const { success, error: loginError } = await login({ email, password });

    if (success) {
      onSuccess?.();
    } else {
      setError(loginError?.message || 'Error al iniciar sesión');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-neutral-800 mb-2">Bienvenido</h1>
          <p className="text-neutral-600">Inicia sesión en Orium Admin Panel</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="flex items-center gap-2 p-4 bg-error-50 border border-error-200 rounded-lg">
              <AlertCircle className="text-error-600" size={20} />
              <p className="text-sm text-error-700">{error}</p>
            </div>
          )}

          <Input
            label="Email"
            type="email"
            placeholder="tu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail size={18} />}
            fullWidth
            disabled={loading}
            autoComplete="email"
          />

          <Input
            label="Contraseña"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock size={18} />}
            fullWidth
            disabled={loading}
            autoComplete="current-password"
          />

          <Button type="submit" fullWidth loading={loading} size="lg">
            {loading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-neutral-600">
            ¿No tienes cuenta?{' '}
            <button
              onClick={onRegisterClick}
              className="text-primary-500 hover:text-primary-600 font-semibold"
              disabled={loading}
            >
              Regístrate aquí
            </button>
          </p>
        </div>

        <div className="mt-6 pt-6 border-t border-neutral-200">
          <p className="text-xs text-neutral-500 text-center">
            Protegido con rate limiting (5 intentos/15min)
          </p>
        </div>
      </div>
    </div>
  );
}
