// ============================================
// App — Main Router
// ============================================

import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router';
import { Providers } from './providers';
import { useAuth } from '../hooks/useAuth';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { LocalPlayPage } from '../pages/LocalPlayPage';
import { LobbyPage } from '../pages/LobbyPage';
import { GamePage } from '../pages/GamePage';
import { ResultsPage } from '../pages/ResultsPage';
import { LegalPage } from '../pages/LegalPage';
import type { ReactNode } from 'react';

// --- Loading Screen ---
function LoadingScreen() {
  return (
    <div className="flex items-center justify-center min-h-dvh">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full border-3 border-brand-500/30 border-t-brand-500 animate-spin" />
        <p className="text-surface-400 text-sm font-medium tracking-wide">
          Cargando ChupiFriends...
        </p>
      </div>
    </div>
  );
}

// --- Protected Route ---
function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  const nextPath = `${location.pathname}${location.search}`;

  if (isLoading) return <LoadingScreen />;
  if (!isAuthenticated) {
    return <Navigate to={`/login?next=${encodeURIComponent(nextPath)}`} replace />;
  }

  return <>{children}</>;
}

// --- App ---
export function App() {
  return (
    <Providers>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/local" element={<LocalPlayPage />} />
          <Route path="/local/stream" element={<Navigate to="/local" replace />} />
          <Route path="/lobby/:gameId" element={<LobbyPage />} />
          <Route path="/privacidad" element={<LegalPage kind="privacy" />} />
          <Route path="/terminos" element={<LegalPage kind="terms" />} />
          <Route path="/contacto" element={<LegalPage kind="contact" />} />
          <Route path="/privacy" element={<Navigate to="/privacidad" replace />} />
          <Route path="/terms" element={<Navigate to="/terminos" replace />} />
          <Route path="/contact" element={<Navigate to="/contacto" replace />} />

          {/* Protected */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <HomePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/game/:gameId"
            element={
              <ProtectedRoute>
                <GamePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/results/:gameId"
            element={
              <ProtectedRoute>
                <ResultsPage />
              </ProtectedRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </Providers>
  );
}
