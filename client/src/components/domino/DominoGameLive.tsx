import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowLeft, Users, Crown, Settings, Gift, Volume2, VolumeX, Star, Coins, Gem, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import UnityButton from '../ui/UnityButton';
import EconomyDisplay from '../economy/EconomyDisplay';
import GameStore from '../economy/GameStore';
import DailyRewardSystem from '../economy/DailyRewardSystem';
import { useEconomy } from '../../lib/stores/useEconomy';
import { calculateExactRewards, GameMode, GameResult } from '../../lib/gameSystem';

// Types
interface Tile {
  0: number;
  1: number;
}

interface Player {
  id: string;
  name: string;
  cards: number;
  isConnected?: boolean;
}

interface GameState {
  gameStarted: boolean;
  isMyTurn: boolean;
  currentPlayer: string;
  myHand: Tile[];
  board: Tile[];
  players: Player[];
  boneyardCount: number;
  handsCount: { [playerId: string]: number };
  gameEnded: boolean;
  winner: string | null;
  roomCode?: string;
}

interface PlayerData {
  id: string;
  username: string;
  coins: number;
  gems: number;
  xp: number;
  level: number;
  rankPoints: number;
  dailyLoginStreak: number;
}

interface AIActionPopup {
  show: boolean;
  player: Player | null;
  action: 'place' | 'draw' | 'victory' | 'waiting' | string;
  card?: [number, number];
}

interface DominoGameLiveProps {
  mode: 'casual' | 'ranked';
  playerData: PlayerData;
  onBack: () => void;
}

const DominoGameLive: React.FC<DominoGameLiveProps> = ({ mode, playerData, onBack }) => {
  const { addCoins, addGems, addXP, updateRankPoints } = useEconomy();
  
  const [gameState, setGameState] = useState<GameState>({
    gameStarted: false,
    isMyTurn: false,
    currentPlayer: '',
    myHand: [],
    board: [],
    players: [],
    boneyardCount: 28,
    handsCount: {},
    gameEnded: false,
    winner: null
  });
  
  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showStore, setShowStore] = useState(false);
  const [showDailyRewards, setShowDailyRewards] = useState(false);
  const [aiActionPopup, setAiActionPopup] = useState<AIActionPopup>({
    show: false,
    player: null,
    action: 'waiting'
  });
  const [aiAutoPlay, setAiAutoPlay] = useState(true);
  const [aiPlayingAnimation, setAiPlayingAnimation] = useState(false);
  const [justPlacedTileIndex, setJustPlacedTileIndex] = useState<number | null>(null);
  const [animatingTiles, setAnimatingTiles] = useState<Set<number>>(new Set());

  // Initialize game when component mounts
  useEffect(() => {
    initializeGame();
  }, []);

  const initializeGame = () => {
    // Create initial game state
    const initialHand: Tile[] = [
      [6, 6], [5, 5], [4, 4], [3, 3], [2, 2], [1, 1], [0, 0]
    ];
    
    const currentPlayerData = playerData || { id: 'player1', username: 'Pemain' };
    
    const players: Player[] = [
      { id: currentPlayerData.id, name: currentPlayerData.username, cards: 7 },
      { id: 'ai1', name: 'Bot Pintar', cards: 7 },
      { id: 'ai2', name: 'Master AI', cards: 7 },
      { id: 'ai3', name: 'Pro Bot', cards: 7 }
    ];

    setGameState({
      gameStarted: true,
      isMyTurn: true,
      currentPlayer: currentPlayerData.id,
      myHand: initialHand,
      board: [],
      players,
      boneyardCount: 0,
      handsCount: {
        [currentPlayerData.id]: 7,
        'ai1': 7,
        'ai2': 7,
        'ai3': 7
      },
      gameEnded: false,
      winner: null
    });
  };

  const playTile = (tileIndex: number, side: 'left' | 'right') => {
    if (!gameState.isMyTurn || tileIndex === null) return;
    
    const tile = gameState.myHand[tileIndex];
    if (!tile) return;

    setLoading(true);
    
    // Animate tile placement
    setJustPlacedTileIndex(gameState.board.length);
    
    // Update game state
    const newBoard = [...gameState.board];
    const newHand = gameState.myHand.filter((_, index) => index !== tileIndex);
    
    if (gameState.board.length === 0) {
      newBoard.push(tile);
    } else {
      if (side === 'left') {
        newBoard.unshift(tile);
      } else {
        newBoard.push(tile);
      }
    }

    setGameState(prev => ({
      ...prev,
      myHand: newHand,
      board: newBoard,
      isMyTurn: false,
      currentPlayer: prev.players[1]?.id || 'ai1',
      handsCount: {
        ...prev.handsCount,
        [playerData?.id || 'player1']: newHand.length
      }
    }));

    setSelectedTile(null);
    setLoading(false);

    // Check for win condition
    if (newHand.length === 0) {
      handleGameEnd('win');
      return;
    }

    // Start AI turn after delay - use updated state
    setTimeout(() => {
      console.log('Checking if should start AI after player move');
      handleAITurn();
    }, 1500);
  };

  const drawTile = () => {
    if (!gameState.isMyTurn || gameState.boneyardCount === 0) return;
    
    setLoading(true);
    
    // Simulate drawing a random tile
    const newTile: Tile = [
      Math.floor(Math.random() * 7),
      Math.floor(Math.random() * 7)
    ];
    
    const newHand = [...gameState.myHand, newTile];
    
    setGameState(prev => ({
      ...prev,
      myHand: newHand,
      boneyardCount: prev.boneyardCount - 1,
      isMyTurn: false,
      currentPlayer: prev.players[1]?.id || 'ai1',
      handsCount: {
        ...prev.handsCount,
        [playerData?.id || 'player1']: newHand.length
      }
    }));
    
    setLoading(false);
    // Card drawn silently
    
    // Start AI turn after draw
    setTimeout(() => {
      console.log('Checking if should start AI after player draw');
      handleAITurn();
    }, 1000);
  };

  const handleGameEnd = (result: 'win' | 'lose' | 'draw') => {
    const modeMap: { [key: string]: GameMode } = {
      'casual': 'casual',
      'ranked': 'ranked',
      'tournament': 'casual',
      'training': 'casual',
      'competitive': 'ranked'
    };
    
    const gameMode = modeMap[mode] || 'casual';
    const rewards = calculateExactRewards(gameMode, result as GameResult, false);
    
    // Apply rewards
    addCoins(rewards.coins || 0);
    addXP(rewards.xp);
    if (rewards.rankPoints && rewards.rankPoints !== 0) {
      updateRankPoints(rewards.rankPoints);
    }
    
    setGameState(prev => ({
      ...prev,
      gameEnded: true,
      winner: result === 'win' ? playerData.id : 'ai'
    }));

    // Show result toast
    const resultMessage = result === 'win' ? 'Selamat! Anda menang!' : 
                         result === 'lose' ? 'Permainan selesai. Coba lagi!' : 
                         'Permainan seri!';
    
    const rewardMessage = `+${rewards.coins || 0} koin, +${rewards.xp} XP` + 
                         (rewards.rankPoints && rewards.rankPoints !== 0 ? `, ${rewards.rankPoints > 0 ? '+' : ''}${rewards.rankPoints} RP` : '');
    
    toast.success(`${resultMessage}\nReward: ${rewardMessage}`);
  };

  const handleAITurn = () => {
    console.log('handleAITurn called:', {
      aiAutoPlay,
      isMyTurn: gameState.isMyTurn,
      currentPlayer: gameState.currentPlayer,
      playerDataId: playerData.id
    });
    
    // Check if current player is human player
    if (!aiAutoPlay || gameState.isMyTurn || gameState.currentPlayer === playerData.id) {
      console.log('Stopping AI turn: not auto play, is my turn, or current player is human');
      return;
    }
    
    setAiPlayingAnimation(true);
    
    const currentAI = gameState.players.find(p => p.id === gameState.currentPlayer);
    if (!currentAI) {
      console.log('No current AI found, stopping');
      setAiPlayingAnimation(false);
      return;
    }
    
    console.log(`Current AI: ${currentAI.name} (${currentAI.id})`);

    // Determine if AI can play (simplified logic)
    const canPlay = gameState.board.length === 0 || Math.random() > 0.3; // 70% chance can play
    const hasCardsInBoneyard = gameState.boneyardCount > 0;

    if (canPlay) {
      // AI can place a tile
      setAiActionPopup({
        show: true,
        player: currentAI,
        action: 'place',
        card: [Math.floor(Math.random() * 7), Math.floor(Math.random() * 7)]
      });

      setTimeout(() => {
        // Simulate AI playing a tile
        const newBoard = [...gameState.board];
        const aiTile: Tile = [Math.floor(Math.random() * 7), Math.floor(Math.random() * 7)];
        newBoard.push(aiTile);

        const currentPlayerIndex = gameState.players.findIndex(p => p.id === gameState.currentPlayer);
        const nextPlayerIndex = (currentPlayerIndex + 1) % gameState.players.length;
        const nextPlayer = gameState.players[nextPlayerIndex];

        const newHandsCount = {
          ...gameState.handsCount,
          [gameState.currentPlayer]: (gameState.handsCount[gameState.currentPlayer] || 7) - 1
        };

        setGameState(prev => ({
          ...prev,
          board: newBoard,
          currentPlayer: nextPlayer.id,
          isMyTurn: nextPlayer.id === playerData.id,
          handsCount: newHandsCount
        }));

        setAiActionPopup(prev => ({ ...prev, show: false }));
        setAiPlayingAnimation(false);
        
        // Check for AI win condition
        if (newHandsCount[gameState.currentPlayer] === 0) {
          handleGameEnd('lose');
          return;
        }
        
        // Continue AI turns only if next player is also AI (not the human player)
        const isNextPlayerHuman = nextPlayer.id === playerData.id;
        if (!isNextPlayerHuman) {
          console.log(`Next player is AI: ${nextPlayer.name}, continuing AI turn...`);
          setTimeout(() => handleAITurn(), 1500);
        } else {
          console.log('Next player is human, stopping AI loop');
        }
      }, 2000);
    } else if (hasCardsInBoneyard) {
      // AI needs to draw a card
      setAiActionPopup({
        show: true,
        player: currentAI,
        action: 'draw'
      });

      setTimeout(() => {
        // AI draws a card
        setGameState(prev => ({
          ...prev,
          boneyardCount: prev.boneyardCount - 1,
          handsCount: {
            ...prev.handsCount,
            [gameState.currentPlayer]: (prev.handsCount[gameState.currentPlayer] || 7) + 1
          }
        }));

        setAiActionPopup(prev => ({ ...prev, show: false }));
        
        // Move to next player after drawing
        const currentPlayerIndex = gameState.players.findIndex(p => p.id === gameState.currentPlayer);
        const nextPlayerIndex = (currentPlayerIndex + 1) % gameState.players.length;
        const nextPlayer = gameState.players[nextPlayerIndex];

        setGameState(prev => ({
          ...prev,
          currentPlayer: nextPlayer.id,
          isMyTurn: nextPlayer.id === playerData.id
        }));

        // Continue only if next player is AI
        if (nextPlayer.id !== playerData.id) {
          console.log(`AI ${currentAI.name} drew card, next AI: ${nextPlayer.name}`);
          setTimeout(() => handleAITurn(), 1000);
        } else {
          console.log(`AI ${currentAI.name} drew card, turn goes to human player`);
        }
      }, 1500);
    } else {
      // AI passes turn (no cards in boneyard and can't play)
      setAiActionPopup({
        show: true,
        player: currentAI,
        action: 'waiting'
      });

      setTimeout(() => {
        const currentPlayerIndex = gameState.players.findIndex(p => p.id === gameState.currentPlayer);
        const nextPlayerIndex = (currentPlayerIndex + 1) % gameState.players.length;
        const nextPlayer = gameState.players[nextPlayerIndex];

        setGameState(prev => ({
          ...prev,
          currentPlayer: nextPlayer.id,
          isMyTurn: nextPlayer.id === playerData.id
        }));

        setAiActionPopup(prev => ({ ...prev, show: false }));
        setAiPlayingAnimation(false);
        
        // Continue AI turns only if next player is also AI
        const isNextPlayerHuman = nextPlayer.id === playerData.id;
        if (!isNextPlayerHuman) {
          console.log(`AI ${currentAI.name} passed, next AI: ${nextPlayer.name}`);
          setTimeout(() => handleAITurn(), 1000);
        } else {
          console.log(`AI ${currentAI.name} passed, turn goes to human player`);
        }
      }, 1500);
    }
  };

  const handleStorePurchase = (item: any) => {
    toast.success(`Berhasil membeli ${item.name}!`);
  };

  const handleDailyRewardClaim = (reward: any) => {
    toast.success(`Berhasil claim reward: ${reward.amount} ${reward.type}!`);
  };

  const getTVScreenStyles = () => {
    if (mode === 'casual') {
      return {
        background: 'linear-gradient(to bottom, #1a1a1a 0%, #2a2a2a 100%)',
        boxShadow: `
          inset 0 0 50px rgba(0,0,0,0.8),
          0 0 0 8px #333,
          0 0 0 12px #1a1a1a,
          0 0 20px rgba(0,0,0,0.9)
        `,
        border: '4px solid #444',
        borderRadius: '15px'
      };
    }
    return {};
  };

  const getGameAreaClass = () => {
    return 'bg-gradient-to-br from-emerald-500 via-green-600 to-emerald-700';
  };

  return (
    <div 
      className={`w-full min-h-screen flex flex-col ${mode === 'casual' ? 'p-2 sm:p-4' : ''}`}
      style={{
        ...(mode === 'casual' ? getTVScreenStyles() : {}),
        width: '100vw',
        height: '100dvh',
        minWidth: '320px',
        minHeight: '100dvh',
        overflow: 'hidden auto',
        boxSizing: 'border-box'
      }}
    >
      {mode === 'casual' && (
        <div className="absolute inset-0 pointer-events-none opacity-5 z-10">
          <div className="w-full h-full animate-pulse" style={{
            backgroundImage: `
              repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px),
              repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)
            `
          }}></div>
        </div>
      )}
      
      {/* Main Game Container - Higgs Domino Style */}
      <div className="relative w-full h-full overflow-hidden">
        {/* Top Header Bar */}
        <div className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-r from-amber-600 via-orange-500 to-red-600 p-2 shadow-xl border-b-4 border-yellow-700">
          <div className="flex justify-between items-center">
            {/* Left - Back Button & Game Info */}
            <div className="flex items-center gap-3">
              <button
                onClick={onBack}
                className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors border border-white/30"
              >
                <ArrowLeft className="w-5 h-5 text-white" />
              </button>
              <div className="text-white">
                <div className="text-sm font-bold">
                  {mode === 'casual' ? 'CASUAL' : 'RANKED'}
                </div>
                {gameState.roomCode && (
                  <div className="text-xs opacity-90">#{gameState.roomCode}</div>
                )}
              </div>
            </div>

            {/* Right - Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowDailyRewards(true)}
                className="bg-purple-500/80 hover:bg-purple-600/80 p-2 rounded-lg transition-colors border border-white/30"
              >
                <Gift className="w-4 h-4 text-white" />
              </button>
              <button
                onClick={() => setShowStore(true)}
                className="bg-green-500/80 hover:bg-green-600/80 p-2 rounded-lg transition-colors border border-white/30"
              >
                <ShoppingCart className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        </div>

        {/* Game Table Container */}
        <div className="absolute inset-0 pt-16">
          <div className="w-full h-full bg-gradient-to-br from-emerald-600 via-green-600 to-emerald-700 relative overflow-hidden">
            {/* Modern Felt Table Texture */}
            <div className="absolute inset-0 bg-gradient-to-br from-transparent via-emerald-800/30 to-green-900/40"></div>
            <div className="absolute inset-0 bg-gradient-radial from-transparent via-transparent to-black/10"></div>
            
            {/* Dynamic Table Border with Glow */}
            <div className="absolute inset-4 border-4 border-gradient-to-r from-yellow-400/40 via-amber-500/40 to-yellow-400/40 rounded-3xl shadow-inner backdrop-blur-sm">
              <div className="absolute inset-0 border-2 border-yellow-300/20 rounded-3xl animate-pulse"></div>
            </div>
            
            {/* Floating Corner Decorations with Animation */}
            <div className="absolute top-8 left-8 w-20 h-20 bg-gradient-to-br from-yellow-400/40 to-amber-600/40 rounded-full blur-lg animate-pulse"></div>
            <div className="absolute top-8 right-8 w-20 h-20 bg-gradient-to-bl from-orange-400/40 to-red-500/40 rounded-full blur-lg animate-pulse" style={{ animationDelay: '0.5s' }}></div>
            <div className="absolute bottom-8 left-8 w-20 h-20 bg-gradient-to-tr from-emerald-400/40 to-green-500/40 rounded-full blur-lg animate-pulse" style={{ animationDelay: '1s' }}></div>
            <div className="absolute bottom-8 right-8 w-20 h-20 bg-gradient-to-tl from-blue-400/40 to-indigo-500/40 rounded-full blur-lg animate-pulse" style={{ animationDelay: '1.5s' }}></div>
            
            {/* Subtle Pattern Overlay */}
            <div className="absolute inset-0 opacity-10" style={{
              backgroundImage: `radial-gradient(circle at 25% 25%, rgba(255,255,255,0.1) 1px, transparent 1px),
                               radial-gradient(circle at 75% 75%, rgba(255,255,255,0.1) 1px, transparent 1px)`,
              backgroundSize: '40px 40px'
            }}></div>

            {/* Player Top */}
            <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-20">
              {gameState.players[1] && (
                <div className="flex flex-col items-center">
                  {/* Profile sesuai referensi - Format baru */}
                  <div className="flex items-start gap-2">
                    {/* Profile bulat */}
                    <div className="relative">
                      {/* Timer berputar ketika giliran pemain */}
                      {gameState.currentPlayer === gameState.players[1].id && (
                        <div className="absolute inset-0 w-16 h-16 rounded-full">
                          <svg className="w-full h-full transform -rotate-90 animate-spin" viewBox="0 0 64 64">
                            <circle
                              cx="32"
                              cy="32"
                              r="30"
                              fill="none"
                              stroke="url(#timerGradient)"
                              strokeWidth="4"
                              strokeLinecap="round"
                              strokeDasharray="188"
                              strokeDashoffset="47"
                              className="opacity-90"
                            />
                            <defs>
                              <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#f59e0b" />
                                <stop offset="50%" stopColor="#fbbf24" />
                                <stop offset="100%" stopColor="#f97316" />
                              </linearGradient>
                            </defs>
                          </svg>
                          {/* Timer angka di tengah */}
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-yellow-300 font-black text-lg drop-shadow-lg">
                              {gameState.turnTimeLeft || 10}
                            </span>
                          </div>
                        </div>
                      )}
                      
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-400 to-red-600 p-1 shadow-xl">
                        <img
                          src="/images/w6_new.png"
                          alt={gameState.players[1].name}
                          className="w-full h-full rounded-full border-2 border-white object-cover"
                        />
                      </div>
                      {/* Permata dalam bulatan kecil */}
                      <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-br from-blue-400 to-purple-600 rounded-full flex items-center justify-center border-2 border-white shadow-lg">
                        <span className="text-white text-xs">💎</span>
                      </div>
                    </div>
                    
                    {/* Nomor di area coklat */}
                    <div className="bg-gradient-to-r from-amber-800 to-orange-900 text-white font-black text-lg px-3 py-2 rounded-lg shadow-lg border border-yellow-600">
                      {gameState.handsCount[gameState.players[1].id] || 7}
                    </div>
                  </div>
                  
                  {/* Nama dan koin di bawah */}
                  <div className="text-center mt-2">
                    <div className="text-white font-bold text-sm drop-shadow-lg">{gameState.players[1].name}</div>
                    <div className="flex items-center justify-center gap-1 mt-1">
                      <span className="text-yellow-400 text-xs">🪙</span>
                      <span className="text-yellow-300 text-xs font-semibold">7.74M</span>
                    </div>
                  </div>
                  
                  {/* Player Cards - Face Down & Curved */}
                  <div className="flex gap-0.5 mb-1 perspective-1000">
                    {Array.from({ length: gameState.handsCount[gameState.players[1].id] || 7 }, (_, i) => (
                      <div 
                        key={i} 
                        className="w-5 h-8 transform rotate-180 transition-all duration-500 hover:scale-105"
                        style={{
                          transformOrigin: 'center bottom',
                          transform: `rotate(180deg) rotateY(${(i - 3) * 2}deg) translateZ(${Math.abs(i - 3) * -1}px)`
                        }}
                      >
                        <div className="w-full h-full bg-gradient-to-b from-amber-700 via-orange-800 to-red-900 rounded border border-amber-500 shadow-lg relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-br from-orange-600/30 to-transparent"></div>
                          <div className="absolute top-0.5 left-0.5 w-0.5 h-0.5 bg-yellow-300 rounded-full opacity-60"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Player Left */}
            <div className="absolute left-6 top-1/2 transform -translate-y-1/2 z-20">
              {gameState.players[2] && (
                <div className="flex items-center gap-3">
                  {/* Profile sesuai referensi - Format baru */}
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex items-start gap-2">
                      {/* Profile bulat */}
                      <div className="relative">
                        {/* Timer berputar ketika giliran pemain */}
                        {gameState.currentPlayer === gameState.players[2].id && (
                          <div className="absolute inset-0 w-12 h-12 rounded-full">
                            <svg className="w-full h-full transform -rotate-90 animate-spin" viewBox="0 0 48 48">
                              <circle
                                cx="24"
                                cy="24"
                                r="22"
                                fill="none"
                                stroke="url(#timerGradientLeft)"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeDasharray="138"
                                strokeDashoffset="35"
                                className="opacity-90"
                              />
                              <defs>
                                <linearGradient id="timerGradientLeft" x1="0%" y1="0%" x2="100%" y2="100%">
                                  <stop offset="0%" stopColor="#f59e0b" />
                                  <stop offset="50%" stopColor="#fbbf24" />
                                  <stop offset="100%" stopColor="#f97316" />
                                </linearGradient>
                              </defs>
                            </svg>
                            {/* Timer angka di tengah */}
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-yellow-300 font-black text-sm drop-shadow-lg">
                                {gameState.turnTimeLeft || 10}
                              </span>
                            </div>
                          </div>
                        )}
                        
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-red-600 p-1 shadow-xl">
                          <img
                            src="/images/w2_new.png"
                            alt={gameState.players[2].name}
                            className="w-full h-full rounded-full border-2 border-white object-cover"
                          />
                        </div>
                        {/* Permata dalam bulatan kecil */}
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-blue-400 to-purple-600 rounded-full flex items-center justify-center border-2 border-white shadow-lg">
                          <span className="text-white text-[10px]">💎</span>
                        </div>
                      </div>
                      
                      {/* Nomor di area coklat */}
                      <div className="bg-gradient-to-r from-amber-800 to-orange-900 text-white font-black text-sm px-2 py-1 rounded-lg shadow-lg border border-yellow-600">
                        {gameState.handsCount[gameState.players[2].id] || 7}
                      </div>
                    </div>
                    
                    {/* Nama dan koin di bawah */}
                    <div className="text-center">
                      <div className="text-white font-bold text-xs drop-shadow-lg">{gameState.players[2].name}</div>
                      <div className="flex items-center justify-center gap-1 mt-0.5">
                        <span className="text-yellow-400 text-[10px]">🪙</span>
                        <span className="text-yellow-300 text-[10px] font-semibold">5.2M</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Player Cards - Vertical & Curved */}
                  <div className="flex flex-col gap-0.5">
                    {Array.from({ length: gameState.handsCount[gameState.players[2].id] || 7 }, (_, i) => (
                      <div 
                        key={i} 
                        className="w-8 h-5 transition-all duration-500 hover:scale-105"
                        style={{
                          transformOrigin: 'left center',
                          transform: `rotateZ(-90deg) rotateX(${(i - 3) * 3}deg) translateY(${Math.abs(i - 3) * -0.5}px)`
                        }}
                      >
                        <div className="w-full h-full bg-gradient-to-br from-amber-700 via-orange-800 to-red-900 rounded border border-amber-500 shadow-lg relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-br from-orange-600/30 to-transparent"></div>
                          <div className="absolute top-0.5 left-0.5 w-0.5 h-0.5 bg-yellow-300 rounded-full opacity-60"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Player Right */}
            <div className="absolute right-6 top-1/2 transform -translate-y-1/2 z-20">
              {gameState.players[3] && (
                <div className="flex items-center gap-3">
                  {/* Player Cards - Vertical & Curved */}
                  <div className="flex flex-col gap-0.5">
                    {Array.from({ length: gameState.handsCount[gameState.players[3].id] || 7 }, (_, i) => (
                      <div 
                        key={i} 
                        className="w-8 h-5 transition-all duration-500 hover:scale-105"
                        style={{
                          transformOrigin: 'right center',
                          transform: `rotateZ(90deg) rotateX(${(i - 3) * 3}deg) translateY(${Math.abs(i - 3) * -0.5}px)`
                        }}
                      >
                        <div className="w-full h-full bg-gradient-to-br from-amber-700 via-orange-800 to-red-900 rounded border border-amber-500 shadow-lg relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-br from-orange-600/30 to-transparent"></div>
                          <div className="absolute top-0.5 right-0.5 w-0.5 h-0.5 bg-yellow-300 rounded-full opacity-60"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Player Info */}
                  <div className={`flex flex-col items-center gap-1 px-2 py-2 rounded-full shadow-xl transition-all duration-300 ${
                    gameState.currentPlayer === gameState.players[3].id 
                      ? 'bg-gradient-to-bl from-yellow-300 via-yellow-400 to-yellow-300 text-black ring-3 ring-yellow-200/50 scale-105 animate-pulse shadow-yellow-400/50' 
                      : 'bg-gradient-to-bl from-white via-gray-50 to-white text-gray-800 hover:scale-105'
                  }`}>
                    <div className="relative">
                      <img
                        src="/images/w6_new.png"
                        alt={gameState.players[3].name}
                        className="w-8 h-8 rounded-full border-2 border-white shadow-lg"
                      />
                      <div className="absolute -bottom-1 -right-1 bg-gradient-to-bl from-red-400 to-red-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-lg border border-white">
                        {gameState.handsCount[gameState.players[3].id] || 7}
                      </div>
                    </div>
                    <div className="text-xs font-bold text-center">{gameState.players[3].name}</div>
                  </div>
                </div>
              )}
            </div>

            {/* Center Playing Area */}
            <div className="absolute inset-0 flex items-center justify-center px-20 py-20 z-10">
              <div className="max-w-2xl max-h-96 flex items-center justify-center">
                {gameState.board.length > 0 ? (
                  <div className="flex gap-2 max-w-full overflow-x-auto p-6 bg-gradient-to-br from-black/20 via-emerald-800/20 to-black/20 rounded-3xl backdrop-blur-md border-2 border-yellow-400/30 shadow-2xl">
                    {gameState.board.map((tile, index) => (
                      <div 
                        key={index} 
                        className={`relative w-12 h-24 flex-shrink-0 transition-all duration-500 hover:scale-110 ${
                          justPlacedTileIndex === index ? 'animate-bounce scale-110' : ''
                        }`}
                        style={{
                          transform: `rotateY(${Math.sin(index * 0.3) * 3}deg) translateZ(${index % 2 === 0 ? '2px' : '-2px'})`
                        }}
                      >
                        <div className="w-full h-full bg-gradient-to-br from-amber-50 via-white to-amber-100 rounded-lg border-2 border-amber-600 shadow-xl flex flex-col items-center justify-center relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-transparent"></div>
                          
                          <div className="flex-1 flex items-center justify-center z-10">
                            <div className="grid grid-cols-3 gap-0.5">
                              {Array.from({ length: tile[0] }, (_, i) => (
                                <div key={i} className="w-1.5 h-1.5 bg-gradient-to-br from-gray-800 to-gray-900 rounded-full shadow-sm"></div>
                              ))}
                            </div>
                          </div>
                          
                          {/* Center divider */}
                          <div className="w-full h-0.5 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 z-10"></div>
                          
                          {/* Bottom half */}
                          <div className="flex-1 flex items-center justify-center z-10 w-full bg-gradient-to-t from-amber-50 to-white">
                            <div className="grid gap-0.5" style={{
                              gridTemplateColumns: tile[1] <= 3 ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)',
                              gridTemplateRows: tile[1] <= 1 ? '1fr' : tile[1] <= 3 ? 'repeat(2, 1fr)' : 'repeat(2, 1fr)'
                            }}>
                              {Array.from({ length: tile[1] }, (_, i) => (
                                <div key={i} className="w-1.5 h-1.5 bg-gradient-to-br from-gray-800 to-black rounded-full shadow-md"></div>
                              ))}
                            </div>
                          </div>
                          
                          {/* Glow effect for recently placed tile */}
                          {justPlacedTileIndex === index && (
                            <div className="absolute inset-0 border-2 border-yellow-400 rounded-xl animate-pulse shadow-yellow-400/50 shadow-lg"></div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-white/90 bg-gradient-to-br from-green-800/30 via-emerald-700/30 to-green-800/30 p-6 rounded-2xl backdrop-blur-sm border border-yellow-400/20 shadow-xl">
                    <div className="text-lg font-bold mb-1 text-yellow-300">Area Bermain</div>
                    <div className="text-sm text-green-100">Letakkan domino pertama</div>
                  </div>
                )}
              </div>
            </div>

            {/* Player Bottom (Main Player) */}
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-30">
              {gameState.players[0] && (
                <div className="flex flex-col items-center">
                  {/* Turn Indicator */}
                  {gameState.isMyTurn && (
                    <div className="mb-4">
                      <div className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-300 text-black font-bold px-8 py-3 rounded-2xl shadow-2xl animate-pulse ring-4 ring-yellow-200/50 border-2 border-yellow-500">
                        ✨ GILIRAN ANDA! ✨
                      </div>
                    </div>
                  )}

                  {/* Player Cards - Face Up & Fan Style */}
                  <div className="flex gap-0 mb-4 perspective-1000" style={{ transformStyle: 'preserve-3d' }}>
                    {gameState.myHand.map((tile, index) => (
                      <div
                        key={index}
                        className={`
                          relative transition-all duration-500 w-9 h-18 cursor-pointer flex-shrink-0
                          ${selectedTile === index ? 'scale-110 -translate-y-3 z-20 ring-3 ring-yellow-400/70 shadow-yellow-400/50' : 'hover:scale-105 hover:-translate-y-1'}
                        `}
                        style={{
                          transformOrigin: 'center bottom',
                          transform: `${selectedTile === index ? 'scale(1.1) translateY(-12px)' : ''} rotateZ(${(index - gameState.myHand.length / 2) * 3}deg) rotateY(${(index - gameState.myHand.length / 2) * 2}deg) translateZ(${Math.abs(index - gameState.myHand.length / 2) * -2}px)`,
                          zIndex: selectedTile === index ? 20 : 10 - Math.abs(index - gameState.myHand.length / 2)
                        }}
                        onClick={() => gameState.isMyTurn && setSelectedTile(selectedTile === index ? null : index)}
                      >
                        <div className="w-full h-full bg-gradient-to-br from-amber-50 via-white to-amber-100 rounded-xl border-2 border-amber-600 shadow-xl flex flex-col items-center justify-center relative overflow-hidden transform-gpu">
                          {/* Modern card shine effect */}
                          <div className="absolute inset-0 bg-gradient-to-br from-white/50 via-transparent to-transparent"></div>
                          {selectedTile === index && (
                            <div className="absolute inset-0 bg-gradient-to-br from-yellow-300/40 via-yellow-200/30 to-transparent animate-pulse border-2 border-yellow-400 rounded-xl"></div>
                          )}
                          
                          {/* Top half */}
                          <div className="flex-1 flex items-center justify-center z-10 w-full bg-gradient-to-b from-amber-50 to-white relative">
                            <div className="grid gap-0.5" style={{
                              gridTemplateColumns: tile[0] <= 3 ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)',
                              gridTemplateRows: tile[0] <= 1 ? '1fr' : tile[0] <= 3 ? 'repeat(2, 1fr)' : 'repeat(2, 1fr)'
                            }}>
                              {Array.from({ length: tile[0] }, (_, i) => (
                                <div key={i} className="w-1.5 h-1.5 bg-gradient-to-br from-gray-800 to-black rounded-full shadow-md"></div>
                              ))}
                            </div>
                            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-4 h-0.5 bg-gradient-to-r from-transparent via-amber-500 to-transparent"></div>
                          </div>
                          
                          <div className="w-full h-0.5 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
                          </div>
                          
                          <div className="flex-1 flex items-center justify-center z-10">
                            <div className="grid grid-cols-3 gap-0.5">
                              {Array.from({ length: tile[1] }, (_, i) => (
                                <div key={i} className="w-1.5 h-1.5 bg-gradient-to-br from-gray-800 to-gray-900 rounded-full shadow-sm"></div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Profile sesuai referensi - Format baru ANDA */}
                  <div className="flex flex-col items-center gap-2 mb-4">
                    <div className="flex items-start gap-2">
                      {/* Profile bulat */}
                      <div className="relative">
                        {/* Timer berputar ketika giliran ANDA */}
                        {gameState.isMyTurn && (
                          <div className="absolute inset-0 w-16 h-16 rounded-full">
                            <svg className="w-full h-full transform -rotate-90 animate-spin" viewBox="0 0 64 64">
                              <circle
                                cx="32"
                                cy="32"
                                r="30"
                                fill="none"
                                stroke="url(#timerGradientYou)"
                                strokeWidth="4"
                                strokeLinecap="round"
                                strokeDasharray="188"
                                strokeDashoffset="47"
                                className="opacity-90"
                              />
                              <defs>
                                <linearGradient id="timerGradientYou" x1="0%" y1="0%" x2="100%" y2="100%">
                                  <stop offset="0%" stopColor="#f59e0b" />
                                  <stop offset="50%" stopColor="#fbbf24" />
                                  <stop offset="100%" stopColor="#f97316" />
                                </linearGradient>
                              </defs>
                            </svg>
                            {/* Timer angka di tengah */}
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-yellow-300 font-black text-lg drop-shadow-lg">
                                {gameState.turnTimeLeft || 10}
                              </span>
                            </div>
                          </div>
                        )}
                        
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-400 to-red-600 p-1 shadow-xl">
                          <img
                            src="/images/w2_new.png"
                            alt="ANDA"
                            className="w-full h-full rounded-full border-2 border-white object-cover"
                          />
                        </div>
                        {/* Permata dalam bulatan kecil */}
                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-br from-blue-400 to-purple-600 rounded-full flex items-center justify-center border-2 border-white shadow-lg">
                          <span className="text-white text-xs">💎</span>
                        </div>
                      </div>
                      
                      {/* Nomor di area coklat */}
                      <div className="bg-gradient-to-r from-amber-800 to-orange-900 text-white font-black text-lg px-3 py-2 rounded-lg shadow-lg border border-yellow-600">
                        {gameState.myHand.length}
                      </div>
                    </div>
                    
                    {/* Nama dan koin di bawah */}
                    <div className="text-center">
                      <div className="text-white font-bold text-sm drop-shadow-lg">ANDA</div>
                      <div className="flex items-center justify-center gap-1 mt-1">
                        <span className="text-yellow-400 text-xs">🪙</span>
                        <span className="text-yellow-300 text-xs font-semibold">12.5M</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  {gameState.isMyTurn && (
                    <div className="flex justify-center gap-4">
                      {selectedTile !== null && gameState.board.length > 0 && (
                        <React.Fragment>
                          <button
                            onClick={() => playTile(selectedTile, 'left')}
                            className="group relative bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold px-8 py-4 rounded-2xl shadow-xl border-2 border-emerald-300/50 transition-all duration-300 active:scale-95 hover:scale-105 hover:shadow-emerald-400/50 overflow-hidden"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <span className="relative z-10 flex items-center gap-2">
                              <span className="text-lg">⬅️</span>
                              <span>KIRI</span>
                            </span>
                          </button>
                          <button
                            onClick={() => playTile(selectedTile, 'right')}
                            className="group relative bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-600 hover:from-blue-400 hover:to-indigo-500 text-white font-bold px-8 py-4 rounded-2xl shadow-xl border-2 border-blue-300/50 transition-all duration-300 active:scale-95 hover:scale-105 hover:shadow-blue-400/50 overflow-hidden"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            <span className="relative z-10 flex items-center gap-2">
                              <span>KANAN</span>
                              <span className="text-lg">➡️</span>
                            </span>
                          </button>
                        </React.Fragment>
                      )}
                      {selectedTile !== null && gameState.board.length === 0 && (
                        <button
                          onClick={() => playTile(selectedTile, 'left')}
                          className="group relative bg-gradient-to-r from-yellow-500 via-amber-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-white font-bold px-10 py-4 rounded-2xl shadow-xl border-2 border-yellow-300/50 transition-all duration-300 active:scale-95 hover:scale-105 hover:shadow-yellow-400/50 overflow-hidden"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                          <span className="relative z-10 flex items-center gap-2">
                            <span className="text-lg">🎯</span>
                            <span>LETAKKAN</span>
                          </span>
                        </button>
                      )}
                      <button
                        onClick={drawTile}
                        disabled={gameState.boneyardCount === 0}
                        className="group relative bg-gradient-to-r from-purple-500 via-violet-500 to-purple-600 hover:from-purple-400 hover:to-violet-500 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white font-bold px-6 py-4 rounded-2xl shadow-xl border-2 border-purple-300/50 disabled:border-gray-300/50 transition-all duration-300 active:scale-95 hover:scale-105 disabled:hover:scale-100 hover:shadow-purple-400/50 overflow-hidden disabled:opacity-60"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <span className="relative z-10 flex items-center gap-2">
                          <img 
                            src="/images/wooden-domino.png" 
                            alt="Domino" 
                            className="w-5 h-5 object-contain"
                          />
                          <span>AMBIL ({gameState.boneyardCount})</span>
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showStore && (
        <GameStore
          isOpen={showStore}
          onClose={() => setShowStore(false)}
        />
      )}

      {showDailyRewards && (
        <DailyRewardSystem
          isOpen={showDailyRewards}
          onClose={() => setShowDailyRewards(false)}
        />
      )}

      {aiActionPopup.show && aiActionPopup.player && !gameState.isMyTurn && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-gradient-to-b from-amber-900 via-orange-900 to-red-900 rounded-lg p-3 border-2 border-yellow-400 shadow-2xl relative overflow-hidden max-w-xs w-72 animate-in zoom-in-95 duration-300">
            
            <div 
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: "url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSIjRDk3NzA2IiBmaWxsLW9wYWNpdHk9IjAuMyI+PHBhdGggZD0iTTQwIDQwYzEzLjgwNyAwIDI1LTExLjE5MyAyNS0yNVM1My44MDcgMCA0MCAwIDE1IDExLjE5MyAxNSAyNXMxMS4xOTMgMjUgMjUgMjV6bTAgNDBjMTMuODA3IDAgMjUtMTEuMTkzIDI1LTI1UzUzLjgwNyA0MCA0MCA0MHMtMjUgMTEuMTkzLTI1IDI1czExLjE5MyAyNSAyNSAyNXoiLz48L2c+PC9zdmc+')"
              }}
            ></div>

            <div className="relative z-10">
              <div className="text-center mb-4">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-yellow-400/20 rounded-full mb-2 border-2 border-yellow-400/30">
                  {aiActionPopup.action === 'place' && <span className="text-yellow-200 text-xl">🎯</span>}
                  {aiActionPopup.action === 'draw' && <span className="text-yellow-200 text-xl">🃏</span>}
                  {aiActionPopup.action === 'victory' && <span className="text-yellow-200 text-xl">🏆</span>}
                  {aiActionPopup.action === 'waiting' && <span className="text-orange-200 text-xl animate-spin">⏳</span>}
                </div>
                <h2 className="text-xl font-black text-yellow-200 mb-2 drop-shadow-lg">
                  {aiActionPopup.player.name.toUpperCase()}
                </h2>
                <p className="text-sm font-bold text-yellow-100/90">
                  {aiActionPopup.action === 'place' ? 'Cari Strategi!' : 
                   aiActionPopup.action === 'draw' ? 'Power Up!' :
                   aiActionPopup.action === 'victory' ? 'Selamat!' : 
                   aiActionPopup.action === 'waiting' ? 'Tunggu!' : 'Cari Strategi!'}
                </p>
              </div>

              <div className="bg-black/30 backdrop-blur-sm rounded-lg p-3 mb-4 border border-yellow-400/30">
                {aiActionPopup.action === 'place' && aiActionPopup.card && (
                  <React.Fragment>
                    <div className="text-yellow-100 text-xs mb-1 flex items-center">
                      <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full mr-2"></div>
                      Kartu: {aiActionPopup.card[0]}-{aiActionPopup.card[1]}
                    </div>
                    <div className="text-green-300 text-xs mb-1 flex items-center">
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-2"></div>
                      Execute!
                    </div>
                  </React.Fragment>
                )}
                {aiActionPopup.action === 'draw' && (
                  <div className="text-blue-300 text-xs flex items-center">
                    <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mr-2"></div>
                    Mengambil kartu baru...
                  </div>
                )}
              </div>

              <div className="flex justify-center mb-4">
                <img 
                  src="/images/w6_new.png"
                  alt={aiActionPopup.player.name}
                  className="w-16 h-20 object-contain drop-shadow-lg"
                />
              </div>

              <div className="text-center">
                <div className="text-yellow-200 font-bold text-sm">
                  {aiActionPopup.action === 'place' && '🚀 Perfect!'}
                  {aiActionPopup.action === 'draw' && '⭐ Reload!'}
                  {aiActionPopup.action === 'victory' && '🎉 Victory!'}
                  {aiActionPopup.action === 'waiting' && '⏳ Waiting!'}
                  {!['place', 'draw', 'victory', 'waiting'].includes(aiActionPopup.action) && '🚀 Perfect!'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DominoGameLive;