import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Users, Crown, Trophy, Star } from 'lucide-react';
import UnityButton from '../ui/UnityButton';
import { getDominoImagePath, getDisplayName, getDominoValue, findHighestDouble } from '../../lib/dominoMapping';
import GameStore from '../economy/GameStore';
import DailyRewardSystem from '../economy/DailyRewardSystem';
import EconomyDisplay from '../economy/EconomyDisplay';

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
  const [playerData, setPlayerData] = useState<any>({
    id: 'player-1',
    name: 'Player',
    xp: 1250,
    level: 12,
    coins: 750,
    gems: 25,
    rankPoints: 1850,
    loginStreak: 5
  });
  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [justPlacedTileIndex, setJustPlacedTileIndex] = useState<number | null>(null);
  const [animatingTiles, setAnimatingTiles] = useState<Set<number>>(new Set());
  const [showStore, setShowStore] = useState(false);
  const [showDailyRewards, setShowDailyRewards] = useState(false);
  const [aiPlayingAnimation, setAiPlayingAnimation] = useState<string | null>(null);
  const [recentPlayerActions, setRecentPlayerActions] = useState<Record<string, string>>({});
  const [aiThinkingStates, setAiThinkingStates] = useState<Record<string, { thinking: boolean; cardInHand: boolean; lookingAtBoard: boolean }>>({});
  const [playerGestures, setPlayerGestures] = useState<Record<string, string>>({});
  const [cardTransitions, setCardTransitions] = useState<Record<string, { show: boolean; tileData: Tile | null }>>({});
  const [aiAutoPlay, setAiAutoPlay] = useState(true);
  const [turnRotation, setTurnRotation] = useState(0);
  const [aiActionPopup, setAiActionPopup] = useState<{ show: boolean; player: any; action: string; card?: Tile | null }>({ show: false, player: null, action: '', card: null });
  
  // Auto AI turn system
  useEffect(() => {
    if (aiAutoPlay && gameState.gameStarted && !gameState.isMyTurn && !loading && !aiPlayingAnimation) {
      const timer = setTimeout(() => {
        simulateAIPlayerMove();
      }, 800); // Faster AI response
      return () => clearTimeout(timer);
    }
  }, [gameState.isMyTurn, gameState.gameStarted, aiAutoPlay, loading, aiPlayingAnimation]);
  
  // Auto-hide AI action popup after 2 seconds (hanya untuk AI)
  useEffect(() => {
    if (aiActionPopup.show && !gameState.isMyTurn) {
      const timer = setTimeout(() => {
        setAiActionPopup(prev => ({ ...prev, show: false }));
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [aiActionPopup.show, gameState.isMyTurn]);
  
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

  // Economy Functions
  const handleStorePurchase = (item: any) => {
    if (item.currency === 'coins' && playerData.coins >= item.price) {
      setPlayerData(prev => ({
        ...prev,
        coins: prev.coins - item.price
      }));
      addLog(`✅ Berhasil membeli ${item.name} dengan ${item.price} koin!`);
    } else if (item.currency === 'gems' && playerData.gems >= item.price) {
      setPlayerData(prev => ({
        ...prev,
        gems: prev.gems - item.price
      }));
      addLog(`✅ Berhasil membeli ${item.name} dengan ${item.price} permata!`);
    } else {
      addLog(`❌ Koin/Permata tidak mencukupi untuk membeli ${item.name}!`);
    }
  };

  const handleDailyRewardClaim = (reward: any) => {
    switch (reward.type) {
      case 'coins':
        setPlayerData(prev => ({
          ...prev,
          coins: prev.coins + reward.amount,
          loginStreak: prev.loginStreak + 1
        }));
        addLog(`🎮 Daily reward: +${reward.amount} koin diklaim!`);
        break;
      case 'gems':
        setPlayerData(prev => ({
          ...prev,
          gems: prev.gems + reward.amount,
          loginStreak: prev.loginStreak + 1
        }));
        addLog(`💎 Daily reward: +${reward.amount} permata diklaim!`);
        break;
      case 'xp':
        setPlayerData(prev => ({
          ...prev,
          xp: prev.xp + reward.amount,
          loginStreak: prev.loginStreak + 1
        }));
        addLog(`⭐ Daily reward: +${reward.amount} XP diklaim!`);
        break;
      case 'special':
        setPlayerData(prev => ({
          ...prev,
          coins: prev.coins + reward.amount,
          gems: prev.gems + 10,
          xp: prev.xp + 200,
          loginStreak: prev.loginStreak + 1
        }));
        addLog(`🎁 Weekly Mega Bonus: +${reward.amount} koin, +10 permata, +200 XP!`);
        break;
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
    
    // DOMINO SELALU 4 PEMAIN (standar internasional)
    totalPlayers = 4;
    
    // Generate AI players with proper names
    const aiNames = ['TUNGGU', 'Bot', 'Clara', 'Alex', 'Maya', 'Rian'];
    aiPlayers = Array.from({length: totalPlayers - 1}, (_, i) => ({
      id: `${mode}_ai_${i+1}`,
      name: aiNames[i] || `Player ${i+2}`
    }));
    
    // Get detailed mode description - Sesuai PDF Sistem Koin & Permata
    const getModeDescription = (mode: string) => {
      switch (mode) {
        case 'casual': 
          return `4 pemain • Mode santai tanpa risiko rank • Menang: 🪙75 Koin +100 XP, Kalah: 🪙25 Koin +30 XP, MVP: +50 XP`;
        case 'ranked':
          return `4 pemain • Matchmaking MMR • Menang: 📈+25 RP 🪙100 Koin +80 XP, Kalah: 📉-15 RP 🪙30 Koin +20 XP, MVP: +10 RP +50 XP`;
        case 'tournament':
          return `4 pemain • Tournament elite • Entry: 🪙500 Koin • Hadiah: 💎15-25 Permata + koin premium`;
        case 'training':
          return `4 pemain • Training vs AI • Entry: Gratis • Reward: 50% rate (🪙37 Koin +50 XP)`;
        default: return `${totalPlayers} pemain • Mode permainan domino`;
      }
    };
    
    const offlinePlayer = {
      id: 'offline-player-' + Date.now(),
      name: `Player_${Math.floor(Math.random() * 9999)}`,
      level: 5,
      xp: 450,
      coins: 2500, // Sumber: Login harian, menang main, mini game
      gems: 120, // Sumber: Top up, hadiah event, misi mingguan
      rankPoints: 750, // Silver tier (500-999)
      tier: 'Silver',
      loginStreak: 3,
      dailyCheckIn: true,
      weeklyMissionProgress: 5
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
    
    // Start AI activity faster
    setTimeout(() => {
      simulateAIPlayerMove();
    }, 1000);
    
    setLoading(false);
  };

  const loginAndStartGame = async () => {
    setLoading(true);
    addLog('Menghubungkan ke server...');
    
    // Start game immediately with demo data to show full interface
    setTimeout(() => {
      addLog('Memulai permainan demo...');
      
      // Create demo game state with visible cards and board
      const mockHand: Tile[] = [
        { 0: 6, 1: 6 }, // d16 - highest double
        { 0: 5, 1: 6 }, // d15
        { 0: 4, 1: 6 }, // d14  
        { 0: 3, 1: 6 }, // d13
        { 0: 2, 1: 6 }, // d12
        { 0: 1, 1: 6 }, // d11
        { 0: 0, 1: 6 }  // d10
      ];

      const demoBoard: Tile[] = [
        { 0: 1, 1: 1 }, // d1 starting tile
        { 0: 1, 1: 2 }, // d2 connected
        { 0: 2, 1: 3 }  // d3 connected
      ];

      setPlayerData({
        id: '123',
        name: 'Anda',
        level: 15,
        rankTier: 'Gold III'
      });

      setGameState(prev => ({
        ...prev,
        roomId: 'demo-room',
        players: [
          { id: '123', name: 'Anda' },
          { id: 'bot1', name: 'Anna' },
          { id: 'bot2', name: 'Budi' },
          { id: 'bot3', name: 'Citra' }
        ],
        myHand: mockHand,
        board: demoBoard,
        currentPlayer: '123',
        gameStarted: true,
        inQueue: false,
        isMyTurn: true,
        handsCount: {
          '123': mockHand.length,
          'bot1': 6,
          'bot2': 5, 
          'bot3': 6
        },
        boneyardCount: 8
      }));

      addLog(`🎮 ${getModeDisplayName(mode)} dimulai!`);
      addLog('🃏 Anda mendapat 7 kartu domino batik Indonesia');
      addLog('📋 Board: Bot Anna → d1, Bot Budi → d2, Bot Citra → d3');
      addLog('🎯 Giliran Anda! Pilih kartu dan letakkan di kiri/kanan');
      
      // Start AI simulation after 3 seconds
      setTimeout(() => {
        simulateAIPlayerMove();
      }, 3000);
      
      setLoading(false);
    }, 800);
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
    // Start offline game immediately for all modes
    setTimeout(() => {
      addLog('Memulai mode offline...');
      startOfflineGame();
    }, 500);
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
      
      // Update turn ke AI dan tampilkan status tunggu
      const aiPlayersFromState = gameState.players.filter(p => p.id !== playerData.id);
      setGameState(prev => ({ 
        ...prev, 
        isMyTurn: false,
        currentPlayer: aiPlayersFromState[0]?.id || null
      }));
      
      // Skip waiting popup saat giliran player
      
      if (newHand.length === 0) {
        // Calculate rewards sesuai PDF sistem koin & permata
        const calculateRewards = (mode: string, isWin: boolean, isMVP: boolean = false) => {
          const baseReward = {
            xp: 0,
            coins: 0,
            rankPoints: 0,
            gems: 0,
            bonusXP: 0,
            sources: [] as string[]
          };

          switch (mode) {
            case 'casual':
              // Casual/XP Mode - PDF: Menang +100 XP, Kalah +30 XP, MVP +50 XP
              baseReward.xp = isWin ? 100 : 30;
              baseReward.coins = isWin ? 75 : 25; // 🏆 Menang Main (sumber koin)
              baseReward.rankPoints = 0; // Tidak ada rank di casual
              if (isMVP) {
                baseReward.bonusXP = 50; // MVP bonus
                baseReward.sources.push('MVP Bonus +50 XP');
              }
              baseReward.sources.push(isWin ? '🏆 Menang Main +75 Koin' : '🎮 Partisipasi +25 Koin');
              break;
              
            case 'ranked':
              // Ranked Mode - PDF: Menang +25 RP +80 XP, Kalah -15 RP +20 XP, MVP +10 RP +50 XP
              baseReward.xp = isWin ? 80 : 20;
              baseReward.rankPoints = isWin ? 25 : -15;
              baseReward.coins = isWin ? 100 : 30; // 🏆 Menang Main (lebih besar di ranked)
              if (isMVP) {
                baseReward.bonusXP = 50;
                baseReward.rankPoints += 10; // MVP bonus rank
                baseReward.sources.push('MVP Bonus +10 RP +50 XP');
              }
              baseReward.sources.push(isWin ? '🏆 Menang Ranked +100 Koin' : '🎮 Partisipasi +30 Koin');
              break;
              
            case 'tournament':
              // Tournament - Premium event, hadiah permata
              baseReward.xp = isWin ? 150 : 50;
              baseReward.coins = isWin ? 200 : 75; // 🎟 Tiket Event Turnamen
              baseReward.gems = isWin ? 15 : 5; // 🎁 Hadiah Event Khusus
              if (isMVP) {
                baseReward.gems += 10;
                baseReward.sources.push('MVP Tournament +10 Permata');
              }
              baseReward.sources.push('🎟 Tournament Reward');
              break;
              
            case 'training':
              // Training - 50% casual rate
              baseReward.xp = Math.floor((isWin ? 100 : 30) * 0.5);
              baseReward.coins = Math.floor((isWin ? 75 : 25) * 0.5);
              baseReward.sources.push('🎓 Training Mode (50% rate)');
              break;
              
            default:
              baseReward.xp = 25;
              baseReward.coins = 15;
          }

          return baseReward;
        };
        
        const isMVP = Math.random() < 0.3; // 30% chance MVP
        const rewards = calculateRewards(mode, true, isMVP);
        
        // Victory achieved - skip popup untuk player victory
        
        addLog('🏆 SELAMAT! Anda menang dalam permainan domino!');
        addLog(`💰 Reward: +${rewards.xp} XP`);
        addLog(`🪙 Koin: +${rewards.coins} (${rewards.sources.join(', ')})`);
        
        if (rewards.rankPoints !== 0) {
          const sign = rewards.rankPoints > 0 ? '+' : '';
          addLog(`📈 Rank Points: ${sign}${rewards.rankPoints} RP`);
        }
        
        if (rewards.gems > 0) {
          addLog(`💎 Permata: +${rewards.gems} (Hadiah Event Premium)`);
        }
        
        if (rewards.bonusXP > 0) {
          addLog(`⭐ MVP Bonus: +${rewards.bonusXP} XP ekstra!`);
        }
        
        // Update player stats dengan sistem ekonomi
        const updatedPlayer = {
          ...playerData,
          xp: playerData.xp + rewards.xp + rewards.bonusXP,
          coins: playerData.coins + rewards.coins,
          gems: playerData.gems + rewards.gems,
          rankPoints: Math.max(0, playerData.rankPoints + rewards.rankPoints)
        };
        setPlayerData(updatedPlayer);
        
        addLog('🎉 Sistem ekonomi updated! Cek profil untuk melihat progress.');
        
        setGameState(prev => ({ ...prev, winner: playerData.id, gameStarted: false }));
      } else {
        // Start AI simulation after player move
        setTimeout(() => {
          simulateAIPlayerMove();
        }, 1500);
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
          myHand: result.hand || prev.myHand.filter((_, i) => i !== selectedTile),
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
        } else {
          // Set turn to AI after player plays
          setGameState(prev => ({ ...prev, isMyTurn: false }));
          
          // Trigger AI chain reaction
          setTimeout(() => {
            simulateAIPlayerMove();
          }, 1500);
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
        
        setGameState(prev => ({
          ...prev,
          myHand: newHand,
          boneyardCount: newBoneyardCount,
          handsCount: { 
            ...prev.handsCount,
            [playerData.id]: newHand.length 
          },
        }));
        
        addLog(`✅ Kartu ${randomTile[0]}-${randomTile[1]} diambil dari boneyard`);
        addLog(`🃏 Anda sekarang punya ${newHand.length} kartu`);
        
        // Set turn to AI after player draws
        setGameState(prev => ({ ...prev, isMyTurn: false }));
        
        // Trigger AI response
        setTimeout(() => {
          simulateAIPlayerMove();
        }, 1000);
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

  // Simulate AI player moves dengan visual effects
  const simulateAIPlayerMove = () => {
    if (!gameState.gameStarted || gameState.winner) return;
    
    const aiPlayers = gameState.players.filter(p => p.id !== playerData?.id);
    if (aiPlayers.length === 0) return;
    
    const randomAI = aiPlayers[Math.floor(Math.random() * aiPlayers.length)];
    setAiPlayingAnimation(randomAI.id);
    
    // Gaming-style AI interaction sequence
    addLog(`🎮 ${randomAI.name} memulai turn...`);
    
    // Update current player in state
    setGameState(prev => ({
      ...prev,
      currentPlayer: randomAI.id
    }));
    
    // Phase 1: Scan hand
    setAiThinkingStates(prev => ({ ...prev, [randomAI.id]: { thinking: true, cardInHand: true, lookingAtBoard: false } }));
    setPlayerGestures(prev => ({ ...prev, [randomAI.id]: 'looking-cards' }));
    setRecentPlayerActions(prev => ({ ...prev, [randomAI.id]: 'analyzing' }));
    
    setTimeout(() => {
      // Phase 2: Read field
      addLog(`⚡ ${randomAI.name} scanning field...`);
      setAiThinkingStates(prev => ({ ...prev, [randomAI.id]: { thinking: true, cardInHand: false, lookingAtBoard: true } }));
      setPlayerGestures(prev => ({ ...prev, [randomAI.id]: 'studying-board' }));
      setRecentPlayerActions(prev => ({ ...prev, [randomAI.id]: 'calculating' }));
      
      setTimeout(() => {
        // Phase 3: Decision making
        addLog(`🎯 ${randomAI.name} preparing combo...`);
        setPlayerGestures(prev => ({ ...prev, [randomAI.id]: 'deciding' }));
        setRecentPlayerActions(prev => ({ ...prev, [randomAI.id]: 'thinking' }));
        
        setTimeout(() => {
          const randomAction = Math.random() < 0.8 ? 'place' : 'draw';
          
          if (randomAction === 'place') {
            // Phase 4: Attack preparation
            setPlayerGestures(prev => ({ ...prev, [randomAI.id]: 'selecting-card' }));
            setRecentPlayerActions(prev => ({ ...prev, [randomAI.id]: 'selecting' }));
            
            // Generate random valid tile for AI
            const availableTiles: Tile[] = [];
            for (let i = 0; i <= 6; i++) {
              for (let j = i; j <= 6; j++) {
                availableTiles.push([i, j]);
              }
            }
            const randomTile = availableTiles[Math.floor(Math.random() * availableTiles.length)];
            const side = Math.random() < 0.5 ? 'kiri' : 'kanan';
            
            setTimeout(() => {
              // Phase 5: Execute move - menggunakan kartu yang sama
              addLog(`💥 ${randomAI.name} played ${randomTile[0]}-${randomTile[1]} combo!`);
              setPlayerGestures(prev => ({ ...prev, [randomAI.id]: 'placing-card' }));
              setRecentPlayerActions(prev => ({ ...prev, [randomAI.id]: 'placing' }));
              
              // Show card transition animation dengan kartu yang benar
              setCardTransitions(prev => ({ ...prev, [randomAI.id]: { show: true, tileData: randomTile } }));
              
              // Skip popup during gameplay - reduces interruption
              
              // Add EXACT same tile to board with enhanced animation
              const newBoard = [...gameState.board, randomTile];
              const newTileIndex = newBoard.length - 1;
              
              setJustPlacedTileIndex(newTileIndex);
              setAnimatingTiles(prevTiles => new Set(prevTiles).add(newTileIndex));
              
              setGameState(prev => ({
                ...prev,
                board: newBoard,
                handsCount: {
                  ...prev.handsCount,
                  [randomAI.id]: Math.max(1, (prev.handsCount[randomAI.id] || 7) - 1)
                },
                currentPlayer: null // Reset current player after move
              }));
              
              // Move successful
              setTimeout(() => {
                setRecentPlayerActions(prev => ({ ...prev, [randomAI.id]: 'placed' }));
                setPlayerGestures(prev => ({ ...prev, [randomAI.id]: 'satisfied' }));
                setCardTransitions(prev => ({ ...prev, [randomAI.id]: { show: false, tileData: null } }));
                addLog(`🚀 ${randomAI.name} scored! Cards left: ${Math.max(1, (gameState.handsCount[randomAI.id] || 7) - 1)}`);
                
                // Clear tile animation
                setTimeout(() => {
                  setJustPlacedTileIndex(null);
                  setAnimatingTiles(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(newTileIndex);
                    return newSet;
                  });
                }, 800);
              }, 500);
            }, 800);
            
          } else {
            // AI power up (draw)
            addLog(`⭐ ${randomAI.name} can't play, drawing power card...`);
            setPlayerGestures(prev => ({ ...prev, [randomAI.id]: 'reaching-boneyard' }));
            setRecentPlayerActions(prev => ({ ...prev, [randomAI.id]: 'drawing' }));
            
            // Skip popup during gameplay - reduces interruption
            
            setTimeout(() => {
              setGameState(prev => ({
                ...prev,
                boneyardCount: Math.max(0, prev.boneyardCount - 1),
                handsCount: {
                  ...prev.handsCount,
                  [randomAI.id]: (prev.handsCount[randomAI.id] || 7) + 1
                },
                currentPlayer: null // Reset current player after draw
              }));
              
              setRecentPlayerActions(prev => ({ ...prev, [randomAI.id]: 'drew' }));
              setPlayerGestures(prev => ({ ...prev, [randomAI.id]: 'got-card' }));
              addLog(`🎊 ${randomAI.name} powered up! Cards: ${(gameState.handsCount[randomAI.id] || 7) + 1}`);
            }, 1000);
          }
          
          setAiPlayingAnimation(null);
          setAiThinkingStates(prev => ({ ...prev, [randomAI.id]: { thinking: false, cardInHand: false, lookingAtBoard: false } }));
          
          // Clear all animations after action complete
          setTimeout(() => {
            setRecentPlayerActions(prev => ({ ...prev, [randomAI.id]: '' }));
            setPlayerGestures(prev => ({ ...prev, [randomAI.id]: '' }));
          }, 4000);
          
          // Continue AI chain reaction
          setTimeout(() => {
            // Randomly give turn back to player or continue AI chain
            if (Math.random() < 0.4) {
              setGameState(prev => ({ ...prev, isMyTurn: true }));
              addLog('🎯 Giliran Anda! Pilih kartu dan mainkan');
            } else {
              simulateAIPlayerMove();
            }
          }, 1200); // Faster chain reaction
          
        }, 400); // Faster decision time
      }, 600); // Faster field analysis
    }, 300); // Faster hand scan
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
    const isMyTurn = gameState.isMyTurn;
    
    // Function to render dots in authentic domino pattern
    const renderDots = (value: number) => {
      if (value === 0) return null;
      
      const dotPositions = {
        1: [[1, 1]], // center
        2: [[0, 0], [2, 2]], // diagonal
        3: [[0, 0], [1, 1], [2, 2]], // diagonal + center
        4: [[0, 0], [0, 2], [2, 0], [2, 2]], // corners
        5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]], // corners + center
        6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]] // two columns
      };
      
      const positions = dotPositions[value as keyof typeof dotPositions] || [];
      return (
        <div className="grid grid-cols-3 grid-rows-3 gap-0.5 w-10 h-10 sm:w-12 sm:h-12">
          {Array.from({ length: 9 }, (_, i) => {
            const row = Math.floor(i / 3);
            const col = i % 3;
            const shouldShow = positions.some(([r, c]) => r === row && c === col);
            return (
              <div key={i} className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full ${shouldShow ? 'bg-yellow-200 shadow-sm border border-yellow-300' : ''}`}></div>
            );
          })}
        </div>
      );
    };
    
    return (
      <div
        key={index !== undefined ? `tile-${index}` : `board-${tile[0]}-${tile[1]}`}
        className={`
          relative transition-all duration-300 transform w-12 h-18 
          ${clickable && isMyTurn ? 'cursor-pointer hover:shadow-lg hover:scale-105' : 'cursor-not-allowed'}
          ${!isMyTurn && clickable ? 'opacity-50 grayscale' : ''}
          ${isSelected ? 'ring-1 ring-yellow-400 scale-110 shadow-lg' : ''}
          ${animationClass}
        `}
        onClick={() => {
          if (clickable && isMyTurn && index !== undefined) {
            setSelectedTile(isSelected ? null : index);
            console.log('Tile clicked:', tile, 'Index:', index);
          }
        }}
        style={{
          filter: clickable && isSelected ? 'brightness(1.1) saturate(1.2)' : 'none',
          zIndex: clickable && isSelected ? 10 : 1,
          transformOrigin: 'center center'
        }}
      >
        {/* Batik Domino Card */}
        <div className="w-full h-full bg-gradient-to-br from-amber-900 via-orange-800 to-amber-900 rounded-xl shadow-xl border-2 border-amber-700 relative overflow-hidden">
          {/* Batik pattern background */}
          <div className="absolute inset-0 opacity-40" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23D2691E' fill-opacity='0.3'%3E%3Cpath d='M30 30c0 0 12-18 12-18s12 18 12 18-12 18-12 18-12-18-12-18zm0 0c0 0-12-18-12-18s-12 18-12 18 12 18 12 18 12-18 12-18z'/%3E%3C/g%3E%3C/svg%3E")`,
            backgroundSize: '30px 30px'
          }}></div>
          
          <div className="relative h-full flex flex-col items-center justify-center z-10 p-2">
            {/* Top half */}
            <div className="flex-1 flex items-center justify-center">
              {renderDots(tile[0])}
            </div>
            
            {/* Ornate divider */}
            <div className="w-full h-1 bg-gradient-to-r from-transparent via-amber-600 to-transparent relative">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-yellow-300 to-transparent opacity-50"></div>
            </div>
            
            {/* Bottom half */}
            <div className="flex-1 flex items-center justify-center">
              {renderDots(tile[1])}
            </div>
          </div>
        </div>
        
        {isSelected && (
          <div className="absolute inset-0 bg-yellow-400/20 rounded-xl animate-pulse"></div>
        )}
        
        {clickable && isMyTurn && (
          <div className="absolute -top-2 -right-2 w-4 h-4 bg-green-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>
        )}
        {clickable && !isMyTurn && (
          <div className="absolute inset-0 bg-red-900/60 rounded-xl flex items-center justify-center">
            <span className="text-red-400 text-2xl">🚫</span>
          </div>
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
      <div className="min-h-screen bg-gradient-to-br from-green-800 via-green-700 to-green-900 flex items-center justify-center p-4">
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
          
          <UnityButton onClick={onBack} className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800">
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
    // Higgs Domino style green background
    return 'bg-gradient-to-br from-emerald-500 via-green-600 to-emerald-700';
  };

  return (
    <div 
      className={`w-full min-h-screen flex flex-col ${mode === 'casual' ? 'p-2 sm:p-4' : ''}`}
      style={{
        ...(mode === 'casual' ? getTVScreenStyles() : {}),
        width: '100vw',
        height: '100dvh', // Dynamic viewport height for mobile
        minWidth: '320px',
        minHeight: '100dvh',
        overflow: 'hidden auto',
        boxSizing: 'border-box'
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
      {/* Mobile-Optimized Compact Header */}
      <div className="bg-gradient-to-r from-green-800/90 via-emerald-700/90 to-green-800/90 backdrop-blur-md border-b-2 border-yellow-400/40 p-1 sm:p-2 flex-shrink-0">
        
        {/* Compact Economy Display */}
        <div className="max-w-6xl mx-auto mb-1 sm:mb-2">
          {playerData && (
            <EconomyDisplay
              coins={playerData.coins}
              gems={playerData.gems}
              xp={playerData.xp}
              level={playerData.level}
              rankPoints={playerData.rankPoints}
              onOpenStore={() => setShowStore(true)}
              onOpenDailyRewards={() => setShowDailyRewards(true)}
            />
          )}
        </div>

        {/* Compact Mode & Controls Row */}
        <div className="flex items-center justify-between max-w-6xl mx-auto gap-1">
          <UnityButton onClick={onBack} size="sm" className="bg-red-600/80 hover:bg-red-600 border border-red-400/50 px-2 py-1">
            <ArrowLeft className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">KELUAR</span>
            <span className="sm:hidden text-xs">EXIT</span>
          </UnityButton>
          
          <div className="bg-gradient-to-r from-purple-900/80 to-blue-900/80 backdrop-blur-md px-2 sm:px-4 py-1 sm:py-2 rounded-lg border border-purple-400/30 shadow-lg">
            <div className="flex items-center gap-1 sm:gap-2 text-white font-bold text-xs sm:text-sm">
              {mode === 'casual' && <Users className="w-3 h-3 sm:w-4 sm:h-4 text-blue-400" />}
              {mode === 'ranked' && <Crown className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-400" />}
              {mode === 'tournament' && <Trophy className="w-3 h-3 sm:w-4 sm:h-4 text-orange-400" />}
              {mode === 'training' && <Star className="w-3 h-3 sm:w-4 sm:h-4 text-green-400" />}
              <span className="truncate">{getModeDisplayName(mode)}</span>
            </div>
          </div>

          <div className="text-white text-xs bg-black/20 px-1 sm:px-2 py-1 rounded border border-white/20">
            <span className="hidden sm:inline">Room: </span>{gameState.roomId?.slice(-4) || 'Conn...'}
          </div>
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

      {/* Mobile-Optimized Game Screen */}
      {gameState.gameStarted && (
        <div className="flex-1 p-1 w-full" style={{ height: 'calc(100dvh - 80px)' }}>
          {/* Game Layout */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-1 border border-white/20 mb-1 flex flex-col">

            
            {/* Players Table - Clean */}
            <div data-game-area className="relative bg-black/20 rounded-xl p-1 h-[240px] sm:h-[260px] flex-1">
              {/* Center Table Area with Board - Drop Zone - Smaller */}
              <div 
                className="absolute inset-8 sm:inset-12 bg-gradient-to-br from-green-800 via-green-700 to-green-900 rounded-full shadow-2xl border-2 sm:border-3 border-amber-600 flex items-center justify-center"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const tileIndex = parseInt(e.dataTransfer.getData('text/plain'));
                  if (gameState.isMyTurn && tileIndex !== null && !isNaN(tileIndex)) {
                    // Auto-place on appropriate side based on board state
                    if (gameState.board.length === 0) {
                      playTile(tileIndex, 'left');
                    } else {
                      // Try left first, then right
                      const tile = gameState.myHand[tileIndex];
                      const leftEnd = gameState.board[0][0];
                      const rightEnd = gameState.board[gameState.board.length - 1][1];
                      
                      if (tile[0] === leftEnd || tile[1] === leftEnd) {
                        playTile(tileIndex, 'left');
                      } else if (tile[0] === rightEnd || tile[1] === rightEnd) {
                        playTile(tileIndex, 'right');
                      }
                    }
                  }
                }}
              >
                <div className="text-center text-white relative w-full h-full">
                  {/* Game Board in Center */}
                  {gameState.board.length > 0 ? (
                    <div className="absolute inset-2 flex items-center justify-center">
                      <div className="flex flex-wrap items-center justify-center gap-1 max-w-full overflow-hidden p-1">
                        {gameState.board.map((tile, index) => (
                          <div
                            key={index}
                            className={`
                              relative transition-all duration-500 transform w-6 h-12 sm:w-7 sm:h-14
                              ${justPlacedTileIndex === index ? 'animate-bounce scale-110' : ''}
                              ${animatingTiles.has(index) ? 'animate-pulse shadow-lg shadow-yellow-400/50' : ''}
                              ${index > 0 && gameState.board[index-1][1] === tile[0] ? '' : 'rotate-90'}
                            `}
                            style={{
                              transformOrigin: 'center'
                            }}
                          >
                            <div className="w-full h-full bg-gradient-to-br from-amber-900 via-orange-800 to-amber-900 rounded-lg border-2 border-amber-700 shadow-lg flex flex-col items-center justify-center relative overflow-hidden">
                              {/* Batik pattern background */}
                              <div className="absolute inset-0 opacity-30" style={{
                                backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23D2691E' fill-opacity='0.4'%3E%3Cpath d='M20 20c0 0 8-12 8-12s8 12 8 12-8 12-8 12-8-12-8-12zm0 0c0 0-8-12-8-12s-8 12-8 12 8 12 8 12 8-12 8-12z'/%3E%3C/g%3E%3C/svg%3E")`,
                                backgroundSize: '20px 20px'
                              }}></div>
                              
                              {/* Top half dots */}
                              <div className="flex-1 flex items-center justify-center relative z-10">
                                <div className="grid grid-cols-3 gap-0.5">
                                  {Array.from({ length: tile[0] }, (_, i) => (
                                    <div key={i} className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-yellow-200 rounded-full shadow-sm"></div>
                                  ))}
                                </div>
                              </div>
                              
                              {/* Divider */}
                              <div className="w-full h-px bg-amber-600 relative z-10"></div>
                              
                              {/* Bottom half dots */}
                              <div className="flex-1 flex items-center justify-center relative z-10">
                                <div className="grid grid-cols-3 gap-0.5">
                                  {Array.from({ length: tile[1] }, (_, i) => (
                                    <div key={i} className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-yellow-200 rounded-full shadow-sm"></div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <div className="text-yellow-400 font-bold text-lg sm:text-xl mb-2">DOMINO</div>
                        <div className="bg-black/50 rounded-lg px-2 py-1 text-xs sm:text-sm">
                          Papan Kosong
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Boneyard Info */}
                  <div className="absolute bottom-2 right-2 bg-black/70 rounded-lg px-2 py-1 text-xs">
                    Boneyard: {gameState.boneyardCount}
                  </div>
                </div>
              </div>

              {/* Player Avatars Around Table */}
              {gameState.players.map((player, index) => {
                const isCurrentPlayer = player.id === playerData?.id;
                const avatarImages = ['/images/karakterr.png', '/images/karakterr1.png', '/images/karakterr4.png', '/images/karakterr5.png'];
                
                // Higgs Domino style - 4 pemain positioning
                const positions = [
                  { bottom: '5px', left: '50%', transform: 'translateX(-50%)' }, // Bottom (You)
                  { top: '5px', left: '50%', transform: 'translateX(-50%)' },    // Top  
                  { top: '50%', right: '5px', transform: 'translateY(-50%)' },   // Right
                  { top: '50%', left: '5px', transform: 'translateY(-50%)' }     // Left
                ];
                
                const position = positions[index] || positions[0];
                
                return (
                  <div 
                    key={player.id}
                    className="absolute"
                    style={position}
                  >
                    {/* Higgs Domino Style Player Card */}
                    <div className="flex flex-col items-center">
                      <div className="relative">
                        {/* Player Avatar with Higgs Style */}
                        <div className="relative bg-gradient-to-b from-amber-400 to-orange-600 rounded-lg p-1 shadow-lg border-2 border-yellow-300">
                          <img 
                            src={isCurrentPlayer ? '/images/karakterr.png' : avatarImages[index % avatarImages.length]}
                            alt={isCurrentPlayer ? "Your Avatar" : player.name}
                            className={`w-12 h-12 rounded-md object-cover transition-all duration-300 ${
                              isCurrentPlayer ? 'ring-2 ring-yellow-400' : 
                              aiThinkingStates[player.id]?.thinking ? 'ring-2 ring-orange-400 animate-pulse' :
                              playerGestures[player.id] === 'satisfied' ? 'ring-2 ring-green-400' :
                              'ring-1 ring-white/50'
                            }`}
                          style={{ 
                            objectPosition: 'center 30%',
                            background: isCurrentPlayer ? 
                              'linear-gradient(135deg, #fef3c7, #f59e0b)' : 
                              `linear-gradient(135deg, #dbeafe, ${index % 2 === 0 ? '#3b82f6' : '#8b5cf6'})`
                          }}
                          onError={(e) => {
                            e.currentTarget.src = isCurrentPlayer ? "/images/female-character.png" : "/images/male-character.png";
                          }}
                        />
                          {/* Turn Indicator - Higgs Style */}
                          {(isCurrentPlayer ? gameState.isMyTurn : gameState.currentPlayer === player.id) && (
                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border border-white animate-pulse"></div>
                          )}
                        </div>
                        
                        {/* Player Name - Higgs Style */}
                        <div className="mt-1 text-center">
                          <div className={`text-xs font-bold px-2 py-1 rounded-lg shadow-md ${
                            isCurrentPlayer ? 'bg-yellow-400 text-black' : 'bg-white/90 text-gray-800'
                          }`}>
                            {isCurrentPlayer ? 'YOU' : player.name}
                          </div>
                        </div>
                        
                        {/* Card Count - Higgs Style */}
                        <div className="absolute -bottom-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center border-2 border-white shadow-lg">
                          {isCurrentPlayer ? gameState.myHand.length : (gameState.handsCount[player.id] || 7)}
                        </div>
                      </div>
                      <div className="text-white text-center">
                        <div className={`text-sm font-bold mb-1 ${isCurrentPlayer ? 'text-yellow-300' : 'text-blue-300'}`}>
                          {isCurrentPlayer ? 'ANDA' : player.name}
                        </div>
                        <div className="text-xs">
                          {/* Enhanced AI Interactive Status */}
                          {!isCurrentPlayer && (
                            <>
                              {/* Brown Themed Player Actions */}
                              {recentPlayerActions[player.id] === 'analyzing' && (
                                <div className="bg-amber-800/90 px-2 py-1 rounded-full border border-amber-600 animate-pulse mb-1">
                                  <span className="text-yellow-200">🎮 Cari Strategi</span>
                                </div>
                              )}
                              {recentPlayerActions[player.id] === 'calculating' && (
                                <div className="bg-orange-800/90 px-2 py-1 rounded-full border border-orange-600 animate-pulse mb-1">
                                  <span className="text-yellow-200">⚡ Kalkulasi</span>
                                </div>
                              )}
                              {recentPlayerActions[player.id] === 'thinking' && (
                                <div className="bg-amber-900/90 px-2 py-1 rounded-full border border-amber-700 animate-pulse mb-1">
                                  <span className="text-yellow-200">🎯 Fokus</span>
                                </div>
                              )}
                              {recentPlayerActions[player.id] === 'selecting' && (
                                <div className="bg-yellow-800/90 px-2 py-1 rounded-full border border-yellow-600 animate-bounce mb-1">
                                  <span className="text-yellow-200">🔥 Siap Attack!</span>
                                </div>
                              )}
                              {recentPlayerActions[player.id] === 'placing' && (
                                <div className="bg-orange-900/90 px-2 py-1 rounded-full border border-orange-700 animate-pulse mb-1">
                                  <span className="text-yellow-200">💥 Execute!</span>
                                </div>
                              )}
                              {recentPlayerActions[player.id] === 'placed' && (
                                <div className="bg-amber-700/90 px-2 py-1 rounded-full border border-amber-500 mb-1">
                                  <span className="text-yellow-200">🚀 Perfect!</span>
                                </div>
                              )}
                              {recentPlayerActions[player.id] === 'drawing' && (
                                <div className="bg-amber-900/90 px-2 py-1 rounded-full border border-amber-700 animate-pulse mb-1">
                                  <span className="text-yellow-200">⭐ Power Up</span>
                                </div>
                              )}
                              {recentPlayerActions[player.id] === 'drew' && (
                                <div className="bg-orange-800/90 px-2 py-1 rounded-full border border-orange-600 mb-1">
                                  <span className="text-yellow-200">🎊 Reload!</span>
                                </div>
                              )}
                              
                              {/* Gaming Style Gestures */}
                              {playerGestures[player.id] === 'looking-cards' && (
                                <div className="bg-amber-800/80 px-2 py-1 rounded-full border border-amber-600 animate-pulse mb-1">
                                  <span className="text-yellow-200">👀 Scan Hand</span>
                                </div>
                              )}
                              {playerGestures[player.id] === 'studying-board' && (
                                <div className="bg-orange-900/80 px-2 py-1 rounded-full border border-orange-700 animate-pulse mb-1">
                                  <span className="text-yellow-200">🎯 Read Field</span>
                                </div>
                              )}
                              {playerGestures[player.id] === 'deciding' && (
                                <div className="bg-amber-900/80 px-2 py-1 rounded-full border border-amber-700 animate-pulse mb-1">
                                  <span className="text-yellow-200">⚡ Combo Time</span>
                                </div>
                              )}
                              {playerGestures[player.id] === 'satisfied' && (
                                <div className="bg-yellow-800/80 px-2 py-1 rounded-full border border-yellow-600 animate-bounce mb-1">
                                  <span className="text-yellow-200">🏆 Victory!</span>
                                </div>
                              )}
                              {playerGestures[player.id] === 'reaching-boneyard' && (
                                <div className="bg-amber-800/80 px-2 py-1 rounded-full border border-amber-600 animate-pulse mb-1">
                                  <span className="text-yellow-200">🎲 Draw Card</span>
                                </div>
                              )}
                              {playerGestures[player.id] === 'got-card' && (
                                <div className="bg-orange-700/80 px-2 py-1 rounded-full border border-orange-500 animate-bounce mb-1">
                                  <span className="text-yellow-200">✨ Bonus!</span>
                                </div>
                              )}
                              
                              {/* Brown Card Transition */}
                              {cardTransitions[player.id]?.show && cardTransitions[player.id]?.tileData && (
                                <div className="bg-red-900/90 px-2 py-1 rounded-full border border-red-700 animate-bounce mb-1">
                                  <span className="text-yellow-200">
                                    🃏 {cardTransitions[player.id].tileData![0]}-{cardTransitions[player.id].tileData![1]}
                                  </span>
                                </div>
                              )}
                            </>
                          )}
                          
                          <span className={
                            (isCurrentPlayer ? gameState.isMyTurn : gameState.currentPlayer === player.id) ? 
                            'text-green-300 bg-green-900/70 px-2 py-1 rounded-full border border-green-500 animate-pulse' : 
                            'text-orange-300 bg-orange-900/70 px-2 py-1 rounded-full border border-orange-500'
                          }>
                            {(isCurrentPlayer ? gameState.isMyTurn : gameState.currentPlayer === player.id) ? 
                              '🎯 MAIN' : '⏳ TUNGGU'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Turn Indicator */}
            <div className="text-center py-2">
              {gameState.isMyTurn ? (
                <div className="text-yellow-400 font-bold text-lg animate-pulse">🎯 GILIRAN ANDA!</div>
              ) : gameState.currentPlayer ? (
                <div className="text-orange-300 font-bold text-base animate-pulse">⏳ TUNGGU - {gameState.players.find(p => p.id === gameState.currentPlayer)?.name || 'Player'} sedang bermain</div>
              ) : (
                <div className="text-white/50">Permainan berlangsung...</div>
              )}
            </div>
          </div>

          {/* Player Hand - Mobile Optimized */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-1 sm:p-2 border border-white/20 relative flex-shrink-0">
            {/* Overlay saat bukan giliran */}
            {!gameState.isMyTurn && (
              <div className="absolute inset-0 bg-red-900/70 backdrop-blur-sm rounded-xl z-20 flex items-center justify-center border-2 border-red-500">
                <div className="text-center text-white">
                  <div className="text-6xl mb-3">🚫</div>
                  <div className="font-bold text-xl mb-2">BUKAN GILIRAN ANDA</div>
                  <div className="text-sm opacity-80">Tunggu giliran untuk bermain kartu</div>
                </div>
              </div>
            )}
            
            <h3 className="text-white font-bold mb-1 text-xs">Kartu Anda ({gameState.myHand.length})</h3>
            <div className="flex gap-1 justify-center items-center h-[60px] overflow-x-auto scrollbar-thin scrollbar-thumb-white/20">
              {gameState.myHand.map((tile, index) => (
                <div
                  key={index}
                  className={`
                    relative transition-all duration-300 transform w-7 h-12 cursor-pointer hover:scale-110 hover:-translate-y-1 flex-shrink-0
                    ${selectedTile === index ? 'scale-110 -translate-y-1 ring-2 ring-yellow-400' : ''}
                  `}
                  draggable={gameState.isMyTurn}
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', index.toString());
                    setSelectedTile(index);
                  }}
                  onClick={() => gameState.isMyTurn && setSelectedTile(selectedTile === index ? null : index)}
                >
                  <div className="w-full h-full bg-gradient-to-br from-amber-900 via-orange-800 to-amber-900 rounded-lg border-2 border-amber-700 shadow-lg flex flex-col items-center justify-center relative overflow-hidden">
                    {/* Batik pattern background */}
                    <div className="absolute inset-0 opacity-30" style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23D2691E' fill-opacity='0.4'%3E%3Cpath d='M20 20c0 0 8-12 8-12s8 12 8 12-8 12-8 12-8-12-8-12zm0 0c0 0-8-12-8-12s-8 12-8 12 8 12 8 12 8-12 8-12z'/%3E%3C/g%3E%3C/svg%3E")`,
                      backgroundSize: '20px 20px'
                    }}></div>
                    
                    {/* Top half dots */}
                    <div className="flex-1 flex items-center justify-center relative z-10">
                      <div className="grid grid-cols-3 gap-0.5">
                        {Array.from({ length: tile[0] }, (_, i) => (
                          <div key={i} className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-yellow-200 rounded-full shadow-sm"></div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Divider */}
                    <div className="w-full h-px bg-amber-600 relative z-10"></div>
                    
                    {/* Bottom half dots */}
                    <div className="flex-1 flex items-center justify-center relative z-10">
                      <div className="grid grid-cols-3 gap-0.5">
                        {Array.from({ length: tile[1] }, (_, i) => (
                          <div key={i} className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-yellow-200 rounded-full shadow-sm"></div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Higgs Domino Style Action Buttons */}
            <div className="mt-2 flex justify-center gap-2">
              {gameState.isMyTurn && (
                <>
                {selectedTile !== null && gameState.board.length > 0 && (
                  <>
                    {/* Left Button - Higgs Style */}
                    <button
                      onClick={() => playTile(selectedTile, 'left')}
                      className="bg-gradient-to-b from-blue-400 to-blue-600 hover:from-blue-500 hover:to-blue-700 text-white font-bold px-4 py-2 rounded-lg shadow-lg border-2 border-blue-300 transition-all duration-200 active:scale-95"
                    >
                      KIRI
                    </button>
                    {/* Right Button - Higgs Style */}
                    <button
                      onClick={() => playTile(selectedTile, 'right')}
                      className="bg-gradient-to-b from-blue-400 to-blue-600 hover:from-blue-500 hover:to-blue-700 text-white font-bold px-4 py-2 rounded-lg shadow-lg border-2 border-blue-300 transition-all duration-200 active:scale-95"
                    >
                      KANAN
                    </button>
                  </>
                )}
                {selectedTile !== null && gameState.board.length === 0 && (
                  <button
                    onClick={() => playTile(selectedTile, 'left')}
                    className="bg-gradient-to-b from-green-400 to-green-600 hover:from-green-500 hover:to-green-700 text-white font-bold px-6 py-2 rounded-lg shadow-lg border-2 border-green-300 transition-all duration-200 active:scale-95"
                  >
                    LETAKKAN
                  </button>
                )}
                {/* Draw Button - Higgs Style */}
                <button
                  onClick={drawTile}
                  disabled={gameState.boneyardCount === 0}
                  className="bg-gradient-to-b from-orange-400 to-orange-600 hover:from-orange-500 hover:to-orange-700 disabled:from-gray-400 disabled:to-gray-600 text-white font-bold px-4 py-2 rounded-lg shadow-lg border-2 border-orange-300 disabled:border-gray-400 transition-all duration-200 active:scale-95 disabled:active:scale-100"
                >
                  AMBIL ({gameState.boneyardCount})
                </button>
              </>
              )}
            </div>
          </div>

          {/* Game Log - Compact for Mobile */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-2 sm:p-3 border border-white/20 flex-shrink-0">
            <h4 className="text-white font-bold mb-1 sm:mb-2 text-xs sm:text-sm">Log Game</h4>
            <div className="text-white/70 text-xs space-y-0.5 sm:space-y-1 max-h-24 sm:max-h-32 overflow-y-auto scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
              {logs.slice(-6).map((log, index) => (
                <div key={index} className="break-words leading-relaxed">{log}</div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Store Modal */}
      {showStore && (
        <GameStore
          onClose={() => setShowStore(false)}
          playerCoins={playerData.coins}
          playerGems={playerData.gems}
          onPurchase={handleStorePurchase}
        />
      )}

      {/* Daily Rewards Modal */}
      {showDailyRewards && (
        <DailyRewardSystem
          onClose={() => setShowDailyRewards(false)}
          loginStreak={playerData.loginStreak}
          onClaimReward={handleDailyRewardClaim}
        />
      )}

      {/* AI Action Popup - Hanya tampil untuk AI, tidak untuk player */}
      {aiActionPopup.show && aiActionPopup.player && !gameState.isMyTurn && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="bg-gradient-to-b from-amber-900 via-orange-900 to-red-900 rounded-lg p-3 border-2 border-yellow-400 shadow-2xl relative overflow-hidden max-w-xs w-72 animate-in zoom-in-95 duration-300">
            
            {/* Indonesian Batik Pattern Background */}
            <div 
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23D97706' fill-opacity='0.3'%3E%3Cpath d='M40 40c13.807 0 25-11.193 25-25S53.807 0 40 0 15 11.193 15 25s11.193 25 25 25zm0 40c13.807 0 25-11.193 25-25S53.807 40 40 40s-25 11.193-25 25 11.193 25 25 25z'/%3E%3C/g%3E%3C/svg%3E")`
              }}
            ></div>

            <div className="relative z-10">
              {/* AI Player Header - Compact */}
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

              {/* Action Details - Compact */}
              <div className="bg-black/30 backdrop-blur-sm rounded-lg p-3 mb-4 border border-yellow-400/30">
                {aiActionPopup.action === 'place' && aiActionPopup.card && (
                  <>
                    <div className="text-yellow-100 text-xs mb-1 flex items-center">
                      <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full mr-2"></div>
                      Kartu: {aiActionPopup.card[0]}-{aiActionPopup.card[1]}
                    </div>
                    <div className="text-green-300 text-xs mb-1 flex items-center">
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-2"></div>
                      Execute!
                    </div>
                  </>
                )}
                {aiActionPopup.action === 'draw' && (
                  <>
                    <div className="text-orange-200 text-xs mb-1 flex items-center">
                      <div className="w-1.5 h-1.5 bg-orange-400 rounded-full mr-2"></div>
                      No matching cards
                    </div>
                    <div className="text-blue-300 text-xs mb-1 flex items-center">
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mr-2"></div>
                      Reload strategy!
                    </div>
                  </>
                )}
                {aiActionPopup.action === 'victory' && (
                  <>
                    <div className="text-yellow-100 text-sm mb-2 flex items-center justify-center font-bold">
                      <div className="w-2 h-2 bg-yellow-400 rounded-full mr-2 animate-bounce"></div>
                      Anda Menang!
                    </div>
                    <div className="text-green-300 text-xs mb-1 flex items-center">
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-2"></div>
                      +500 XP Bonus!
                    </div>
                  </>
                )}
                {aiActionPopup.action === 'waiting' && (
                  <>
                    <div className="text-orange-200 text-xs mb-1 flex items-center">
                      <div className="w-1.5 h-1.5 bg-orange-400 rounded-full mr-2 animate-pulse"></div>
                      Kartu sudah dimainkan
                    </div>
                    <div className="text-blue-300 text-xs mb-1 flex items-center">
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full mr-2 animate-pulse"></div>
                      Menunggu AI players
                    </div>
                  </>
                )}
              </div>

              {/* Character Display - Compact */}
              <div className="flex justify-center mb-4">
                <img 
                  src="/images/karakterr1.png"
                  alt={aiActionPopup.player.name}
                  className="w-16 h-20 object-contain drop-shadow-lg"
                />
              </div>

              {/* Status - Compact */}
              <div className="text-center">
                <div className="text-yellow-200 font-bold text-sm">
                  {aiActionPopup.action === 'place' ? '🚀 Perfect!' : 
                   aiActionPopup.action === 'draw' ? '⭐ Reload!' :
                   aiActionPopup.action === 'victory' ? '🎉 Victory!' :
                   aiActionPopup.action === 'waiting' ? '⏳ Waiting!' : '🚀 Perfect!'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}