// ============================================
// LoginPage — Anonymous + Google Sign In
// ============================================

import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';

export function LoginPage() {
  const { loginAnonymous, loginWithGoogle, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [guestName, setGuestName] = useState('');
  const [loadingType, setLoadingType] = useState<'anonymous' | 'google' | null>(null);
  const nextPath = getSafeNextPath(searchParams.get('next'));

  // Redirect if already logged in
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate(nextPath, { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, nextPath]);

  const handleAnonymous = async () => {
    const displayName = guestName.trim().replace(/\s+/g, ' ');
    if (displayName.length < 2) {
      setError('Escribe un nombre para que tus amigos te reconozcan.');
      return;
    }

    try {
      setError(null);
      setLoadingType('anonymous');
      await loginAnonymous(displayName);
      navigate(nextPath, { replace: true });
    } catch {
      setError('No se pudo iniciar sesión. Inténtalo de nuevo.');
    } finally {
      setLoadingType(null);
    }
  };

  const handleGoogle = async () => {
    try {
      setError(null);
      setLoadingType('google');
      await loginWithGoogle();
      navigate(nextPath, { replace: true });
    } catch {
      setError('No se pudo iniciar con Google. Inténtalo de nuevo.');
    } finally {
      setLoadingType(null);
    }
  };

  return (
    <div className="relative flex items-center justify-center min-h-dvh overflow-hidden px-4">
      {/* Background mesh gradient */}
      <div className="absolute inset-0 gradient-mesh" />

      {/* Animated orbs */}
      <motion.div
        className="absolute w-[500px] h-[500px] rounded-full opacity-20 blur-[100px]"
        style={{ background: 'radial-gradient(circle, var(--color-brand-500), transparent)' }}
        animate={{
          x: [0, 100, -50, 0],
          y: [0, -80, 60, 0],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div
        className="absolute w-[400px] h-[400px] rounded-full opacity-15 blur-[80px]"
        style={{ background: 'radial-gradient(circle, var(--color-dare-500), transparent)' }}
        animate={{
          x: [0, -80, 60, 0],
          y: [0, 100, -50, 0],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
      />

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="glass rounded-2xl p-8 md:p-10 shadow-card">
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="text-center mb-8"
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold text-gradient-brand mb-2">
              ChupiFriends
            </h1>
            <p className="text-surface-400 text-sm md:text-base">
              El juego de verdad o reto para amigos
            </p>
          </motion.div>

          {/* Buttons */}
          <div className="flex flex-col gap-4">
            <div>
              <label htmlFor="guest-name" className="block text-surface-400 text-sm mb-2 font-medium">
                Tu nombre en la partida
              </label>
              <input
                id="guest-name"
                type="text"
                maxLength={24}
                autoComplete="nickname"
                placeholder="Ej. Alex"
                value={guestName}
                onChange={(event) => setGuestName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    void handleAnonymous();
                  }
                }}
                disabled={loadingType !== null}
                className="w-full bg-surface-800/60 border border-surface-700 rounded-xl px-4 py-3
                           text-surface-100 placeholder:text-surface-600
                           focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500/50
                           transition-all duration-200 disabled:opacity-60"
              />
            </div>

            {/* Anonymous button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleAnonymous}
              disabled={loadingType !== null}
              className="relative w-full py-4 px-6 rounded-xl font-semibold text-base
                         gradient-brand text-white
                         shadow-lg shadow-brand-500/25
                         hover:shadow-xl hover:shadow-brand-500/30
                         transition-shadow duration-300
                         disabled:opacity-60 disabled:cursor-not-allowed
                         cursor-pointer"
            >
              <span className="flex items-center justify-center gap-3">
                {loadingType === 'anonymous' ? (
                  <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                ) : (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
                Jugar como Invitado
              </span>
            </motion.button>

            {/* Divider */}
            <div className="flex items-center gap-3 my-1">
              <div className="flex-1 h-px bg-surface-700" />
              <span className="text-surface-500 text-xs uppercase tracking-widest font-medium">o</span>
              <div className="flex-1 h-px bg-surface-700" />
            </div>

            {/* Google button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleGoogle}
              disabled={loadingType !== null}
              className="relative w-full py-4 px-6 rounded-xl font-semibold text-base
                         bg-white text-surface-800
                         shadow-lg shadow-black/10
                         hover:shadow-xl hover:bg-surface-50
                         transition-all duration-300
                         disabled:opacity-60 disabled:cursor-not-allowed
                         cursor-pointer"
            >
              <span className="flex items-center justify-center gap-3">
                {loadingType === 'google' ? (
                  <div className="w-5 h-5 rounded-full border-2 border-surface-300 border-t-surface-600 animate-spin" />
                ) : (
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                )}
                Continuar con Google
              </span>
            </motion.button>

          </div>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-3 rounded-lg bg-dare-500/10 border border-dare-500/20 text-dare-400 text-sm text-center"
            >
              {error}
            </motion.div>
          )}

          {/* Footer */}
          <p className="text-center text-surface-600 text-xs mt-8">
            Al jugar aceptas pasarlo bien 🎉
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function getSafeNextPath(next: string | null): string {
  if (!next || !next.startsWith('/') || next.startsWith('//')) {
    return '/';
  }

  return next;
}
