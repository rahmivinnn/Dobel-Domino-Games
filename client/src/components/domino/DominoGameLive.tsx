import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowLeft, Users, Crown, Settings, Gift, Volume2, VolumeX, Star, Coins, Gem, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import UnityButton from '../ui/UnityButton';
import EconomyDisplay from '../economy/EconomyDisplay';
import GameStore from '../economy/GameStore';
import DailyRewardSystem from '../economy/DailyRewardSystem';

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

    // Start AI turn after delay
    setTimeout(() => {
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
    toast.success('Kartu berhasil diambil!');
    
    // Start AI turn
    setTimeout(() => {
      handleAITurn();
    }, 1000);
  };

  const handleAITurn = () => {
    if (!aiAutoPlay || gameState.isMyTurn) return;
    
    setAiPlayingAnimation(true);
    
    const currentAI = gameState.players.find(p => p.id === gameState.currentPlayer);
    if (!currentAI) return;

    // Show AI action popup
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

      setGameState(prev => ({
        ...prev,
        board: newBoard,
        currentPlayer: nextPlayer.id,
        isMyTurn: nextPlayer.id === playerData.id,
        handsCount: {
          ...prev.handsCount,
          [gameState.currentPlayer]: (prev.handsCount[gameState.currentPlayer] || 7) - 1
        }
      }));

      setAiActionPopup(prev => ({ ...prev, show: false }));
      setAiPlayingAnimation(false);
    }, 2000);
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
          <div className="w-full h-full bg-gradient-to-br from-green-600 via-green-700 to-green-800 relative overflow-hidden">
            {/* Table Pattern */}
            <div 
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23064e3b' fill-opacity='0.2'%3E%3Cpath d='M30 30c11 0 20-9 20-20S41 0 30 0 10 9 10 20s9 20 20 20z'/%3E%3C/g%3E%3C/svg%3E")`
              }}
            ></div>

            {/* Player Top */}
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
              {gameState.players[1] && (
                <div className="flex flex-col items-center">
                  {/* Player Cards - Face Down & Rotated */}
                  <div className="flex gap-0.5 mb-2">
                    {Array.from({ length: gameState.handsCount[gameState.players[1].id] || 7 }, (_, i) => (
                      <div key={i} className="w-6 h-10 bg-gradient-to-b from-amber-900 to-amber-800 rounded border border-amber-600 shadow-sm transform rotate-180">
                        <div className="w-full h-full bg-gradient-to-br from-orange-800 to-red-900 rounded"></div>
                      </div>
                    ))}
                  </div>
                  {/* Player Info */}
                  <div className={`flex items-center gap-2 px-3 py-1 rounded-lg shadow-lg ${
                    gameState.currentPlayer === gameState.players[1].id ? 'bg-yellow-400 text-black ring-2 ring-yellow-300 animate-pulse' : 'bg-white/90 text-gray-800'
                  }`}>
                    <img
                      src="/images/karakterr1.png"
                      alt={gameState.players[1].name}
                      className="w-8 h-8 rounded-full border-2 border-white"
                    />
                    <div className="text-xs font-bold">{gameState.players[1].name}</div>
                    <div className="bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {gameState.handsCount[gameState.players[1].id] || 7}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Player Left */}
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
              {gameState.players[2] && (
                <div className="flex items-center gap-2">
                  {/* Player Info */}
                  <div className={`flex items-center gap-2 px-3 py-1 rounded-lg shadow-lg ${
                    gameState.currentPlayer === gameState.players[2].id ? 'bg-yellow-400 text-black ring-2 ring-yellow-300 animate-pulse' : 'bg-white/90 text-gray-800'
                  }`}>
                    <img
                      src="/images/karakterr4.png"
                      alt={gameState.players[2].name}
                      className="w-8 h-8 rounded-full border-2 border-white"
                    />
                    <div className="text-xs font-bold">{gameState.players[2].name}</div>
                    <div className="bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {gameState.handsCount[gameState.players[2].id] || 7}
                    </div>
                  </div>
                  {/* Player Cards - Vertical & Face Down */}
                  <div className="flex flex-col gap-0.5">
                    {Array.from({ length: gameState.handsCount[gameState.players[2].id] || 7 }, (_, i) => (
                      <div key={i} className="w-10 h-6 bg-gradient-to-r from-amber-900 to-amber-800 rounded border border-amber-600 shadow-sm transform -rotate-90">
                        <div className="w-full h-full bg-gradient-to-br from-orange-800 to-red-900 rounded"></div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Player Right */}
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              {gameState.players[3] && (
                <div className="flex items-center gap-2">
                  {/* Player Cards - Vertical & Face Down */}
                  <div className="flex flex-col gap-0.5">
                    {Array.from({ length: gameState.handsCount[gameState.players[3].id] || 7 }, (_, i) => (
                      <div key={i} className="w-10 h-6 bg-gradient-to-r from-amber-900 to-amber-800 rounded border border-amber-600 shadow-sm transform rotate-90">
                        <div className="w-full h-full bg-gradient-to-br from-orange-800 to-red-900 rounded"></div>
                      </div>
                    ))}
                  </div>
                  {/* Player Info */}
                  <div className={`flex items-center gap-2 px-3 py-1 rounded-lg shadow-lg ${
                    gameState.currentPlayer === gameState.players[3].id ? 'bg-yellow-400 text-black ring-2 ring-yellow-300 animate-pulse' : 'bg-white/90 text-gray-800'
                  }`}>
                    <img
                      src="/images/karakterr5.png"
                      alt={gameState.players[3].name}
                      className="w-8 h-8 rounded-full border-2 border-white"
                    />
                    <div className="text-xs font-bold">{gameState.players[3].name}</div>
                    <div className="bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                      {gameState.handsCount[gameState.players[3].id] || 7}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Center Playing Area */}
            <div className="absolute inset-0 flex items-center justify-center px-32 py-24">
              <div className="w-full h-full flex items-center justify-center">
                {gameState.board.length > 0 ? (
                  <div className="flex gap-1 max-w-full overflow-x-auto p-4 bg-black/10 rounded-xl backdrop-blur-sm">
                    {gameState.board.map((tile, index) => (
                      <div key={index} className="relative w-12 h-24 flex-shrink-0">
                        <div className="w-full h-full bg-gradient-to-br from-amber-100 via-orange-100 to-amber-200 rounded-lg border-2 border-amber-600 shadow-xl flex flex-col items-center justify-center">
                          <div className="flex-1 flex items-center justify-center">
                            <div className="grid grid-cols-3 gap-0.5">
                              {Array.from({ length: tile[0] }, (_, i) => (
                                <div key={i} className="w-2 h-2 bg-gray-800 rounded-full shadow-sm"></div>
                              ))}
                            </div>
                          </div>
                          <div className="w-full h-px bg-amber-600"></div>
                          <div className="flex-1 flex items-center justify-center">
                            <div className="grid grid-cols-3 gap-0.5">
                              {Array.from({ length: tile[1] }, (_, i) => (
                                <div key={i} className="w-2 h-2 bg-gray-800 rounded-full shadow-sm"></div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-white/70 bg-black/20 p-8 rounded-xl backdrop-blur-sm">
                    <div className="text-lg font-bold">Area Bermain</div>
                    <div className="text-sm">Letakkan domino pertama untuk memulai</div>
                  </div>
                )}
              </div>
            </div>

            {/* Player Bottom (Main Player) */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
              {gameState.players[0] && (
                <div className="flex flex-col items-center">
                  {/* Player Info */}
                  <div className={`flex items-center gap-2 px-3 py-2 rounded-lg shadow-lg mb-3 ${
                    gameState.isMyTurn ? 'bg-yellow-400 text-black ring-2 ring-yellow-300 animate-pulse' : 'bg-white/90 text-gray-800'
                  }`}>
                    <img
                      src="/images/karakterr.png"
                      alt="ANDA"
                      className="w-10 h-10 rounded-full border-2 border-white"
                    />
                    <div className="text-sm font-bold">ANDA</div>
                    <div className="bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                      {gameState.myHand.length}
                    </div>
                  </div>

                  {/* Turn Indicator */}
                  {gameState.isMyTurn && (
                    <div className="mb-2">
                      <div className="bg-yellow-400 text-black font-bold px-4 py-2 rounded-lg shadow-lg animate-pulse">
                        GILIRAN ANDA!
                      </div>
                    </div>
                  )}

                  {/* Player Cards - Face Up */}
                  <div className="flex gap-1 mb-4">
                    {gameState.myHand.map((tile, index) => (
                      <div
                        key={index}
                        className={`
                          relative transition-all duration-300 transform w-10 h-20 cursor-pointer hover:scale-105 hover:-translate-y-2 flex-shrink-0
                          ${selectedTile === index ? 'scale-105 -translate-y-2 ring-2 ring-yellow-400' : ''}
                        `}
                        onClick={() => gameState.isMyTurn && setSelectedTile(selectedTile === index ? null : index)}
                      >
                        <div className="w-full h-full bg-gradient-to-br from-amber-100 via-orange-100 to-amber-200 rounded-lg border-2 border-amber-600 shadow-lg flex flex-col items-center justify-center">
                          <div className="flex-1 flex items-center justify-center">
                            <div className="grid grid-cols-3 gap-0.5">
                              {Array.from({ length: tile[0] }, (_, i) => (
                                <div key={i} className="w-1.5 h-1.5 bg-gray-800 rounded-full"></div>
                              ))}
                            </div>
                          </div>
                          <div className="w-full h-px bg-amber-600"></div>
                          <div className="flex-1 flex items-center justify-center">
                            <div className="grid grid-cols-3 gap-0.5">
                              {Array.from({ length: tile[1] }, (_, i) => (
                                <div key={i} className="w-1.5 h-1.5 bg-gray-800 rounded-full"></div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Action Buttons */}
                  {gameState.isMyTurn && (
                    <div className="flex justify-center gap-3">
                      {selectedTile !== null && gameState.board.length > 0 && (
                        <React.Fragment>
                          <button
                            onClick={() => playTile(selectedTile, 'left')}
                            className="bg-gradient-to-b from-blue-400 to-blue-600 hover:from-blue-500 hover:to-blue-700 text-white font-bold px-6 py-3 rounded-lg shadow-xl border-2 border-blue-300 transition-all active:scale-95"
                          >
                            KIRI
                          </button>
                          <button
                            onClick={() => playTile(selectedTile, 'right')}
                            className="bg-gradient-to-b from-blue-400 to-blue-600 hover:from-blue-500 hover:to-blue-700 text-white font-bold px-6 py-3 rounded-lg shadow-xl border-2 border-blue-300 transition-all active:scale-95"
                          >
                            KANAN
                          </button>
                        </React.Fragment>
                      )}
                      {selectedTile !== null && gameState.board.length === 0 && (
                        <button
                          onClick={() => playTile(selectedTile, 'left')}
                          className="bg-gradient-to-b from-green-400 to-green-600 hover:from-green-500 hover:to-green-700 text-white font-bold px-8 py-3 rounded-lg shadow-xl border-2 border-green-300 transition-all active:scale-95"
                        >
                          LETAKKAN
                        </button>
                      )}
                      <button
                        onClick={drawTile}
                        disabled={gameState.boneyardCount === 0}
                        className="bg-gradient-to-b from-gray-500 to-gray-700 hover:from-gray-600 hover:to-gray-800 disabled:opacity-50 text-white font-bold px-6 py-3 rounded-lg shadow-xl border-2 border-gray-400 transition-all active:scale-95"
                      >
                        AMBIL ({gameState.boneyardCount})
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
          onClose={() => setShowStore(false)}
          playerCoins={playerData?.coins || 0}
          playerGems={playerData?.gems || 0}
          onPurchase={handleStorePurchase}
        />
      )}

      {showDailyRewards && (
        <DailyRewardSystem
          onClose={() => setShowDailyRewards(false)}
          loginStreak={playerData?.dailyLoginStreak || 0}
          onClaimReward={handleDailyRewardClaim}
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
                  src="/images/karakterr1.png"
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