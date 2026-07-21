// ============================================
// LoginPage - Anonymous + Google Sign In
// ============================================

import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { LanguageSelector } from '../components/navigation/LanguageSelector';
import { useI18n } from '../i18n/i18n';

export function LoginPage() {
  const { loginAnonymous, loginWithGoogle, isAuthenticated, isLoading } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [guestName, setGuestName] = useState('');
  const [loadingType, setLoadingType] = useState<'anonymous' | 'google' | null>(null);
  const nextPath = getSafeNextPath(searchParams.get('next'));

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate(nextPath, { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, nextPath]);

  const handleAnonymous = async () => {
    const displayName = guestName.trim().replace(/\s+/g, ' ');
    if (displayName.length < 2) {
      setError(t('login.errorName'));
      return;
    }

    try {
      setError(null);
      setLoadingType('anonymous');
      await loginAnonymous(displayName);
      navigate(nextPath, { replace: true });
    } catch {
      setError(t('login.errorAnonymous'));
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
      setError(t('login.errorGoogle'));
    } finally {
      setLoadingType(null);
    }
  };

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden px-4">
      <div className="absolute inset-0 gradient-mesh" />

      <motion.div
        className="absolute h-[500px] w-[500px] rounded-full opacity-20 blur-[100px]"
        style={{ background: 'radial-gradient(circle, var(--color-brand-500), transparent)' }}
        animate={{
          x: [0, 100, -50, 0],
          y: [0, -80, 60, 0],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      />
      <motion.div
        className="absolute h-[400px] w-[400px] rounded-full opacity-15 blur-[80px]"
        style={{ background: 'radial-gradient(circle, var(--color-dare-500), transparent)' }}
        animate={{
          x: [0, -80, 60, 0],
          y: [0, 100, -50, 0],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
      />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="glass rounded-2xl p-8 shadow-card md:p-10">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mb-8 text-center"
          >
            <h1 className="mb-2 text-4xl font-display font-bold text-gradient-brand md:text-5xl">
              ChupiFriends
            </h1>
            <p className="text-sm text-surface-400 md:text-base">
              {t('login.subtitle')}
            </p>
          </motion.div>

          <div className="flex flex-col gap-4">
            <div>
              <label htmlFor="guest-name" className="mb-2 block text-sm font-medium text-surface-400">
                {t('login.nameLabel')}
              </label>
              <input
                id="guest-name"
                type="text"
                maxLength={24}
                autoComplete="nickname"
                placeholder={t('login.namePlaceholder')}
                value={guestName}
                onChange={(event) => setGuestName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    void handleAnonymous();
                  }
                }}
                disabled={loadingType !== null}
                className="w-full rounded-xl border border-surface-700 bg-surface-800/60 px-4 py-3 text-surface-100
                           placeholder:text-surface-600 transition-all duration-200
                           focus:border-brand-500/50 focus:outline-none focus:ring-2 focus:ring-brand-500/50
                           disabled:opacity-60"
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleAnonymous}
              disabled={loadingType !== null}
              className="relative w-full cursor-pointer rounded-xl px-6 py-4 text-base font-semibold text-white
                         gradient-brand shadow-lg shadow-brand-500/25 transition-shadow duration-300
                         hover:shadow-xl hover:shadow-brand-500/30 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="flex items-center justify-center gap-3">
                {loadingType === 'anonymous' ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )}
                {t('login.guestButton')}
              </span>
            </motion.button>

            <div className="my-1 flex items-center gap-3">
              <div className="h-px flex-1 bg-surface-700" />
              <span className="text-xs font-medium uppercase tracking-widest text-surface-500">
                {t('login.divider')}
              </span>
              <div className="h-px flex-1 bg-surface-700" />
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleGoogle}
              disabled={loadingType !== null}
              className="relative w-full cursor-pointer rounded-xl bg-white px-6 py-4 text-base font-semibold
                         text-surface-800 shadow-lg shadow-black/10 transition-all duration-300
                         hover:bg-surface-50 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="flex items-center justify-center gap-3">
                {loadingType === 'google' ? (
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-surface-300 border-t-surface-600" />
                ) : (
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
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
                {t('login.googleButton')}
              </span>
            </motion.button>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 rounded-lg border border-dare-500/20 bg-dare-500/10 p-3 text-center text-sm text-dare-400"
            >
              {error}
            </motion.div>
          )}

          <p className="mt-8 text-center text-xs text-surface-600">
            {t('login.footer')}
          </p>
          <nav className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs font-semibold text-surface-500">
            <Link to="/privacidad" className="hover:text-surface-200">
              Privacidad
            </Link>
            <Link to="/terminos" className="hover:text-surface-200">
              Terminos
            </Link>
            <Link to="/contacto" className="hover:text-surface-200">
              Contacto
            </Link>
          </nav>
        </div>
        <div className="mt-4 flex justify-center">
          <LanguageSelector />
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
