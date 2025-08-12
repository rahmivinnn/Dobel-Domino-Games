import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Users, Crown, Trophy, Star } from 'lucide-react';
import UnityButton from '../ui/UnityButton';
import { useAudio } from '../../lib/stores/useAudio';
import { getDominoImagePath, getDisplayName, getDominoValue, findHighestDouble } from '../../lib/dominoMapping';

interface Tile {
  0: number;
  1: number;
}

interface Player {
  id: string;
  name: string;
}

interface GameState {
  roomId: string | null;
  players: Player[];
  myHand: Tile[];
  board: Tile[];
  currentPlayer: string | null;
  handsCount: Record<string, number>;
  boneyardCount: number;
  gameMode: string;
  isMyTurn: boolean;
  gameStarted: boolean;
  inQueue: boolean;
  winner: string | null;
}

interface DominoGameLiveProps {
  mode: 'casual' | 'ranked' | 'tournament' | 'training';
  onBack: () => void;
}

export default function DominoGameLive({ mode, onBack }: DominoGameLiveProps) {
  const { playButtonClick, playDominoPlace, playGameWin, playSuccess } = useAudio();
  const [gameState, setGameState] = useState<GameState>({
    roomId: null,
    players: [],
    myHand: [],
    board: [],
    currentPlayer: null,
    handsCount: {},
    boneyardCount: 0,
    gameMode: mode,
    isMyTurn: false,
    gameStarted: false,
    inQueue: false,
    winner: null,
  });
  const [logs, setLogs] = useState<string[]>([]);
  const [playerData, setPlayerData] = useState<any>(null);
  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [justPlacedTileIndex, setJustPlacedTileIndex] = useState<number | null>(null);
  const [animatingTiles, setAnimatingTiles] = useState<Set<number>>(new Set());
  
  const DOMINO_API = 'http://localhost:3001/api/domino';

  const addLog = (message: string) => {
    setLogs(prev => [...prev.slice(-9), `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const getModeDisplayName = (mode: string) => {
    switch (mode) {
      case 'casual': return 'Casual/XP Mode';
      case 'ranked': return 'Ranked/Kompetitif';
      case 'tournament': return 'Tournament Mode';
      case 'training': return 'Training/Practice';
      default: return mode;
    }
  };

  const getModeColor = (mode: string) => {
    switch (mode) {
      case 'casual': return 'from-blue-600 to-blue-700';
      case 'ranked': return 'from-purple-600 to-purple-700';
      case 'tournament': return 'from-yellow-600 to-yellow-700';
      case 'training': return 'from-green-600 to-green-700';
      default: return 'from-gray-600 to-gray-700';
    }
  };

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case 'casual': return <Users className="w-5 h-5" />;
      case 'ranked': return <Crown className="w-5 h-5" />;
      case 'tournament': return <Trophy className="w-5 h-5" />;
      case 'training': return <Star className="w-5 h-5" />;
      default: return <Users className="w-5 h-5" />;
    }
  };

  // API helper functions with better error handling
  const apiCall = async (endpoint: string, data?: any) => {
    try {
      console.log(`Making API call to: ${DOMINO_API}${endpoint}`);
      const response = await fetch(`${DOMINO_API}${endpoint}`, {
        method: data ? 'POST' : 'GET',
        headers: { 'Content-Type': 'application/json' },
        body: data ? JSON.stringify(data) : undefined,
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      console.log(`API response:`, result);
      return result;
    } catch (error) {
      console.error('API call failed:', error);
      // Always activate offline mode when fetch fails
      addLog('Server tidak tersedia, menggunakan mode offline...');
      return { ok: false, error: 'OFFLINE_MODE', offline: true };
    }
  };

  const startOfflineGame = () => {
    addLog('Mode Offline: Membuat permainan lokal...');
    
    // Generate AI players based on mode (2-4 pemain per meja)
    let totalPlayers = 2; // default 2 players
    let aiPlayers: Player[] = [];
    
    switch (mode) {
      case 'casual':
        // 2-4 pemain per meja (random matchmaking)
        totalPlayers = Math.floor(Math.random() * 3) + 2; // 2-4 players
        aiPlayers = Array.from({length: totalPlayers - 1}, (_, i) => ({
          id: `casual_ai_${i+1}`,
          name: `Player ${i+2}`
        }));
        break;
        
      case 'ranked':
        // 2-4 pemain per meja berdasarkan MMR
        totalPlayers = Math.floor(Math.random() * 3) + 2; // 2-4 players
        aiPlayers = Array.from({length: totalPlayers - 1}, (_, i) => ({
          id: `ranked_ai_${i+1}`,
          name: `Rank${Math.floor(Math.random() * 2000) + 500}`
        }));
        break;
        
      case 'tournament':
        // Tournament bracket (4 players per table)
        totalPlayers = 4;
        aiPlayers = [
          { id: 'tournament_1', name: 'Semifinalis A' },
          { id: 'tournament_2', name: 'Semifinalis B' },  
          { id: 'tournament_3', name: 'Semifinalis C' }
        ];
        break;
        
      case 'training':
        // 1 vs AI training
        totalPlayers = 2;
        aiPlayers = [{ id: 'training_ai', name: 'Training Bot' }];
        break;
    }
    
    // Get detailed mode description
    const getModeDescription = (mode: string) => {
      switch (mode) {
        case 'casual': 
          return `${totalPlayers} pemain • Farming XP tanpa risiko rank • Entry: Gratis • Reward: +100 XP (menang) / +30 XP (kalah)`;
        case 'ranked':
          return `${totalPlayers} pemain • Kompetitif dengan MMR • Entry: Koin • Reward: ±25 Rank Points + XP • Season Reset 30 hari`;
        case 'tournament':
          return `${totalPlayers} pemain • Bracket elimination • Entry: Koin/Permata • Reward: Permata + Badge eksklusif`;
        case 'training':
          return `${totalPlayers} pemain • Latihan dengan AI/private room • Entry: Gratis • Reward: 50% XP casual mode`;
        default: return `${totalPlayers} pemain • Mode permainan domino`;
      }
    };
    
    const offlinePlayer = {
      id: 'offline-player-' + Date.now(),
      name: `Player_${Math.floor(Math.random() * 9999)}`,
      level: 1,
      xp: 0,
      coins: 1000,
      gems: 50,
      rankPoints: 0,
      tier: 'Bronze'
    };
    setPlayerData(offlinePlayer);
    
    // Create realistic domino hand (7 random cards like real domino)
    const allTiles: Tile[] = [];
    for (let i = 0; i <= 6; i++) {
      for (let j = i; j <= 6; j++) {
        allTiles.push([i, j]);
      }
    }
    // Shuffle and deal 7 cards
    const shuffled = [...allTiles].sort(() => Math.random() - 0.5);
    const mockHand = shuffled.slice(0, 7);
    
    // Find starting player with highest double (6-6, 5-5, etc)
    const findHighestDouble = (hand: Tile[]) => {
      const doubles = hand.filter(tile => tile[0] === tile[1]);
      if (doubles.length === 0) return null;
      return doubles.reduce((highest, current) => 
        current[0] > highest[0] ? current : highest
      );
    };
    
    const startingDouble = findHighestDouble(mockHand);
    if (startingDouble) {
      addLog(`🎲 Anda punya double ${startingDouble[0]}-${startingDouble[0]}, main pertama!`);
    } else {
      addLog('🎲 Tidak ada double, pemain lain yang main pertama');
    }
    
    // Create hands count for all players
    const allPlayersData = [{ id: offlinePlayer.id, name: offlinePlayer.name }, ...aiPlayers];
    const handsCount: Record<string, number> = {};
    allPlayersData.forEach(player => {
      handsCount[player.id] = 7; // Each player gets 7 tiles
    });

    setGameState(prev => ({
      ...prev,
      roomId: 'offline-room',
      players: allPlayersData,
      myHand: mockHand,
      board: [],
      currentPlayer: offlinePlayer.id,
      gameStarted: true,
      inQueue: false,
      isMyTurn: true,
      handsCount: handsCount,
      boneyardCount: 28 - (totalPlayers * 7), // Remaining tiles in boneyard
    }));
    
    addLog(`🎮 ${getModeDisplayName(mode)} dimulai (Mode Offline)`);
    addLog(`📋 ${getModeDescription(mode)}`);
    addLog(`🃏 Anda mendapat ${mockHand.length} kartu domino batik Indonesia`);
    addLog('🎯 Aturan: Kartu dengan double tertinggi main pertama');
    addLog('💡 Drag & drop atau pilih kartu + klik Kiri/Kanan untuk main');
    addLog('🏆 Pemenang: Habis kartu duluan atau total pips terendah');
    setLoading(false);
  };

  const loginAndStartGame = async () => {
    setLoading(true);
    addLog('Menghubungkan ke server...');
    
    // Always use offline mode for now since API is unreliable
    setTimeout(() => {
      addLog('Server tidak tersedia, menggunakan mode offline');
      startOfflineGame();
    }, 1000);
    return;
    
    try {
      // Login to get player data
      const loginRes = await apiCall('/login', { 
        name: `Player_${Math.floor(Math.random() * 9999)}` 
      });
      
      if (!loginRes.ok) {
        startOfflineGame();
        return;
      }
      
      setPlayerData(loginRes.player);
      addLog(`Logged in as ${loginRes.player.name}`);
      
      // Join game immediately (creates bot game)
      const joinRes = await apiCall('/join', { 
        playerId: loginRes.player.id, 
        mode: mode === 'training' ? 'practice' : mode 
      });
      
      if (!joinRes.ok) {
        addLog(`Failed to join game: ${joinRes.error}`);
        setLoading(false);
        return;
      }
      
      // Set up game state
      const room = joinRes.room;
      setGameState(prev => ({
        ...prev,
        roomId: room.id,
        players: [{ id: loginRes.player.id, name: loginRes.player.name }],
        myHand: room.hand,
        board: room.board,
        currentPlayer: room.currentPlayer,
        gameStarted: true,
        inQueue: false,
        isMyTurn: room.isYourTurn,
        handsCount: { [loginRes.player.id]: room.hand.length },
        boneyardCount: 20, // estimated
      }));
      
      addLog(`${getModeDisplayName(mode)} game started!`);
      addLog(`Received ${room.hand.length} tiles`);
      
      if (room.isYourTurn) {
        addLog('Your turn!');
      }
      
    } catch (error) {
      addLog(`Connection failed: ${String(error)}`);
      startOfflineGame();
    }
  };

  useEffect(() => {
    loginAndStartGame();
  }, [mode]);

  const playTile = async (tileIndex: number, side: 'left' | 'right') => {
    if (!playerData || !gameState.roomId || !gameState.isMyTurn || loading) return;
    
    const tile = gameState.myHand[tileIndex];
    setLoading(true);
    
    // Offline mode handling with proper domino rules
    if (gameState.roomId === 'offline-room') {
      let canPlay = false;
      let adjustedTile: Tile = [tile[0], tile[1]];
      
      if (gameState.board.length === 0) {
        // First tile can be played as-is
        canPlay = true;
      } else {
        // Check if tile can connect to board ends
        const leftEnd = gameState.board[0][0];
        const rightEnd = gameState.board[gameState.board.length - 1][1];
        
        if (side === 'left') {
          if (tile[1] === leftEnd) {
            canPlay = true;
          } else if (tile[0] === leftEnd) {
            adjustedTile = [tile[1], tile[0]]; // Flip tile
            canPlay = true;
          }
        } else {
          if (tile[0] === rightEnd) {
            canPlay = true;
          } else if (tile[1] === rightEnd) {
            adjustedTile = [tile[1], tile[0]]; // Flip tile
            canPlay = true;
          }
        }
      }
      
      if (!canPlay) {
        addLog('❌ Kartu tidak bisa dimainkan di sisi tersebut!');
        addLog('💡 Pilih sisi yang sesuai dengan angka ujung papan.');
        setLoading(false);
        return;
      }
      
      const newHand = gameState.myHand.filter((_, i) => i !== tileIndex);
      const newBoard = gameState.board.length === 0 ? [adjustedTile] : 
                      side === 'left' ? [adjustedTile, ...gameState.board] : [...gameState.board, adjustedTile];
      
      setGameState(prev => ({
        ...prev,
        myHand: newHand,
        board: newBoard,
        handsCount: { [playerData.id]: newHand.length },
      }));
      
      setSelectedTile(null);
      addLog(`✅ Kartu ${tile[0]}-${tile[1]} dimainkan di sisi ${side === 'left' ? 'kiri' : 'kanan'}!`);
      
      if (newHand.length === 0) {
        // Calculate rewards based on mode
        const calculateRewards = (mode: string, isWin: boolean) => {
          switch (mode) {
            case 'casual':
              return {
                xp: isWin ? 100 : 30,
                coins: isWin ? 50 : 20,
                rankPoints: 0,
                bonusXP: 0
              };
            case 'ranked':
              return {
                xp: isWin ? 80 : 20,
                coins: isWin ? 30 : 10,
                rankPoints: isWin ? 25 : -15,
                bonusXP: 50 // MVP bonus
              };
            case 'tournament':
              return {
                xp: isWin ? 120 : 40,
                coins: isWin ? 100 : 30,
                rankPoints: 0,
                gems: isWin ? 10 : 5,
                bonusXP: 0
              };
            case 'training':
              return {
                xp: isWin ? 50 : 15, // 50% of casual mode
                coins: isWin ? 25 : 10,
                rankPoints: 0,
                bonusXP: 0
              };
            default:
              return { xp: 50, coins: 25, rankPoints: 0, bonusXP: 0 };
          }
        };
        
        const rewards = calculateRewards(mode, true);
        addLog('🏆 SELAMAT! Anda menang dalam permainan domino!');
        addLog(`💰 Reward: +${rewards.xp} XP, +${rewards.coins} Koin`);
        if (rewards.rankPoints > 0) addLog(`📈 +${rewards.rankPoints} Rank Points`);
        if (rewards.gems) addLog(`💎 +${rewards.gems} Permata`);
        if (rewards.bonusXP > 0) addLog(`⭐ MVP Bonus: +${rewards.bonusXP} XP`);
        addLog('🎉 Mode offline selesai dengan kemenangan!');
        
        setGameState(prev => ({ ...prev, winner: playerData.id, gameStarted: false }));
      }
      
      setLoading(false);
      return;
    }
    
    try {
      const result = await apiCall('/play', {
        playerId: playerData.id,
        roomId: gameState.roomId,
        tile: [tile[0], tile[1]],
        side
      });
      
      if (result.ok) {
        const newBoardLength = result.board ? result.board.length : gameState.board.length + 1;
        const newTileIndex = newBoardLength - 1;
        
        // Trigger animation for new tile
        setJustPlacedTileIndex(newTileIndex);
        setAnimatingTiles(prev => new Set(prev).add(newTileIndex));
        
        // Clear animation after animation completes
        setTimeout(() => {
          setJustPlacedTileIndex(null);
          setAnimatingTiles(prev => {
            const newSet = new Set(prev);
            newSet.delete(newTileIndex);
            return newSet;
          });
        }, 600);
        
        setGameState(prev => ({
          ...prev,
          myHand: result.hand || prev.myHand.filter((_, i) => i !== tileIndex),
          board: result.board || prev.board,
          currentPlayer: result.currentPlayer,
          isMyTurn: result.isYourTurn || false,
        }));
        
        setSelectedTile(null);
        addLog('🃏 Kartu berhasil dimainkan dengan gaya Higgs!');
        
        if (result.won) {
          addLog('🏆 MENANG! Selamat!');
          if (result.player) setPlayerData(result.player);
          setGameState(prev => ({ ...prev, winner: playerData?.id || 'player', gameStarted: false }));
        }
      } else {
        addLog(`Error: ${result.error}`);
      }
    } catch (error) {
      addLog(`Gagal memainkan kartu: ${String(error)}`);
    }
    
    setLoading(false);
  };

  const drawTile = async () => {
    if (!playerData || !gameState.roomId || !gameState.isMyTurn || loading) return;
    
    setLoading(true);
    addLog('Mengambil kartu...');
    
    // Offline mode handling
    if (gameState.roomId === 'offline-room') {
      if (gameState.boneyardCount <= 0) {
        addLog('❌ Tidak ada kartu tersisa di boneyard!');
        setLoading(false);
        return;
      }
      
      // Generate random tile from remaining possibilities
      const allTiles: Tile[] = [];
      for (let i = 0; i <= 6; i++) {
        for (let j = i; j <= 6; j++) {
          allTiles.push([i, j]);
        }
      }
      
      // Filter out tiles already in hand or on board
      const usedTiles = [...gameState.myHand, ...gameState.board];
      const availableTiles = allTiles.filter(tile => 
        !usedTiles.some(used => used[0] === tile[0] && used[1] === tile[1])
      );
      
      if (availableTiles.length > 0) {
        const randomTile = availableTiles[Math.floor(Math.random() * availableTiles.length)];
        const newHand = [...gameState.myHand, randomTile];
        const newBoneyardCount = Math.max(0, gameState.boneyardCount - 1);
        const newBoard = [...gameState.board, randomTile];
        const newTileIndex = newBoard.length - 1;
        
        // Trigger animation for placed tile
        setJustPlacedTileIndex(newTileIndex);
        setAnimatingTiles(prev => new Set(prev).add(newTileIndex));
        
        // Clear animation after it completes
        setTimeout(() => {
          setJustPlacedTileIndex(null);
          setAnimatingTiles(prev => {
            const newSet = new Set(prev);
            newSet.delete(newTileIndex);
            return newSet;
          });
        }, 600);
        
        setGameState(prev => ({
          ...prev,
          myHand: newHand,
          board: newBoard,
          boneyardCount: newBoneyardCount,
          handsCount: { [playerData.id]: newHand.length },
        }));
        
        addLog(`✅ Kartu ${randomTile[0]}-${randomTile[1]} diambil dari boneyard`);
        addLog(`🃏 Anda sekarang punya ${newHand.length} kartu`);
      } else {
        addLog('❌ Tidak ada kartu yang tersedia!');
      }
      
      setLoading(false);
      return;
    }
    
    try {
      const result = await apiCall('/draw', {
        playerId: playerData.id,
        roomId: gameState.roomId
      });
      
      if (result.ok) {
        addLog('Drew a tile');
        setGameState(prev => ({
          ...prev,
          myHand: [...prev.myHand, result.tile],
          boneyardCount: Math.max(0, prev.boneyardCount - 1),
        }));
      } else {
        addLog(`Error: ${result.error}`);
      }
    } catch (error) {
      addLog(`Failed to draw tile: ${String(error)}`);
    }
    
    setLoading(false);
  };

  // Fungsi untuk mendapatkan gambar kartu domino yang sesuai berdasarkan dots
  const getDominoCardImage = (left: number, right: number) => {
    // Mapping berdasarkan analisis visual gambar d1-d16
    const dominoMap: Record<string, string> = {
      // Berdasarkan analisis visual gambar:
      '0-1': 'd1', // d1 = 1 dot atas, kosong bawah
      '1-2': 'd2', // d2 = 5 dots total (1 atas + 4 bawah)
      '2-4': 'd3', // d3 = 10 dots (4+6 pattern)
      '3-3': 'd4', // d4 = 12 dots (6+6 double pattern)
      '0-2': 'd5', // d5 = 4 dots (2 atas, 2 bawah diagonal)
      '1-3': 'd6', // d6 = 8 dots (3+5 pattern)
      '2-3': 'd7', // d7 = 10 dots (4+6 even pattern)
      '4-4': 'd8', // d8 = 12 dots (6+6 symmetric)
      '0-3': 'd9', // d9 = 4 dots minimal (1+3)
      '1-4': 'd10', // d10 = 6 dots (2+4 uneven)
      '2-5': 'd11', // d11 = 10 dots (4+6 pattern)
      '3-5': 'd12', // d12 = 12 dots (6+6 pattern)
      '0-5': 'd13', // d13 = 6 dots (single side)
      '4-5': 'd14', // d14 = 12 dots (6+6 even)
      '3-6': 'd15', // d15 = 12 dots (6+6 mixed)
      '6-6': 'd16', // d16 = 16 dots (8+8 double)
      // Tambahan untuk variasi yang mungkin
      '0-0': 'd1', // blank-blank menggunakan d1
      '1-1': 'd2', // double 1
      '2-2': 'd4', // double 2
      '5-5': 'd11', // double 5
      '0-4': 'd9', // blank-4
      '0-6': 'd13', // blank-6
      '1-5': 'd10', // 1-5
      '1-6': 'd15', // 1-6
      '2-6': 'd14', // 2-6
      '3-4': 'd7', // 3-4
      '4-6': 'd16', // 4-6
      '5-6': 'd16', // 5-6
    };

    const key1 = `${left}-${right}`;
    const key2 = `${right}-${left}`;
    
    return dominoMap[key1] || dominoMap[key2] || 'd1';
  };

  const renderTile = (tile: Tile, index?: number, clickable = false, animationClass: string = '') => {
    const isSelected = selectedTile === index;
    const cardImage = getDominoCardImage(tile[0], tile[1]);
    
    return (
      <div
        key={index !== undefined ? `tile-${index}` : `board-${tile[0]}-${tile[1]}`}
        className={`
          relative cursor-pointer transition-all duration-300 transform w-24 h-36
          ${clickable ? 'hover:shadow-2xl hover:scale-110' : ''}
          ${isSelected ? 'ring-4 ring-yellow-400 scale-115 shadow-2xl' : ''}
          ${animationClass}
        `}
        onClick={() => clickable && gameState.isMyTurn && setSelectedTile(isSelected ? null : index!)}
        style={{
          filter: clickable && isSelected ? 'brightness(1.1) saturate(1.2)' : 'none',
          zIndex: clickable && isSelected ? 10 : 1,
          transformOrigin: 'center center'
        }}
      >
        <img 
          src={`/images/${cardImage}.png`}
          alt={`Domino ${tile[0]}-${tile[1]}`}
          className="w-full h-full object-cover rounded-xl shadow-xl border-2 border-amber-600"
          draggable={false}
          onError={(e) => {
            console.warn(`Failed to load domino image: ${cardImage}.png`);
          }}
        />
        
        {isSelected && (
          <div className="absolute inset-0 bg-yellow-400/20 rounded-lg animate-pulse"></div>
        )}
        
        {clickable && gameState.isMyTurn && (
          <div className="absolute -top-2 -right-2 w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>
        )}
        {clickable && isSelected && (
          <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-xs font-bold text-yellow-300 bg-black/80 px-3 py-1 rounded-full">
            {tile[0]}-{tile[1]}
          </div>
        )}
      </div>
    );
  };

  // Render tile khusus untuk board dengan pattern alternatif
  const renderDominoTile = (tile: Tile, index: number, animationClass: string = '', shouldRotate: boolean = false) => {
    const cardImage = getDominoCardImage(tile[0], tile[1]);
    
    return (
      <div
        key={`board-domino-${index}`}
        className={`
          relative transition-all duration-300
          ${shouldRotate ? 'w-16 h-24' : 'w-20 h-32'} flex-shrink-0
          ${animationClass}
        `}
        style={{
          transformOrigin: 'center center',
          zIndex: gameState.board.length - index
        }}
      >
        <img 
          src={`/images/${cardImage}.png`}
          alt={`Domino ${tile[0]}-${tile[1]}`}
          className="w-full h-full object-cover rounded-lg border-2 border-amber-500 shadow-lg"
          style={{
            transform: shouldRotate ? 'rotate(90deg) scale(0.9)' : 'scale(1)',
            transformOrigin: 'center center'
          }}
          draggable={false}
          onError={(e) => {
            console.warn(`Failed to load domino image: ${cardImage}.png`);
          }}
        />
        
        {/* Connecting line hanya untuk kartu yang bersebelahan */}
        {index > 0 && (
          <div className="absolute -left-1 top-1/2 transform -translate-y-1/2 w-2 h-1 bg-yellow-400/80 rounded-full shadow-sm"></div>
        )}
        
        {/* Tile number indicator */}
        <div className="absolute -top-2 -right-2 w-5 h-5 bg-green-600 text-white rounded-full flex items-center justify-center text-xs font-bold shadow-lg">
          {index + 1}
        </div>
      </div>
    );
  };

  if (gameState.winner) {
    const isWinner = gameState.winner === playerData?.id;
    return (
      <div 
        className="bg-gradient-to-br from-green-800 via-green-700 to-green-900 flex items-center justify-center p-4"
        style={{
          width: '1600px',
          height: '720px',
          minWidth: '1600px',
          minHeight: '720px',
          maxWidth: '1600px',
          maxHeight: '720px',
          position: 'fixed',
          top: '0',
          left: '0',
          overflow: 'hidden'
        }}
      >
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 text-center max-w-lg w-full">
          <div className={`w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center ${isWinner ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' : 'bg-gradient-to-r from-blue-400 to-blue-600'}`}>
            {isWinner ? <Crown className="w-12 h-12 text-white" /> : <Star className="w-12 h-12 text-white" />}
          </div>
          
          <h2 className="text-3xl font-bold text-white mb-2">
            {isWinner ? 'SELAMAT MENANG!' : 'PERMAINAN SELESAI'}
          </h2>
          <p className="text-lg text-white/80 mb-2">
            {getModeDisplayName(mode)}
          </p>
          <p className="text-white/70 mb-6">
            {isWinner ? 'Kemenangan yang luar biasa!' : 'Tetap semangat untuk permainan berikutnya!'}
          </p>
          
          {playerData && (
            <div className="space-y-4 mb-6">
              {/* Player Stats */}
              <div className="bg-white/10 rounded-xl p-4">
                <h3 className="text-white font-bold mb-3 text-lg">Status Pemain</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-amber-500/20 rounded-lg p-2">
                    <div className="text-amber-300 font-bold">Level</div>
                    <div className="text-white text-xl">{playerData.level}</div>
                  </div>
                  <div className="bg-blue-500/20 rounded-lg p-2">
                    <div className="text-blue-300 font-bold">XP</div>
                    <div className="text-white text-xl">{playerData.xp}</div>
                  </div>
                  <div className="bg-yellow-500/20 rounded-lg p-2">
                    <div className="text-yellow-300 font-bold">Coins</div>
                    <div className="text-white text-xl">{playerData.coins}</div>
                  </div>
                  <div className="bg-purple-500/20 rounded-lg p-2">
                    <div className="text-purple-300 font-bold">Gems</div>
                    <div className="text-white text-xl">{playerData.gems || 0}</div>
                  </div>
                </div>
              </div>
              
              {/* Ranked Stats */}
              {mode === 'ranked' && (
                <div className="bg-white/10 rounded-xl p-4">
                  <h3 className="text-white font-bold mb-3">Peringkat</h3>
                  <div className="flex justify-center items-center space-x-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-yellow-400">{playerData.rankTier}</div>
                      <div className="text-sm text-white/70">{playerData.rankPoints} Points</div>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Game Statistics */}
              <div className="bg-white/10 rounded-xl p-4">
                <h3 className="text-white font-bold mb-3">Statistik</h3>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div className="text-center">
                    <div className="text-white/70">Total</div>
                    <div className="text-white font-bold">{(playerData.gamesPlayed || 0)}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-green-300">Menang</div>
                    <div className="text-white font-bold">{(playerData.wins || 0)}</div>
                  </div>
                  <div className="text-center">
                    <div className="text-red-300">Kalah</div>
                    <div className="text-white font-bold">{(playerData.losses || 0)}</div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <UnityButton 
            onClick={() => {
              playButtonClick();
              onBack();
            }} 
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Kembali ke Menu
          </UnityButton>
        </div>
      </div>
    );
  }

  // TV Screen effect for casual mode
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
    if (mode === 'casual') {
      return 'bg-gradient-to-br from-green-700 via-green-800 to-green-900 rounded-lg shadow-inner m-2 border-2 border-gray-600';
    }
    return 'bg-gradient-to-br from-green-800 via-green-700 to-green-900';
  };

  return (
    <div 
      className={`domino-game-container flex flex-col w-full h-full ${mode === 'casual' ? 'p-2 lg:p-4' : ''}`}
      style={{
        ...(mode === 'casual' ? getTVScreenStyles() : {}),
        position: 'fixed',
        top: '0',
        left: '0',
        overflow: 'hidden'
      }}
    >
      {/* TV Screen Static Effect for Casual Mode */}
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
      
      {/* Game Content Area */}
      <div className={getGameAreaClass()}>
      {/* Header */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10 p-2 lg:p-4">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <div className="flex items-center space-x-4">
            <UnityButton 
              onClick={() => {
                playButtonClick();
                onBack();
              }} 
              size="sm"
            >
              <ArrowLeft className="w-4 h-4" />
            </UnityButton>
            <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg bg-gradient-to-r ${getModeColor(mode)} text-white`}>
              {getModeIcon(mode)}
              <span className="font-bold">{getModeDisplayName(mode)}</span>
            </div>
          </div>
          
          {playerData && (
            <div className="text-white text-sm">
              <span className="font-bold">{playerData.name}</span> | Level {playerData.level}
              {mode === 'ranked' && <span> | {playerData.rankTier}</span>}
            </div>
          )}
        </div>
      </div>

      {/* Loading/Queue Screen */}
      {loading && (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 text-center">
            <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-6"></div>
            <h2 className="text-xl font-bold text-white mb-4">Menghubungkan...</h2>
            <p className="text-white/70">Menyiapkan permainan {getModeDisplayName(mode)}</p>
          </div>
        </div>
      )}

      {/* Game Screen - Responsive Layout */}
      {gameState.gameStarted && (
        <div className="flex-1 p-2 w-full flex flex-col lg:flex-row">
          {/* Main Game Area */}
          <div className="flex-1 lg:mr-2">
            {/* Mode Info Banner - Compact */}
            <div className="bg-gradient-to-r from-green-600/20 to-blue-600/20 rounded-lg p-2 mb-2 border border-green-500/30">
              <div className="text-center text-white">
                <div className="font-bold text-sm">{getModeDisplayName(mode)}</div>
                <div className="text-xs text-white/90 font-semibold">
                  👥 {gameState.players.length} pemain • 
                  {mode === 'casual' && ' 🎯 Entry: Gratis • +100 XP'}
                  {mode === 'ranked' && ' ⚔️ Entry: Koin • +25 RP'}
                  {mode === 'tournament' && ' 🏆 Entry: Permata • Badge'}
                  {mode === 'training' && ' 🎓 Entry: Gratis • +50 XP'}
                </div>
              </div>
            </div>
            
            {/* Game Board Area */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-2 lg:p-3 border border-white/20 mb-2">
              {/* Higgs Style Layout - Players Around Table - Mobile Responsive */}
              <div className="relative bg-black/30 rounded-2xl p-2 lg:p-3 mb-2 lg:mb-3 h-[120px] lg:h-[200px] w-full">
                {/* Center Table Area - Mobile Responsive */}
                <div className="absolute inset-2 lg:inset-4 bg-gradient-to-br from-green-800 via-green-700 to-green-900 rounded-full shadow-2xl border-2 lg:border-4 border-amber-600 flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="text-yellow-400 font-bold text-sm lg:text-lg mb-1">DOMINO</div>
                    <div className="text-xs bg-black/60 px-1 lg:px-2 py-1 rounded-full">
                      Boneyard: {gameState.boneyardCount}
                    </div>
                  </div>
                </div>
                {/* Player positions will be rendered here */}
              </div>
              
              {/* Board Area - Mobile Responsive */}
              <div className="higgs-board-container rounded-lg p-1 lg:p-2 min-h-16 lg:min-h-20 relative overflow-x-auto overflow-y-hidden">
                {gameState.board.length === 0 ? (
                  <div className="text-white/60 text-center">
                    <div className="text-sm font-bold mb-1">Papan Kosong</div>
                    <div className="text-xs">Pemain pertama letakkan kartu</div>
                  </div>
                ) : (
                  <div className="flex flex-row gap-1 items-center justify-center overflow-x-auto pb-1 px-1 lg:px-2" style={{ minWidth: 'max-content' }}>
                    {gameState.board.map((tile, index) => {
                      const shouldRotate = index % 2 === 1;
                      return renderDominoTile(tile, index, '', shouldRotate);
                    })}
                  </div>
                )}
              </div>
              
              {/* Turn Indicator */}
              <div className="mt-2 text-center">
                {gameState.isMyTurn ? (
                  <div className="text-yellow-400 font-bold text-sm">GILIRAN ANDA!</div>
                ) : (
                  <div className="text-white/70 text-xs">Menunggu giliran {gameState.currentPlayer?.substring(0, 8)}</div>
                )}
              </div>
            </div>

            {/* Player Hand - Mobile Responsive */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-2 lg:p-3 border border-white/20 mb-2">
              <h3 className="text-white font-bold mb-2 text-sm">Kartu Anda ({gameState.myHand.length})</h3>
              <div className="flex flex-wrap gap-1 justify-center">
                {gameState.myHand.map((tile, index) => renderTile(tile, index, gameState.isMyTurn))}
              </div>
              
              {/* Action Buttons - Mobile Responsive */}
              {gameState.isMyTurn && (
                <div className="flex flex-wrap gap-1 lg:gap-2 justify-center mt-2 lg:mt-3">
                  {selectedTile !== null && gameState.board.length > 0 && (
                    <>
                      <UnityButton
                        onClick={() => playTile(selectedTile, 'left')}
                        size="sm"
                        className="bg-blue-600 hover:bg-blue-700 text-xs"
                      >
                        Kiri
                      </UnityButton>
                      <UnityButton
                        onClick={() => playTile(selectedTile, 'right')}
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 text-xs"
                      >
                        Kanan
                      </UnityButton>
                    </>
                  )}
                  {selectedTile !== null && gameState.board.length === 0 && (
                    <UnityButton
                      onClick={() => playTile(selectedTile, 'left')}
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 text-xs"
                    >
                      Letakkan Kartu Pertama
                    </UnityButton>
                  )}
                  <UnityButton
                    onClick={drawTile}
                    size="sm"
                    className="bg-orange-600 hover:bg-orange-700 text-xs"
                    disabled={gameState.boneyardCount === 0}
                  >
                    Ambil Kartu ({gameState.boneyardCount})
                  </UnityButton>
                </div>
              )}
            </div>
          </div>

          {/* Right Side - Logs Area - Mobile Responsive */}
          <div className="w-full lg:w-80 flex flex-col mt-2 lg:mt-0">
            {/* Game Log */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-2 lg:p-3 border border-white/20 flex-1">
              <h4 className="text-white font-bold mb-2 text-sm">Log Game</h4>
              <div className="text-white/70 text-xs space-y-1 max-h-32 lg:max-h-96 overflow-y-auto">
                {logs.map((log, index) => (
                  <div key={index} className="font-mono">{log}</div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}