// ============================================
// PlayerList Component — Lobby Player Roster
// ============================================

import { motion } from 'framer-motion';
import type { Player } from '../../types/game';

interface PlayerListProps {
  players: Player[];
  hostId: string;
  currentUserId: string | undefined;
  canKick: boolean;
  onKickPlayer: (player: Player) => void;
}

export function PlayerList({ players, hostId, currentUserId, canKick, onKickPlayer }: PlayerListProps) {
  return (
    <div className="space-y-3">
      <h3 className="text-surface-400 text-sm font-semibold tracking-wider uppercase mb-1">
        Jugadores ({players.length})
      </h3>
      
      <div className="grid grid-cols-1 gap-2 max-h-[300px] overflow-y-auto pr-1">
        {players.map((player, index) => {
          const isHost = player.userId === hostId;
          const isCurrentUser = player.userId === currentUserId;
          
          return (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, x: -15, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{
                type: 'spring',
                stiffness: 300,
                damping: 25,
                delay: index * 0.05,
              }}
              layout
              className="flex items-center justify-between p-3 rounded-xl bg-surface-800/40 border border-surface-700/50 hover:border-surface-700 transition-colors"
            >
              <div className="min-w-0 flex items-center gap-3">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-lg bg-surface-700 flex items-center justify-center text-xl shadow-inner">
                  {player.avatar || '👤'}
                </div>
                
                {/* Name */}
                <span className="font-semibold text-surface-100 tracking-wide truncate">
                  {player.name}
                  {isCurrentUser && (
                    <span className="ml-1 text-surface-500 text-xs font-medium">(tú)</span>
                  )}
                </span>
              </div>

              {/* Status Badges */}
              <div className="flex items-center gap-2">
                {isHost && (
                  <span className="bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs px-2.5 py-1 rounded-full font-medium flex items-center gap-1 shadow-sm animate-pulse-glow">
                    👑 Creador
                  </span>
                )}
                {!isHost && (
                  <span className="bg-surface-700/50 border border-surface-600/30 text-surface-400 text-xs px-2.5 py-1 rounded-full font-medium">
                    Jugador
                  </span>
                )}
                {canKick && !isHost && !isCurrentUser && (
                  <button
                    onClick={() => onKickPlayer(player)}
                    className="text-dare-400 hover:text-dare-300 border border-dare-500/30 hover:border-dare-400/50
                               rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Expulsar
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}

        {players.length === 0 && (
          <div className="text-center py-6 text-surface-500 text-sm">
            Esperando a que se unan jugadores...
          </div>
        )}
      </div>
    </div>
  );
}
