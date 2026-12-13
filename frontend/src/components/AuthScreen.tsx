import { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { authApi } from '../services/api';

interface AuthScreenProps {
  onAuthenticated: (email: string) => void;
}

export const AuthScreen = ({ onAuthenticated }: AuthScreenProps) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Email and password are required.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'register') {
        await authApi.register({ email: trimmedEmail, password });
      }
      await authApi.login({ email: trimmedEmail, password });
      onAuthenticated(trimmedEmail);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Authentication failed';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-[400px] bg-canvas rounded-[20px] border border-hairline shadow-[0_24px_60px_rgba(25,19,13,0.12)] p-6 space-y-5">
        <div className="pb-4 border-b border-hairline">
          <h1 className="text-[24px] font-extrabold tracking-tight text-ink leading-none">
            DO-do List
          </h1>
          <p className="text-[13px] text-accent-text mt-1">
            Plan. Organise. DO.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`flex-1 py-2 rounded-full text-[13px] font-semibold border transition-colors cursor-pointer ${
              mode === 'login'
                ? 'bg-ink text-canvas border-ink'
                : 'bg-transparent text-ink/70 border-hairline hover:text-ink'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={`flex-1 py-2 rounded-full text-[13px] font-semibold border transition-colors cursor-pointer ${
              mode === 'register'
                ? 'bg-ink text-canvas border-ink'
                : 'bg-transparent text-ink/70 border-hairline hover:text-ink'
            }`}
          >
            Create account
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3 rounded-[14px] bg-panel border border-accent text-[13px] text-ink"
          >
            <AlertCircle className="w-4 h-4 text-accent-text shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="auth-email"
              className="block text-[12px] font-semibold text-accent-text mb-1.5"
            >
              Email
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-[14px] bg-panel border border-hairline text-[14px] text-ink placeholder:text-ink/40 focus:border-accent"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-[12px] font-semibold text-accent-text mb-1.5"
            >
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full px-3.5 py-2.5 rounded-[14px] bg-panel border border-hairline text-[14px] text-ink placeholder:text-ink/40 focus:border-accent"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 rounded-full bg-ink text-canvas text-[14px] font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting
              ? mode === 'login'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'login'
              ? 'Sign in'
              : 'Create account'}
          </button>
        </form>
      </div>
    </div>
  );
};
