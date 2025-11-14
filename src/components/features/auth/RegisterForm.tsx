import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/atoms/Button';
import { Input } from '@/components/atoms/Input';
import { Mail, Lock, User, AlertCircle, CheckCircle } from 'lucide-react';

interface RegisterFormProps {
  onSuccess?: () => void;
  onLoginClick?: () => void;
}

export function RegisterForm({ onSuccess, onLoginClick }: RegisterFormProps) {
  const { register, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!email || !password || !fullName) {
      setError('Por favor completa todos los campos');
      return;
    }

    const { success: registerSuccess, error: registerError } = await register({
      email,
      password,
      full_name: fullName,
    });

    if (registerSuccess) {
      setSuccess(true);
      setTimeout(() => {
        onSuccess?.();
      }, 3000);
    } else {
      setError(registerError?.message || 'Error al registrar usuario');
    }
  };

  if (success) {
    return (
      <div className="w-full max-w-md mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-success-100 rounded-full mb-4">
              <CheckCircle className="text-success-600" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-neutral-800 mb-2">¡Registro Exitoso!</h2>
            <p className="text-neutral-600 mb-6">
              Hemos enviado un email de confirmación a <strong>{email}</strong>
            </p>
            <p className="text-sm text-neutral-500 mb-6">
              Por favor revisa tu bandeja de entrada y confirma tu email para activar tu cuenta.
            </p>
            <Button onClick={onLoginClick} variant="primary" fullWidth>
              Ir a Iniciar Sesión
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-neutral-800 mb-2">Crear Cuenta</h1>
          <p className="text-neutral-600">Regístrate en Orium Admin Panel</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="flex items-center gap-2 p-4 bg-error-50 border border-error-200 rounded-lg">
              <AlertCircle className="text-error-600" size={20} />
              <p className="text-sm text-error-700">{error}</p>
            </div>
          )}

          <Input
            label="Nombre Completo"
            type="text"
            placeholder="Juan Pérez"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            leftIcon={<User size={18} />}
            fullWidth
            disabled={loading}
            autoComplete="name"
          />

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
            helperText="Mínimo 8 caracteres, 1 mayúscula, 1 minúscula, 1 número"
            fullWidth
            disabled={loading}
            autoComplete="new-password"
          />

          <Button type="submit" fullWidth loading={loading} size="lg">
            {loading ? 'Creando cuenta...' : 'Crear Cuenta'}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-neutral-600">
            ¿Ya tienes cuenta?{' '}
            <button
              onClick={onLoginClick}
              className="text-primary-500 hover:text-primary-600 font-semibold"
              disabled={loading}
            >
              Inicia sesión aquí
            </button>
          </p>
        </div>

        <div className="mt-6 pt-6 border-t border-neutral-200">
          <p className="text-xs text-neutral-500 text-center">
            Protegido con rate limiting (3 intentos/hora)
          </p>
        </div>
      </div>
    </div>
  );
}
