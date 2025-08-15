import React, { useState, useEffect } from 'react';
import { ArrowLeft, Users, Volume2, VolumeX, Clock, Play, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

// Types
interface Tile {
  0: number;
  1: number;
}

interface Player {
  id: string;
  name: string;
  cards: number;
  avatar: string;
  rank?: string;
  isHuman: boolean;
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
  turnTimeLeft: number;
  waitingForPlayer: boolean;
}

interface ManualDominoGameProps {
  mode: 'casual' | 'xp' | 'ranked' | 'competitive';
  playerData: any;
  onGameEnd: (result: 'win' | 'lose' | 'draw') => void;
  onBack: () => void;
}

const ManualDominoGame: React.FC<ManualDominoGameProps> = ({ mode, playerData, onGameEnd, onBack }) => {
  const [gameState, setGameState] = useState<GameState>({
    gameStarted: false,
    isMyTurn: true,
    currentPlayer: playerData.id,
    myHand: [],
    board: [],
    players: [],
    boneyardCount: 20,
    handsCount: {},
    gameEnded: false,
    winner: null,
    turnTimeLeft: 30,
    waitingForPlayer: false
  });

  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Initialize game
  useEffect(() => {
    initializeGame();
  }, []);

  // Turn timer
  useEffect(() => {
    if (gameState.turnTimeLeft > 0 && !gameState.gameEnded && gameState.gameStarted && !gameState.waitingForPlayer) {
      const timer = setTimeout(() => {
        setGameState(prev => ({
          ...prev,
          turnTimeLeft: prev.turnTimeLeft - 1
        }));
      }, 1000);
      return () => clearTimeout(timer);
    } else if (gameState.turnTimeLeft === 0 && gameState.isMyTurn) {
      // Auto-pass when time runs out for human player
      passTurn();
    }
  }, [gameState.turnTimeLeft, gameState.gameEnded, gameState.gameStarted, gameState.waitingForPlayer, gameState.isMyTurn]);

  const initializeGame = () => {
    // Generate random hand for player
    const initialHand: Tile[] = Array.from({ length: 7 }, () => [
      Math.floor(Math.random() * 7),
      Math.floor(Math.random() * 7)
    ]);

    // Create human-like players (no AI behavior)
    const humanPlayers: Player[] = [];
    const playerNames = ['Rudi', 'Sari', 'Budi'];
    const avatars = ['/images/w2.png', '/images/w6.png', '/images/w1_1755234922892.png'];
    
    for (let i = 0; i < 3; i++) {
      humanPlayers.push({
        id: `player${i + 1}`,
        name: playerNames[i],
        cards: 7,
        avatar: avatars[i],
        rank: mode === 'ranked' || mode === 'competitive' ? `${['Gold', 'Platinum', 'Diamond'][i]} II` : undefined,
        isHuman: true
      });
    }

    const allPlayers: Player[] = [
      {
        id: playerData.id,
        name: playerData.username,
        cards: 7,
        avatar: '/images/w2.png',
        rank: mode === 'ranked' || mode === 'competitive' ? playerData.rank : undefined,
        isHuman: true
      },
      ...humanPlayers
    ];

    const initialHandsCount: { [playerId: string]: number } = {};
    allPlayers.forEach(player => {
      initialHandsCount[player.id] = 7;
    });

    setGameState({
      gameStarted: true,
      isMyTurn: true,
      currentPlayer: playerData.id,
      myHand: initialHand,
      board: [],
      players: allPlayers,
      boneyardCount: 20,
      handsCount: initialHandsCount,
      gameEnded: false,
      winner: null,
      turnTimeLeft: 30,
      waitingForPlayer: false
    });

    toast.success(`Game ${mode.toUpperCase()} dimulai!`);
  };

  const playTile = (tileIndex: number, side: 'left' | 'right') => {
    if (!gameState.isMyTurn || tileIndex === null || gameState.gameEnded) return;

    const tile = gameState.myHand[tileIndex];
    if (!tile) return;

    // Update board and hand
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

    // Find next player
    const currentIndex = gameState.players.findIndex(p => p.id === gameState.currentPlayer);
    const nextIndex = (currentIndex + 1) % gameState.players.length;
    const nextPlayer = gameState.players[nextIndex];

    // Update game state
    setGameState(prev => ({
      ...prev,
      myHand: newHand,
      board: newBoard,
      isMyTurn: false,
      currentPlayer: nextPlayer.id,
      handsCount: {
        ...prev.handsCount,
        [playerData.id]: newHand.length
      },
      turnTimeLeft: 30,
      waitingForPlayer: true
    }));

    setSelectedTile(null);

    // Check for win
    if (newHand.length === 0) {
      setTimeout(() => {
        setGameState(prev => ({ ...prev, gameEnded: true, winner: playerData.id }));
        onGameEnd('win');
      }, 1000);
      return;
    }

    toast.success(`Anda memainkan kartu [${tile[0]}|${tile[1]}]`);
  };

  const drawTile = () => {
    if (!gameState.isMyTurn || gameState.boneyardCount === 0 || gameState.gameEnded) return;

    const newTile: Tile = [
      Math.floor(Math.random() * 7),
      Math.floor(Math.random() * 7)
    ];

    const newHand = [...gameState.myHand, newTile];

    // Find next player
    const currentIndex = gameState.players.findIndex(p => p.id === gameState.currentPlayer);
    const nextIndex = (currentIndex + 1) % gameState.players.length;
    const nextPlayer = gameState.players[nextIndex];

    setGameState(prev => ({
      ...prev,
      myHand: newHand,
      boneyardCount: prev.boneyardCount - 1,
      isMyTurn: false,
      currentPlayer: nextPlayer.id,
      handsCount: {
        ...prev.handsCount,
        [playerData.id]: newHand.length
      },
      turnTimeLeft: 30,
      waitingForPlayer: true
    }));

    toast.success(`Anda mengambil kartu [${newTile[0]}|${newTile[1]}]`);
  };

  const passTurn = () => {
    // Find next player
    const currentIndex = gameState.players.findIndex(p => p.id === gameState.currentPlayer);
    const nextIndex = (currentIndex + 1) % gameState.players.length;
    const nextPlayer = gameState.players[nextIndex];

    setGameState(prev => ({
      ...prev,
      isMyTurn: false,
      currentPlayer: nextPlayer.id,
      turnTimeLeft: 30,
      waitingForPlayer: true
    }));

    toast.info('Anda melewati giliran');
  };

  // Manual player action simulation
  const simulatePlayerAction = (playerId: string) => {
    if (gameState.gameEnded || playerId === playerData.id) return;

    const player = gameState.players.find(p => p.id === playerId);
    if (!player) return;

    // Simulate player decision (they can play, draw, or pass)
    const actions = ['play', 'draw', 'pass'];
    const randomAction = actions[Math.floor(Math.random() * actions.length)];

    if (randomAction === 'play') {
      // Simulate playing a tile
      const simulatedTile: Tile = [Math.floor(Math.random() * 7), Math.floor(Math.random() * 7)];
      const newBoard = [...gameState.board];
      
      if (gameState.board.length === 0) {
        newBoard.push(simulatedTile);
      } else {
        const side = Math.random() > 0.5 ? 'right' : 'left';
        if (side === 'left') {
          newBoard.unshift(simulatedTile);
        } else {
          newBoard.push(simulatedTile);
        }
      }

      const newHandsCount = {
        ...gameState.handsCount,
        [playerId]: (gameState.handsCount[playerId] || 7) - 1
      };

      // Check if player wins
      if (newHandsCount[playerId] === 0) {
        setGameState(prev => ({
          ...prev,
          board: newBoard,
          handsCount: newHandsCount,
          gameEnded: true,
          winner: playerId,
          waitingForPlayer: false
        }));
        onGameEnd('lose');
        return;
      }

      // Continue to next player
      const currentIndex = gameState.players.findIndex(p => p.id === playerId);
      const nextIndex = (currentIndex + 1) % gameState.players.length;
      const nextPlayer = gameState.players[nextIndex];

      setGameState(prev => ({
        ...prev,
        board: newBoard,
        handsCount: newHandsCount,
        currentPlayer: nextPlayer.id,
        isMyTurn: nextPlayer.id === playerData.id,
        turnTimeLeft: 30,
        waitingForPlayer: nextPlayer.id !== playerData.id
      }));

      toast.success(`${player.name} memainkan kartu [${simulatedTile[0]}|${simulatedTile[1]}]`);

    } else if (randomAction === 'draw' && gameState.boneyardCount > 0) {
      // Simulate drawing a card
      const newHandsCount = {
        ...gameState.handsCount,
        [playerId]: (gameState.handsCount[playerId] || 7) + 1
      };

      const currentIndex = gameState.players.findIndex(p => p.id === playerId);
      const nextIndex = (currentIndex + 1) % gameState.players.length;
      const nextPlayer = gameState.players[nextIndex];

      setGameState(prev => ({
        ...prev,
        boneyardCount: prev.boneyardCount - 1,
        handsCount: newHandsCount,
        currentPlayer: nextPlayer.id,
        isMyTurn: nextPlayer.id === playerData.id,
        turnTimeLeft: 30,
        waitingForPlayer: nextPlayer.id !== playerData.id
      }));

      toast.info(`${player.name} mengambil kartu`);

    } else {
      // Simulate passing turn
      const currentIndex = gameState.players.findIndex(p => p.id === playerId);
      const nextIndex = (currentIndex + 1) % gameState.players.length;
      const nextPlayer = gameState.players[nextIndex];

      setGameState(prev => ({
        ...prev,
        currentPlayer: nextPlayer.id,
        isMyTurn: nextPlayer.id === playerData.id,
        turnTimeLeft: 30,
        waitingForPlayer: nextPlayer.id !== playerData.id
      }));

      toast.info(`${player.name} melewati giliran`);
    }
  };

  // Get mode styling
  const getModeStyles = () => {
    switch (mode) {
      case 'casual':
        return {
          gradient: 'from-blue-500 to-indigo-600',
          accent: 'blue',
          icon: '🎮'
        };
      case 'xp':
        return {
          gradient: 'from-purple-500 to-violet-600',
          accent: 'purple',
          icon: '⭐'
        };
      case 'ranked':
        return {
          gradient: 'from-amber-500 to-orange-600',
          accent: 'amber',
          icon: '🏆'
        };
      case 'competitive':
        return {
          gradient: 'from-red-500 to-pink-600',
          accent: 'red',
          icon: '👑'
        };
      default:
        return {
          gradient: 'from-gray-500 to-gray-600',
          accent: 'gray',
          icon: '🎲'
        };
    }
  };

  const modeStyles = getModeStyles();

  return (
    <div className="w-full h-full bg-gradient-to-br from-emerald-600 via-green-600 to-emerald-700 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-emerald-800/30 to-green-900/40"></div>
      
      {/* Top Game Header */}
      <div className={`absolute top-0 left-0 right-0 z-50 bg-gradient-to-r ${modeStyles.gradient} p-3 shadow-xl border-b-4 border-yellow-400/50`}>
        <div className="flex justify-between items-center">
          {/* Left - Back & Mode Info */}
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors border border-white/30"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
            <div className="text-white">
              <div className="text-sm font-bold flex items-center gap-2">
                <span className="text-lg">{modeStyles.icon}</span>
                {mode.toUpperCase()} - MANUAL PLAY
              </div>
              <div className="text-xs opacity-90">
                {gameState.waitingForPlayer ? 
                  `Menunggu: ${gameState.players.find(p => p.id === gameState.currentPlayer)?.name}` :
                  gameState.isMyTurn ? 'GILIRAN ANDA' : `Giliran: ${gameState.players.find(p => p.id === gameState.currentPlayer)?.name}`
                }
              </div>
            </div>
          </div>

          {/* Center - Turn Timer */}
          <div className="flex items-center gap-4">
            <div className="bg-black/30 backdrop-blur-sm rounded-xl px-4 py-2 border border-white/20">
              <div className="text-white text-center">
                <div className="text-xs opacity-80">WAKTU</div>
                <div className={`text-lg font-bold ${gameState.turnTimeLeft <= 10 ? 'text-red-300 animate-pulse' : 'text-white'}`}>
                  {gameState.waitingForPlayer ? '∞' : `${gameState.turnTimeLeft}s`}
                </div>
              </div>
            </div>
            
            <div className="bg-black/30 backdrop-blur-sm rounded-xl px-4 py-2 border border-white/20">
              <div className="text-white text-center">
                <div className="text-xs opacity-80">SISA KARTU</div>
                <div className="text-lg font-bold">{gameState.boneyardCount}</div>
              </div>
            </div>
          </div>

          {/* Right - Settings */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors border border-white/30"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-white" /> : <VolumeX className="w-4 h-4 text-white" />}
            </button>
          </div>
        </div>
      </div>

      {/* Game Table */}
      <div className="absolute inset-0 pt-16">
        {/* Player Positions */}
        
        {/* Top Player */}
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-20">
          {gameState.players[1] && (
            <div className="flex flex-col items-center">
              {/* Profile sesuai referensi - Format baru TOP */}
              <div className="flex flex-col items-center gap-2">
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
                            stroke="url(#timerGradientTopManual)"
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeDasharray="188"
                            strokeDashoffset="47"
                            className="opacity-90"
                          />
                          <defs>
                            <linearGradient id="timerGradientTopManual" x1="0%" y1="0%" x2="100%" y2="100%">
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
                        src={gameState.players[1].avatar}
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
                <div className="text-center">
                  <div className="text-white font-bold text-sm drop-shadow-lg">{gameState.players[1].name}</div>
                  <div className="flex items-center justify-center gap-1 mt-1">
                    <span className="text-yellow-400 text-xs">🪙</span>
                    <span className="text-yellow-300 text-xs font-semibold">9.8M</span>
                  </div>
                </div>
              </div>
              
              {/* Waiting for Action */}
              {gameState.waitingForPlayer && gameState.currentPlayer === gameState.players[1].id && (
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => simulatePlayerAction(gameState.players[1].id)}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold px-4 py-2 rounded-lg text-sm transition-colors"
                  >
                    Aksi {gameState.players[1].name}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Left Player */}
        <div className="absolute left-6 top-1/2 transform -translate-y-1/2 z-20">
          {gameState.players[2] && (
            <div className="flex items-center gap-3">
              {/* Profile sesuai referensi - Format baru LEFT */}
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-start gap-2">
                  {/* Profile bulat */}
                  <div className="relative">
                    {/* Timer berputar ketika giliran pemain */}
                    {gameState.currentPlayer === gameState.players[2].id && (
                      <div className="absolute inset-0 w-14 h-14 rounded-full">
                        <svg className="w-full h-full transform -rotate-90 animate-spin" viewBox="0 0 56 56">
                          <circle
                            cx="28"
                            cy="28"
                            r="26"
                            fill="none"
                            stroke="url(#timerGradientLeftManual)"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeDasharray="163"
                            strokeDashoffset="41"
                            className="opacity-90"
                          />
                          <defs>
                            <linearGradient id="timerGradientLeftManual" x1="0%" y1="0%" x2="100%" y2="100%">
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
                    
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-red-600 p-1 shadow-xl">
                      <img
                        src={gameState.players[2].avatar}
                        alt={gameState.players[2].name}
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
                    {gameState.handsCount[gameState.players[2].id] || 7}
                  </div>
                </div>
                
                {/* Nama dan koin di bawah */}
                <div className="text-center">
                  <div className="text-white font-bold text-sm drop-shadow-lg">{gameState.players[2].name}</div>
                  <div className="flex items-center justify-center gap-1 mt-1">
                    <span className="text-yellow-400 text-xs">🪙</span>
                    <span className="text-yellow-300 text-xs font-semibold">7.2M</span>
                  </div>
                </div>
              </div>
              
              {/* Waiting for Action */}
              {gameState.waitingForPlayer && gameState.currentPlayer === gameState.players[2].id && (
                <div className="ml-2">
                  <button
                    onClick={() => simulatePlayerAction(gameState.players[2].id)}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold px-3 py-1 rounded-lg text-sm transition-colors"
                  >
                    Aksi
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Player */}
        <div className="absolute right-6 top-1/2 transform -translate-y-1/2 z-20">
          {gameState.players[3] && (
            <div className="flex items-center gap-3">
              {/* Waiting for Action */}
              {gameState.waitingForPlayer && gameState.currentPlayer === gameState.players[3].id && (
                <div className="mr-2">
                  <button
                    onClick={() => simulatePlayerAction(gameState.players[3].id)}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white font-bold px-3 py-1 rounded-lg text-sm transition-colors"
                  >
                    Aksi
                  </button>
                </div>
              )}
              
              {/* Profile sesuai referensi - Format baru RIGHT */}
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-start gap-2">
                  {/* Profile bulat */}
                  <div className="relative">
                    {/* Timer berputar ketika giliran pemain */}
                    {gameState.currentPlayer === gameState.players[3].id && (
                      <div className="absolute inset-0 w-14 h-14 rounded-full">
                        <svg className="w-full h-full transform -rotate-90 animate-spin" viewBox="0 0 56 56">
                          <circle
                            cx="28"
                            cy="28"
                            r="26"
                            fill="none"
                            stroke="url(#timerGradientRightManual)"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeDasharray="163"
                            strokeDashoffset="41"
                            className="opacity-90"
                          />
                          <defs>
                            <linearGradient id="timerGradientRightManual" x1="0%" y1="0%" x2="100%" y2="100%">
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
                    
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-400 to-red-600 p-1 shadow-xl">
                      <img
                        src={gameState.players[3].avatar}
                        alt={gameState.players[3].name}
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
                    {gameState.handsCount[gameState.players[3].id] || 7}
                  </div>
                </div>
                
                {/* Nama dan koin di bawah */}
                <div className="text-center">
                  <div className="text-white font-bold text-sm drop-shadow-lg">{gameState.players[3].name}</div>
                  <div className="flex items-center justify-center gap-1 mt-1">
                    <span className="text-yellow-400 text-xs">🪙</span>
                    <span className="text-yellow-300 text-xs font-semibold">5.5M</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Center Playing Area */}
        <div className="absolute inset-0 flex items-center justify-center px-20 py-20 z-10">
          <div className="max-w-4xl max-h-96 flex items-center justify-center">
            {gameState.board.length > 0 ? (
              <div className="flex gap-2 max-w-full overflow-x-auto p-6 bg-gradient-to-br from-black/20 via-emerald-800/20 to-black/20 rounded-3xl backdrop-blur-md border-2 border-yellow-400/30 shadow-2xl">
                {gameState.board.map((tile, index) => (
                  <div 
                    key={index} 
                    className="relative w-14 h-28 flex-shrink-0 transition-all duration-500"
                  >
                    <div className="w-full h-full bg-gradient-to-br from-amber-50 via-white to-amber-100 rounded-lg border-2 border-amber-600 shadow-xl flex flex-col items-center justify-center relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-transparent"></div>
                      
                      {/* Top half */}
                      <div className="flex-1 flex items-center justify-center z-10">
                        <div className="grid grid-cols-3 gap-0.5">
                          {Array.from({ length: tile[0] }, (_, i) => (
                            <div key={i} className="w-2 h-2 bg-gradient-to-br from-gray-800 to-gray-900 rounded-full shadow-sm"></div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Center divider */}
                      <div className="w-full h-0.5 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 z-10"></div>
                      
                      {/* Bottom half */}
                      <div className="flex-1 flex items-center justify-center z-10">
                        <div className="grid grid-cols-3 gap-0.5">
                          {Array.from({ length: tile[1] }, (_, i) => (
                            <div key={i} className="w-2 h-2 bg-gradient-to-br from-gray-800 to-black rounded-full shadow-md"></div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center text-white/90 bg-gradient-to-br from-green-800/30 via-emerald-700/30 to-green-800/30 p-8 rounded-3xl backdrop-blur-sm border border-yellow-400/20 shadow-xl">
                <div className="text-2xl font-bold mb-2 text-yellow-300">{modeStyles.icon} Area Bermain</div>
                <div className="text-lg text-green-100">Letakkan domino pertama untuk memulai</div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Player (Human) */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-30">
          <div className="flex flex-col items-center">
            {/* Turn Indicator */}
            {gameState.isMyTurn && !gameState.waitingForPlayer && (
              <div className="mb-4">
                <div className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-300 text-black font-bold px-8 py-3 rounded-2xl shadow-2xl animate-pulse ring-4 ring-yellow-200/50 border-2 border-yellow-500">
                  ✨ GILIRAN ANDA! ✨
                </div>
              </div>
            )}

            {/* Player Cards */}
            <div className="flex gap-1 mb-4 perspective-1000">
              {gameState.myHand.map((tile, index) => (
                <div
                  key={index}
                  className={`
                    relative transition-all duration-500 w-10 h-20 cursor-pointer flex-shrink-0
                    ${selectedTile === index ? 'scale-110 -translate-y-3 z-20 ring-3 ring-yellow-400/70' : 'hover:scale-105 hover:-translate-y-1'}
                    ${!gameState.isMyTurn || gameState.waitingForPlayer ? 'cursor-not-allowed opacity-60' : ''}
                  `}
                  style={{
                    transformOrigin: 'center bottom',
                    transform: `${selectedTile === index ? 'scale(1.1) translateY(-12px)' : ''} rotateZ(${(index - gameState.myHand.length / 2) * 2}deg)`,
                    zIndex: selectedTile === index ? 20 : 10 - Math.abs(index - gameState.myHand.length / 2)
                  }}
                  onClick={() => (gameState.isMyTurn && !gameState.waitingForPlayer) && setSelectedTile(selectedTile === index ? null : index)}
                >
                  <div className="w-full h-full bg-gradient-to-br from-amber-50 via-white to-amber-100 rounded-xl border-2 border-amber-600 shadow-xl flex flex-col items-center justify-center relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/50 via-transparent to-transparent"></div>
                    {selectedTile === index && (
                      <div className="absolute inset-0 bg-gradient-to-br from-yellow-300/40 via-yellow-200/30 to-transparent animate-pulse border-2 border-yellow-400 rounded-xl"></div>
                    )}
                    
                    {/* Top half */}
                    <div className="flex-1 flex items-center justify-center z-10">
                      <div className="grid grid-cols-3 gap-0.5">
                        {Array.from({ length: tile[0] }, (_, i) => (
                          <div key={i} className="w-1.5 h-1.5 bg-gradient-to-br from-gray-800 to-black rounded-full shadow-md"></div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Center divider */}
                    <div className="w-full h-0.5 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 relative">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
                    </div>
                    
                    {/* Bottom half */}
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
                  {gameState.isMyTurn && !gameState.waitingForPlayer && (
                    <div className="absolute inset-0 w-16 h-16 rounded-full">
                      <svg className="w-full h-full transform -rotate-90 animate-spin" viewBox="0 0 64 64">
                        <circle
                          cx="32"
                          cy="32"
                          r="30"
                          fill="none"
                          stroke="url(#timerGradientYouManual)"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeDasharray="188"
                          strokeDashoffset="47"
                          className="opacity-90"
                        />
                        <defs>
                          <linearGradient id="timerGradientYouManual" x1="0%" y1="0%" x2="100%" y2="100%">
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
                  <span className="text-yellow-300 text-xs font-semibold">18.7M</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            {gameState.isMyTurn && !gameState.gameEnded && !gameState.waitingForPlayer && (
              <div className="flex justify-center gap-3">
                {selectedTile !== null && gameState.board.length > 0 && (
                  <>
                    <button
                      onClick={() => playTile(selectedTile, 'left')}
                      className="group relative bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold px-6 py-3 rounded-xl shadow-xl border-2 border-emerald-300/50 transition-all duration-300 active:scale-95 hover:scale-105"
                    >
                      <span className="relative z-10 flex items-center gap-2">
                        <span className="text-lg">⬅️</span>
                        <span>KIRI</span>
                      </span>
                    </button>
                    <button
                      onClick={() => playTile(selectedTile, 'right')}
                      className="group relative bg-gradient-to-r from-blue-500 via-indigo-500 to-blue-600 hover:from-blue-400 hover:to-indigo-500 text-white font-bold px-6 py-3 rounded-xl shadow-xl border-2 border-blue-300/50 transition-all duration-300 active:scale-95 hover:scale-105"
                    >
                      <span className="relative z-10 flex items-center gap-2">
                        <span>KANAN</span>
                        <span className="text-lg">➡️</span>
                      </span>
                    </button>
                  </>
                )}
                {selectedTile !== null && gameState.board.length === 0 && (
                  <button
                    onClick={() => playTile(selectedTile, 'left')}
                    className="group relative bg-gradient-to-r from-yellow-500 via-amber-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-white font-bold px-8 py-3 rounded-xl shadow-xl border-2 border-yellow-300/50 transition-all duration-300 active:scale-95 hover:scale-105"
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      <span className="text-lg">🎯</span>
                      <span>LETAKKAN</span>
                    </span>
                  </button>
                )}

                {gameState.boneyardCount === 0 && (
                  <button
                    onClick={passTurn}
                    className="group relative bg-gradient-to-r from-gray-500 via-gray-600 to-gray-700 hover:from-gray-400 hover:to-gray-600 text-white font-bold px-5 py-3 rounded-xl shadow-xl border-2 border-gray-300/50 transition-all duration-300 active:scale-95 hover:scale-105"
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      <span className="text-lg">⏭️</span>
                      <span>LEWATI</span>
                    </span>
                  </button>
                )}
              </div>
            )}

            {/* Waiting Message */}
            {gameState.waitingForPlayer && (
              <div className="text-center">
                <div className="bg-blue-500/20 backdrop-blur-sm rounded-xl px-6 py-3 border border-blue-400/30">
                  <div className="text-blue-200 font-bold">
                    Menunggu {gameState.players.find(p => p.id === gameState.currentPlayer)?.name} mengambil aksi...
                  </div>
                  <div className="text-blue-300/80 text-sm mt-1">
                    Klik tombol "Aksi" di sebelah nama pemain untuk melanjutkan
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManualDominoGame;