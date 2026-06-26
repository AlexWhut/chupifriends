// ============================================
// GameEngine — Main Game Loop Orchestrator
// ============================================

import { RoomEngine } from './RoomEngine';
import { PlayerEngine } from './PlayerEngine';
import { TurnEngine } from './TurnEngine';
import { DiceEngine } from './DiceEngine';
import { CardEngine } from './CardEngine';
import { SettingsEngine } from './SettingsEngine';

export const GameEngine = {
  // Pass-through RoomEngine methods
  createRoom: RoomEngine.createRoom.bind(RoomEngine),
  joinRoom: RoomEngine.joinRoom.bind(RoomEngine),
  leaveRoom: RoomEngine.leaveRoom.bind(RoomEngine),
  closeRoom: RoomEngine.closeRoom.bind(RoomEngine),

  // Pass-through PlayerEngine methods
  getPlayers: PlayerEngine.getPlayers.bind(PlayerEngine),
  updatePlayerStatus: PlayerEngine.updatePlayerStatus.bind(PlayerEngine),
  incrementScore: PlayerEngine.incrementScore.bind(PlayerEngine),
  removePlayer: PlayerEngine.removePlayer.bind(PlayerEngine),

  // Turn management
  startGame: TurnEngine.startGame.bind(TurnEngine),
  nextTurn: TurnEngine.nextTurn.bind(TurnEngine),

  // Dice management
  rollDice: DiceEngine.rollDice.bind(DiceEngine),

  // Card management
  drawCard: CardEngine.drawCard.bind(CardEngine),
  getAllCards: CardEngine.getAllCards.bind(CardEngine),

  // Settings management
  updateSettings: SettingsEngine.updateSettings.bind(SettingsEngine),
  getDefaultSettings: SettingsEngine.getDefaultSettings.bind(SettingsEngine),
};
