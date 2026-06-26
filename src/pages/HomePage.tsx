// ============================================
// HomePage — Create or Join Game
// ============================================

import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { GameEngine } from '../engine/GameEngine';

export function HomePage() {
  const { user, logout, isAnonymous } = useAuth();
  const navigate = useNavigate();
  const [showJoin, setShowJoin] = useState(false);
  const [createPassword, setCreatePassword] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [joinPassword, setJoinPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const displayName = user?.displayName || `Jugador_${user?.uid?.slice(0, 5) || '???'}`;
  const [isSubmitting, setIsSubmitting] = useState(false);

  const EMOJIS = ['🍺', '🍹', '🍕', '🌶️', '🥑', '👾', '🦄', '🐱', '🐶', '🐼', '🦊', '🐨', '🐸', '🐙', '🦖', '🦁'];
  const getRandomAvatar = () => EMOJIS[Math.floor(Math.random() * EMOJIS.length)];

  const handleCreateGame = async () => {
    if (!user?.uid) return;
    try {
      setIsSubmitting(true);
      setError(null);
      const code = await GameEngine.createRoom(
        user.uid,
        undefined,
        displayName,
        createPassword || null
      );
      navigate(`/lobby/${code}`);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Error al crear la partida.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleJoinGame = async () => {
    if (!user?.uid) return;
    if (joinCode.length !== 6) {
      setError('El código debe tener 6 dígitos');
      return;
    }
    try {
      setIsSubmitting(true);
      setError(null);
      await GameEngine.joinRoom(
        joinCode,
        user.uid,
        displayName,
        getRandomAvatar(),
        joinPassword || null
      );
      navigate(`/lobby/${joinCode}`);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'No se pudo unir a la partida. Verifica el código.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center min-h-dvh overflow-hidden px-4">
      {/* Background */}
      <div className="absolute inset-0 gradient-mesh" />

      {/* Floating decorative elements */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-2 h-2 rounded-full bg-brand-400/40"
        animate={{ y: [0, -20, 0], opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 4, repeat: Infinity }}
      />
      <motion.div
        className="absolute top-1/3 right-1/3 w-3 h-3 rounded-full bg-truth-400/30"
        animate={{ y: [0, -15, 0], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 5, repeat: Infinity, delay: 1 }}
      />
      <motion.div
        className="absolute bottom-1/3 right-1/4 w-2 h-2 rounded-full bg-dare-400/30"
        animate={{ y: [0, -25, 0], opacity: [0.3, 0.7, 0.3] }}
        transition={{ duration: 3.5, repeat: Infinity, delay: 0.5 }}
      />

      {/* Header bar */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="fixed top-0 left-0 right-0 z-50 glass"
      >
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <h2 className="text-lg font-display font-bold text-gradient-brand">
            ChupiFriends
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-surface-400 text-sm hidden sm:block">
              {isAnonymous ? '👤' : '🔗'} {displayName}
            </span>
            <button
              onClick={logout}
              className="text-surface-500 hover:text-surface-300 text-sm transition-colors cursor-pointer"
            >
              Salir
            </button>
          </div>
        </div>
      </motion.div>

      {/* Main content */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-lg"
      >
        {/* Title */}
        <div className="text-center mb-10">
          <motion.h1
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="text-5xl md:text-6xl font-display font-bold text-gradient-brand mb-3"
          >
            ChupiFriends
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="text-surface-400 text-base md:text-lg"
          >
            ¿Verdad o Reto? Tú decides. 🎲
          </motion.p>
        </div>

        {/* Action Cards */}
        <div className="flex flex-col gap-4">
          {/* Create Game */}
          <motion.div
            whileHover={{ scale: 1.02, y: -2 }}
            className="w-full glass rounded-2xl p-6 text-left group hover:border-brand-500/30 transition-colors duration-300"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl gradient-brand flex items-center justify-center
                              shadow-lg shadow-brand-500/25 group-hover:shadow-xl group-hover:shadow-brand-500/35
                              transition-shadow duration-300">
                <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-surface-50 mb-0.5">
                  Crear Partida
                </h3>
                <p className="text-surface-500 text-sm">
                  Crea una sala y comparte el código con tus amigos
                </p>
              </div>
              <svg className="w-5 h-5 text-surface-600 ml-auto group-hover:text-brand-400 group-hover:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>

            <div className="mt-5 space-y-3">
              <div>
                <label htmlFor="create-password" className="block text-surface-400 text-sm mb-2 font-medium">
                  Clave de sala <span className="text-surface-600">(opcional)</span>
                </label>
                <input
                  id="create-password"
                  type="password"
                  maxLength={32}
                  placeholder="Deja vacio para sala abierta"
                  value={createPassword}
                  onChange={(event) => setCreatePassword(event.target.value)}
                  disabled={isSubmitting}
                  className="w-full bg-surface-800/60 border border-surface-700 rounded-xl px-4 py-3
                             text-surface-100 placeholder:text-surface-600
                             focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500/50
                             transition-all duration-200 disabled:opacity-60"
                />
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleCreateGame}
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl font-semibold gradient-brand text-white
                           shadow-lg shadow-brand-500/25 hover:shadow-xl hover:shadow-brand-500/35
                           transition-shadow duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Creando...
                  </span>
                ) : (
                  'Crear Partida'
                )}
              </motion.button>
            </div>
          </motion.div>

          {/* Join Game */}
          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowJoin(!showJoin)}
            className="w-full glass rounded-2xl p-6 text-left group cursor-pointer
                       hover:border-truth-500/30 transition-colors duration-300"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl gradient-truth flex items-center justify-center
                              shadow-lg shadow-truth-500/25 group-hover:shadow-xl group-hover:shadow-truth-500/35
                              transition-shadow duration-300">
                <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-surface-50 mb-0.5">
                  Unirse con Código
                </h3>
                <p className="text-surface-500 text-sm">
                  Introduce el código de 6 dígitos de la sala
                </p>
              </div>
              <motion.svg
                animate={{ rotate: showJoin ? 90 : 0 }}
                className="w-5 h-5 text-surface-600 ml-auto group-hover:text-truth-400 transition-colors"
                fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </motion.svg>
            </div>
          </motion.button>

          {/* Join Form (expandable) */}
          <AnimatePresence>
            {showJoin && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="glass rounded-2xl p-6 space-y-4">
                  {/* Code input */}
                  <div>
                    <label htmlFor="join-code" className="block text-surface-400 text-sm mb-2 font-medium">
                      Código de sala
                    </label>
                    <input
                      id="join-code"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="845217"
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="w-full bg-surface-800/60 border border-surface-700 rounded-xl px-4 py-3
                                 text-center text-2xl font-mono font-bold tracking-[0.3em] text-surface-100
                                 placeholder:text-surface-600 placeholder:tracking-[0.3em]
                                 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500/50
                                 transition-all duration-200"
                    />
                  </div>

                  {/* Password input (optional) */}
                  <div>
                    <label htmlFor="join-password" className="block text-surface-400 text-sm mb-2 font-medium">
                      Contraseña <span className="text-surface-600">(opcional)</span>
                    </label>
                    <input
                      id="join-password"
                      type="password"
                      placeholder="••••"
                      value={joinPassword}
                      onChange={(e) => setJoinPassword(e.target.value)}
                      className="w-full bg-surface-800/60 border border-surface-700 rounded-xl px-4 py-3
                                 text-surface-100
                                 placeholder:text-surface-600
                                 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500/50
                                 transition-all duration-200"
                    />
                  </div>

                  {/* Error */}
                  {error && (
                    <p className="text-dare-400 text-sm text-center">{error}</p>
                  )}

                  {/* Submit */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleJoinGame}
                    disabled={isSubmitting}
                    className="w-full py-3 rounded-xl font-semibold gradient-truth text-white
                               shadow-lg shadow-truth-500/25 hover:shadow-xl hover:shadow-truth-500/35
                               transition-shadow duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                        Uniéndose...
                      </span>
                    ) : (
                      'Unirse a la Partida'
                    )}
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/local')}
            className="w-full glass rounded-2xl p-6 text-left group cursor-pointer
                       hover:border-dare-500/30 transition-colors duration-300"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl gradient-dare flex items-center justify-center
                              shadow-lg shadow-dare-500/25 group-hover:shadow-xl group-hover:shadow-dare-500/35
                              transition-shadow duration-300">
                <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 5l7 7-7 7" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-surface-50 mb-0.5">
                  Jugar en local
                </h3>
                <p className="text-surface-500 text-sm">
                  Sin login, sin sala. Solo tirar el dado y pasar el movil.
                </p>
              </div>
              <svg className="w-5 h-5 text-surface-600 ml-auto group-hover:text-dare-400 group-hover:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/local/stream')}
            className="w-full glass rounded-2xl p-6 text-left group cursor-pointer
                       hover:border-brand-500/30 transition-colors duration-300"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl gradient-brand flex items-center justify-center
                              shadow-lg shadow-brand-500/25 group-hover:shadow-xl group-hover:shadow-brand-500/35
                              transition-shadow duration-300">
                <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-surface-50 mb-0.5">
                  Juega local stream
                </h3>
                <p className="text-surface-500 text-sm">
                  Para Discord: dado local y cartas sin retos fisicos imposibles.
                </p>
              </div>
              <svg className="w-5 h-5 text-surface-600 ml-auto group-hover:text-brand-400 group-hover:translate-x-1 transition-all" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </motion.button>
        </div>

        {/* Version tag */}
        <p className="text-center text-surface-700 text-xs mt-8">
          v0.1.0 — MVP
        </p>
      </motion.div>
    </div>
  );
}
