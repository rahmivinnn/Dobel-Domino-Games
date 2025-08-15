import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, Volume2, VolumeX, Settings, Users, Trophy, Star, Clock, Zap } from 'lucide-react';
import { toast } from 'sonner';

// Types for the new domino game
interface DominoTile {
  top: number;
  bottom: number;
  id: string;
}

interface Player {
  id: string;
  name: string;
  avatar: string;
  cards: DominoTile[];
  cardCount: number;
  position: 'bottom' | 'left' | 'top' | 'right';
  isBot: boolean;
  botType?: 'aggressive' | 'defensive' | 'random';
  isCurrentTurn: boolean;
  rank?: string;
}

interface GameState {
  players: Player[];
  board: DominoTile[];
  boneyard: DominoTile[];
  currentTurn: string;
  gameStarted: boolean;
  gameEnded: boolean;
  winner: string | null;
  turnTimeLeft: number;
  lastMove: string | null;
  gameMode: 'casual' | 'ranked' | 'competitive' | 'training';
}

interface DominoGameNewProps {
  mode: 'casual' | 'ranked' | 'competitive' | 'training';
  playerData: any;
  onGameEnd: (result: 'win' | 'lose' | 'draw', xp: number) => void;
  onBack: () => void;
}

const DominoGameNew: React.FC<DominoGameNewProps> = ({ mode, playerData, onGameEnd, onBack }) => {
  const [gameState, setGameState] = useState<GameState>({
    players: [],
    board: [],
    boneyard: [],
    currentTurn: '',
    gameStarted: false,
    gameEnded: false,
    winner: null,
    turnTimeLeft: 30,
    lastMove: null,
    gameMode: mode
  });

  const [selectedTile, setSelectedTile] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const aiThinkingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Generate domino set (0-6 double six dominoes)
  const generateDominoSet = useCallback((): DominoTile[] => {
    const tiles: DominoTile[] = [];
    let id = 0;
    
    for (let i = 0; i <= 6; i++) {
      for (let j = i; j <= 6; j++) {
        tiles.push({
          top: i,
          bottom: j,
          id: `domino-${id++}`
        });
      }
    }
    
    // Shuffle the tiles
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
    
    return tiles;
  }, []);

  // Initialize game
  const initializeGame = useCallback(() => {
    const allTiles = generateDominoSet();
    const humanPlayer: Player = {
      id: playerData.id,
      name: playerData.username || 'Player',
      avatar: '/images/w2_new.png',
      cards: [],
      cardCount: 7,
      position: 'bottom',
      isBot: false,
      isCurrentTurn: false,
      rank: playerData.rank
    };

    // Create 3 AI bots with different personalities
    const botPlayers: Player[] = [
      {
        id: 'bot-left',
        name: 'Chanis-Bot',
        avatar: '/images/w6_new.png',
        cards: [],
        cardCount: 7,
        position: 'left',
        isBot: true,
        botType: 'aggressive',
        isCurrentTurn: false,
        rank: 'Gold II'
      },
      {
        id: 'bot-top',
        name: 'Riamin-Bot',
        avatar: '/images/w2_new.png',
        cards: [],
        cardCount: 7,
        position: 'top',
        isBot: true,
        botType: 'defensive',
        isCurrentTurn: false,
        rank: 'Platinum I'
      },
      {
        id: 'bot-right',
        name: 'Bayu-Bot',
        avatar: '/images/w6_new.png',
        cards: [],
        cardCount: 7,
        position: 'right',
        isBot: true,
        botType: 'random',
        isCurrentTurn: false,
        rank: 'Diamond III'
      }
    ];

    const allPlayers = [humanPlayer, ...botPlayers];
    
    // Deal 7 cards to each player
    const humanCards = allTiles.slice(0, 7);
    const updatedPlayers = allPlayers.map(player => ({
      ...player,
      cards: player.id === playerData.id ? humanCards : [], // Only show human player's cards
      cardCount: 7
    }));

    // Initialize bot hands and remaining tiles go to boneyard
    const currentBotHands = initializeBotHands(allPlayers, allTiles);
    const boneyard = allTiles.slice(28);
    
    // Determine starting player (random for now, in real domino it's highest double)
    const startingPlayerIndex = Math.floor(Math.random() * 4);
    updatedPlayers[startingPlayerIndex].isCurrentTurn = true;

    setGameState({
      players: updatedPlayers,
      board: [],
      boneyard: boneyard,
      currentTurn: updatedPlayers[startingPlayerIndex].id,
      gameStarted: true,
      gameEnded: false,
      winner: null,
      turnTimeLeft: 30,
      lastMove: null,
      gameMode: mode
    });

    toast.success(`Game ${mode.toUpperCase()} dimulai! Giliran: ${updatedPlayers[startingPlayerIndex].name}`);
    
    // If starting player is bot, trigger AI move
    if (updatedPlayers[startingPlayerIndex].isBot) {
      triggerBotMove(updatedPlayers[startingPlayerIndex]);
    }
  }, [mode, playerData, generateDominoSet]);

  // Advanced Bot AI with persistent hands
  const [botHands, setBotHands] = useState<{ [botId: string]: DominoTile[] }>({});

  // Initialize bot hands
  const initializeBotHands = useCallback((players: Player[], tiles: DominoTile[]) => {
    const hands: { [botId: string]: DominoTile[] } = {};
    let tileIndex = 7; // Human gets first 7 cards
    
    players.filter(p => p.isBot).forEach(bot => {
      hands[bot.id] = tiles.slice(tileIndex, tileIndex + 7);
      tileIndex += 7;
    });
    
    setBotHands(hands);
    return hands;
  }, []);

  // Bot AI Logic with persistent hands
  const getBotMove = useCallback((bot: Player, board: DominoTile[], boneyard: DominoTile[], currentBotHands: { [botId: string]: DominoTile[] }) => {
    const botHand = currentBotHands[bot.id] || [];
    
    // Get playable ends
    const leftEnd = board.length > 0 ? board[0].top : null;
    const rightEnd = board.length > 0 ? board[board.length - 1].bottom : null;

    // Find playable tiles
    const playableTiles = botHand.filter(tile => {
      if (board.length === 0) return true; // First move
      return (tile.top === leftEnd || tile.bottom === leftEnd || 
              tile.top === rightEnd || tile.bottom === rightEnd);
    });

    if (playableTiles.length > 0) {
      let selectedTile;
      
      switch (bot.botType) {
        case 'aggressive':
          // Aggressive: prioritize blocking opponent opportunities + high value
          selectedTile = playableTiles.reduce((best, tile) => {
            const tileValue = tile.top + tile.bottom;
            const bestValue = best.top + best.bottom;
            
            // Prefer doubles (blocking potential) or high values
            const tileScore = (tile.top === tile.bottom ? 5 : 0) + tileValue;
            const bestScore = (best.top === best.bottom ? 5 : 0) + bestValue;
            
            return tileScore > bestScore ? tile : best;
          });
          break;
          
        case 'defensive':
          // Defensive: save high cards, play small ones, avoid creating easy opportunities
          selectedTile = playableTiles.reduce((best, tile) => {
            const tileValue = tile.top + tile.bottom;
            const bestValue = best.top + best.bottom;
            
            // Prefer low values but avoid creating common numbers (3,4,5,6)
            const commonPenalty = ([3,4,5,6].includes(tile.top) || [3,4,5,6].includes(tile.bottom)) ? 2 : 0;
            const bestCommonPenalty = ([3,4,5,6].includes(best.top) || [3,4,5,6].includes(best.bottom)) ? 2 : 0;
            
            const tileScore = tileValue + commonPenalty;
            const bestScore = bestValue + bestCommonPenalty;
            
            return tileScore < bestScore ? tile : best;
          });
          break;
          
        case 'random':
        default:
          // Random with slight preference for mid-value tiles
          if (Math.random() > 0.3) {
            selectedTile = playableTiles[Math.floor(Math.random() * playableTiles.length)];
          } else {
            // Occasionally make "smart" moves
            selectedTile = playableTiles.reduce((best, tile) => {
              const tileValue = tile.top + tile.bottom;
              const bestValue = best.top + best.bottom;
              return Math.abs(tileValue - 7) < Math.abs(bestValue - 7) ? tile : best;
            });
          }
          break;
      }

      // Determine which end to play on with AI strategy
      let side: 'left' | 'right' = 'left';
      let tileToPlay = selectedTile;
      
      if (board.length === 0) {
        side = 'left';
      } else {
        const canPlayLeft = selectedTile.top === leftEnd || selectedTile.bottom === leftEnd;
        const canPlayRight = selectedTile.top === rightEnd || selectedTile.bottom === rightEnd;
        
        if (canPlayLeft && canPlayRight) {
          // Strategic side selection based on bot type
          switch (bot.botType) {
            case 'aggressive':
              // Try to create difficult numbers
              side = (leftEnd! < rightEnd!) ? 'left' : 'right';
              break;
            case 'defensive':
              // Try to create easier numbers for themselves
              side = (leftEnd! > rightEnd!) ? 'left' : 'right';
              break;
            default:
              side = Math.random() > 0.5 ? 'left' : 'right';
          }
        } else if (canPlayLeft) {
          side = 'left';
        } else {
          side = 'right';
        }

        // Adjust tile orientation
        const targetEnd = side === 'left' ? leftEnd! : rightEnd!;
        if (selectedTile.top !== targetEnd && selectedTile.bottom === targetEnd) {
          tileToPlay = { ...selectedTile, top: selectedTile.bottom, bottom: selectedTile.top };
        }
      }

      return { type: 'play', tile: tileToPlay, side, tileId: selectedTile.id };
    } else if (boneyard.length > 0) {
      return { type: 'draw' };
    } else {
      return { type: 'pass' };
    }
  }, []);

  // Execute bot move with natural delay and thinking behavior
  const triggerBotMove = useCallback((bot: Player) => {
    // Different thinking times based on bot personality
    let baseDelay = 500;
    let randomDelay = 1000;
    
    switch (bot.botType) {
      case 'aggressive':
        baseDelay = 300; // Quick decisions
        randomDelay = 700;
        break;
      case 'defensive':
        baseDelay = 800; // More deliberate
        randomDelay = 1200;
        break;
      case 'random':
        baseDelay = 400;
        randomDelay = 800;
        break;
    }
    
    const delay = baseDelay + Math.random() * randomDelay;
    
    if (aiThinkingTimeoutRef.current) {
      clearTimeout(aiThinkingTimeoutRef.current);
    }

    // Show thinking indicator
    toast.info(`${bot.name} sedang berpikir...`);

    aiThinkingTimeoutRef.current = setTimeout(() => {
      const move = getBotMove(bot, gameState.board, gameState.boneyard, botHands);
      executeBotMove(bot, move);
    }, delay);
  }, [gameState.board, gameState.boneyard, botHands, getBotMove]);

  // Execute the bot's move with hand management
  const executeBotMove = useCallback((bot: Player, move: any) => {
    setGameState(prevState => {
      if (prevState.gameEnded || prevState.currentTurn !== bot.id) {
        return prevState;
      }

      let newState = { ...prevState };
      
      if (move.type === 'play') {
        // Bot plays a tile
        const newBoard = [...prevState.board];
        if (move.side === 'left') {
          newBoard.unshift(move.tile);
        } else {
          newBoard.push(move.tile);
        }
        
        // Update bot's hand
        setBotHands(prevHands => ({
          ...prevHands,
          [bot.id]: prevHands[bot.id].filter(tile => tile.id !== move.tileId)
        }));
        
        const updatedPlayers = prevState.players.map(p => {
          if (p.id === bot.id) {
            return { ...p, cardCount: p.cardCount - 1, isCurrentTurn: false };
          }
          return { ...p, isCurrentTurn: false };
        });

        // Check for win
        if (updatedPlayers.find(p => p.id === bot.id)?.cardCount === 0) {
          newState = {
            ...newState,
            players: updatedPlayers,
            board: newBoard,
            gameEnded: true,
            winner: bot.id,
            lastMove: `${bot.name} menang!`
          };
          
          // Calculate XP for offline mode
          const xpGained = mode === 'training' ? 15 : 0; // Lose XP
          onGameEnd('lose', xpGained);
          toast.error(`${bot.name} menang dengan gaya ${bot.botType}!`);
          return newState;
        }

        newState.players = updatedPlayers;
        newState.board = newBoard;
        newState.lastMove = `${bot.name} (${bot.botType?.toUpperCase()}) memainkan [${move.tile.top}|${move.tile.bottom}]`;
        
        toast.success(newState.lastMove);
        
      } else if (move.type === 'draw') {
        // Bot draws from boneyard
        if (prevState.boneyard.length > 0) {
          const newBoneyard = [...prevState.boneyard];
          const drawnTile = newBoneyard.pop()!;
          
          // Add tile to bot's hand
          setBotHands(prevHands => ({
            ...prevHands,
            [bot.id]: [...prevHands[bot.id], drawnTile]
          }));
          
          const updatedPlayers = prevState.players.map(p => {
            if (p.id === bot.id) {
              return { ...p, cardCount: p.cardCount + 1, isCurrentTurn: false };
            }
            return { ...p, isCurrentTurn: false };
          });
          
          newState.players = updatedPlayers;
          newState.boneyard = newBoneyard;
          newState.lastMove = `${bot.name} (${bot.botType?.toUpperCase()}) mengambil kartu [${drawnTile.top}|${drawnTile.bottom}]`;
          
          toast.info(newState.lastMove);
        }
        
      } else if (move.type === 'pass') {
        // Bot passes
        const updatedPlayers = prevState.players.map(p => ({
          ...p,
          isCurrentTurn: false
        }));
        
        newState.players = updatedPlayers;
        newState.lastMove = `${bot.name} (${bot.botType?.toUpperCase()}) melewati giliran`;
        
        toast.warning(newState.lastMove);
      }

      // Move to next player
      const currentIndex = prevState.players.findIndex(p => p.id === bot.id);
      const nextIndex = (currentIndex + 1) % prevState.players.length;
      const nextPlayer = prevState.players[nextIndex];
      
      newState.players[nextIndex] = { ...newState.players[nextIndex], isCurrentTurn: true };
      newState.currentTurn = nextPlayer.id;
      newState.turnTimeLeft = 30;
      
      // If next player is also a bot, trigger their move
      if (nextPlayer.isBot && !newState.gameEnded) {
        setTimeout(() => {
          if (!newState.gameEnded) {
            triggerBotMove(nextPlayer);
          }
        }, 200);
      }
      
      return newState;
    });
  }, [mode, onGameEnd, triggerBotMove]);

  // Human player plays a tile
  const playTile = useCallback((tileId: string, side: 'left' | 'right') => {
    const humanPlayer = gameState.players.find(p => p.id === playerData.id);
    if (!humanPlayer || !humanPlayer.isCurrentTurn || gameState.gameEnded) return;

    const tile = humanPlayer.cards.find(t => t.id === tileId);
    if (!tile) return;

    // Validate move
    if (gameState.board.length > 0) {
      const leftEnd = gameState.board[0].top;
      const rightEnd = gameState.board[gameState.board.length - 1].bottom;
      
      const canPlayLeft = tile.top === leftEnd || tile.bottom === leftEnd;
      const canPlayRight = tile.top === rightEnd || tile.bottom === rightEnd;
      
      if ((side === 'left' && !canPlayLeft) || (side === 'right' && !canPlayRight)) {
        toast.error('Kartu tidak bisa dimainkan di posisi tersebut!');
        return;
      }
    }

    setGameState(prevState => {
      const newBoard = [...prevState.board];
      let tileToPlay = { ...tile };
      
      // Adjust tile orientation
      if (newBoard.length > 0) {
        if (side === 'left') {
          const leftEnd = newBoard[0].top;
          if (tileToPlay.bottom !== leftEnd && tileToPlay.top === leftEnd) {
            tileToPlay = { ...tileToPlay, top: tile.bottom, bottom: tile.top };
          }
          newBoard.unshift(tileToPlay);
        } else {
          const rightEnd = newBoard[newBoard.length - 1].bottom;
          if (tileToPlay.top !== rightEnd && tileToPlay.bottom === rightEnd) {
            tileToPlay = { ...tileToPlay, top: tile.bottom, bottom: tile.top };
          }
          newBoard.push(tileToPlay);
        }
      } else {
        newBoard.push(tileToPlay);
      }

      // Update human player
      const updatedPlayers = prevState.players.map(p => {
        if (p.id === playerData.id) {
          return { 
            ...p, 
            cards: p.cards.filter(c => c.id !== tileId), 
            cardCount: p.cardCount - 1,
            isCurrentTurn: false
          };
        }
        return { ...p, isCurrentTurn: false };
      });

      // Check for win
      const humanPlayerUpdated = updatedPlayers.find(p => p.id === playerData.id);
      if (humanPlayerUpdated?.cardCount === 0) {
        const xpGained = mode === 'training' ? 60 : 100; // Win XP
        onGameEnd('win', xpGained);
        toast.success('Selamat! Anda menang!');
        
        return {
          ...prevState,
          players: updatedPlayers,
          board: newBoard,
          gameEnded: true,
          winner: playerData.id,
          lastMove: 'Anda menang!'
        };
      }

      // Move to next player
      const currentIndex = prevState.players.findIndex(p => p.id === playerData.id);
      const nextIndex = (currentIndex + 1) % prevState.players.length;
      const nextPlayer = prevState.players[nextIndex];
      
      updatedPlayers[nextIndex] = { ...updatedPlayers[nextIndex], isCurrentTurn: true };
      
      const newState = {
        ...prevState,
        players: updatedPlayers,
        board: newBoard,
        currentTurn: nextPlayer.id,
        turnTimeLeft: 30,
        lastMove: `Anda memainkan [${tileToPlay.top}|${tileToPlay.bottom}]`
      };

      toast.success(newState.lastMove);
      
      // If next player is bot, trigger their move
      if (nextPlayer.isBot) {
        setTimeout(() => {
          triggerBotMove(nextPlayer);
        }, 100);
      }
      
      return newState;
    });

    setSelectedTile(null);
  }, [gameState, playerData.id, mode, onGameEnd, triggerBotMove]);

  // Human player draws from boneyard
  const drawTile = useCallback(() => {
    const humanPlayer = gameState.players.find(p => p.id === playerData.id);
    if (!humanPlayer || !humanPlayer.isCurrentTurn || gameState.gameEnded || gameState.boneyard.length === 0) return;

    setGameState(prevState => {
      const newBoneyard = [...prevState.boneyard];
      const drawnTile = newBoneyard.pop();
      if (!drawnTile) return prevState;

      const updatedPlayers = prevState.players.map(p => {
        if (p.id === playerData.id) {
          return { 
            ...p, 
            cards: [...p.cards, drawnTile], 
            cardCount: p.cardCount + 1,
            isCurrentTurn: false
          };
        }
        return { ...p, isCurrentTurn: false };
      });

      // Move to next player
      const currentIndex = prevState.players.findIndex(p => p.id === playerData.id);
      const nextIndex = (currentIndex + 1) % prevState.players.length;
      const nextPlayer = prevState.players[nextIndex];
      
      updatedPlayers[nextIndex] = { ...updatedPlayers[nextIndex], isCurrentTurn: true };
      
      const newState = {
        ...prevState,
        players: updatedPlayers,
        boneyard: newBoneyard,
        currentTurn: nextPlayer.id,
        turnTimeLeft: 30,
        lastMove: `Anda mengambil kartu [${drawnTile.top}|${drawnTile.bottom}]`
      };

      toast.success(newState.lastMove);
      
      // If next player is bot, trigger their move
      if (nextPlayer.isBot) {
        setTimeout(() => {
          triggerBotMove(nextPlayer);
        }, 100);
      }
      
      return newState;
    });
  }, [gameState, playerData.id, triggerBotMove]);

  // Initialize game on mount
  useEffect(() => {
    if (!gameState.gameStarted) {
      initializeGame();
    }
  }, [initializeGame, gameState.gameStarted]);

  // Turn timer
  useEffect(() => {
    if (gameState.gameStarted && !gameState.gameEnded && gameState.turnTimeLeft > 0) {
      const timer = setTimeout(() => {
        setGameState(prev => ({ ...prev, turnTimeLeft: prev.turnTimeLeft - 1 }));
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [gameState.turnTimeLeft, gameState.gameStarted, gameState.gameEnded]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (aiThinkingTimeoutRef.current) {
        clearTimeout(aiThinkingTimeoutRef.current);
      }
    };
  }, []);

  const currentPlayer = gameState.players.find(p => p.id === gameState.currentTurn);
  const humanPlayer = gameState.players.find(p => p.id === playerData.id);
  const isMyTurn = currentPlayer?.id === playerData.id;

  // Get mode styles
  const getModeStyles = () => {
    switch (mode) {
      case 'casual':
        return { gradient: 'from-blue-600 to-indigo-700', icon: '🎮', color: 'blue' };
      case 'ranked':
        return { gradient: 'from-amber-600 to-orange-700', icon: '🏆', color: 'amber' };
      case 'competitive':
        return { gradient: 'from-red-600 to-pink-700', icon: '👑', color: 'red' };
      case 'training':
        return { gradient: 'from-green-600 to-emerald-700', icon: '🎯', color: 'green' };
      default:
        return { gradient: 'from-gray-600 to-gray-700', icon: '🎲', color: 'gray' };
    }
  };

  const modeStyles = getModeStyles();

  return (
    <div className="w-full h-screen bg-gradient-to-br from-emerald-800 via-green-700 to-teal-800 relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div 
          className="w-full h-full"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 50%, rgba(120, 220, 120, 0.3) 0%, transparent 50%), 
                             radial-gradient(circle at 80% 50%, rgba(120, 180, 220, 0.3) 0%, transparent 50%)`
          }}
        />
      </div>

      {/* Header */}
      <div className={`absolute top-0 left-0 right-0 z-50 bg-gradient-to-r ${modeStyles.gradient} px-4 py-3 shadow-2xl border-b-4 border-yellow-400/50`}>
        <div className="flex justify-between items-center max-w-6xl mx-auto">
          {/* Left - Back button and mode info */}
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors border border-white/30"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </button>
            <div className="text-white">
              <div className="text-lg font-bold flex items-center gap-2">
                <span className="text-2xl">{modeStyles.icon}</span>
                {mode.toUpperCase()} MODE
              </div>
              <div className="text-sm opacity-90">
                {gameState.lastMove || 'Game dimulai'}
              </div>
            </div>
          </div>

          {/* Center - Turn info */}
          <div className="flex items-center gap-4">
            <div className="bg-amber-900/40 backdrop-blur-sm rounded-xl px-4 py-2 border border-yellow-400/30">
              <div className="text-white text-center">
                <div className="text-xs opacity-80">GILIRAN</div>
                <div className="text-sm font-bold">
                  {currentPlayer?.name || 'Loading...'}
                </div>
              </div>
            </div>
            
            <div className="bg-amber-900/40 backdrop-blur-sm rounded-xl px-4 py-2 border border-yellow-400/30">
              <div className="text-white text-center">
                <div className="text-xs opacity-80">WAKTU</div>
                <div className={`text-lg font-bold ${gameState.turnTimeLeft <= 10 ? 'text-red-300 animate-pulse' : 'text-white'}`}>
                  {gameState.turnTimeLeft}s
                </div>
              </div>
            </div>

            <div className="bg-amber-900/40 backdrop-blur-sm rounded-xl px-4 py-2 border border-yellow-400/30">
              <div className="text-white text-center">
                <div className="text-xs opacity-80">SISA</div>
                <div className="text-lg font-bold">{gameState.boneyard.length}</div>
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
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors border border-white/30"
            >
              <Settings className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Game Table */}
      <div className="absolute inset-0 pt-20 pb-4">
        <div className="w-full h-full max-w-6xl mx-auto relative">
          
          {/* Top Player */}
          <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-20">
            {gameState.players.find(p => p.position === 'top') && (
              <div className="flex flex-col items-center">
                {/* Profile sesuai referensi - Format baru TOP */}
                <div className="flex flex-col items-center gap-2">
                  <div className="flex items-start gap-2">
                    {/* Profile bulat */}
                    <div className="relative">
                      {/* Timer berputar ketika giliran pemain */}
                      {gameState.players.find(p => p.position === 'top')?.isCurrentTurn && (
                        <div className="absolute inset-0 w-16 h-16 rounded-full">
                          <svg className="w-full h-full transform -rotate-90 animate-spin" viewBox="0 0 64 64">
                            <circle
                              cx="32"
                              cy="32"
                              r="30"
                              fill="none"
                              stroke="url(#timerGradientTop)"
                              strokeWidth="4"
                              strokeLinecap="round"
                              strokeDasharray="188"
                              strokeDashoffset="47"
                              className="opacity-90"
                            />
                            <defs>
                              <linearGradient id="timerGradientTop" x1="0%" y1="0%" x2="100%" y2="100%">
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
                          src={gameState.players.find(p => p.position === 'top')?.avatar}
                          alt="Top Player"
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
                      {gameState.players.find(p => p.position === 'top')?.cardCount}
                    </div>
                  </div>
                  
                  {/* Nama dan koin di bawah */}
                  <div className="text-center">
                    <div className="text-white font-bold text-sm drop-shadow-lg">{gameState.players.find(p => p.position === 'top')?.name}</div>
                    <div className="flex items-center justify-center gap-1 mt-1">
                      <span className="text-yellow-400 text-xs">🪙</span>
                      <span className="text-yellow-300 text-xs font-semibold">8.9M</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Left Player */}
          <div className="absolute left-6 top-1/2 transform -translate-y-1/2 z-20">
            {gameState.players.find(p => p.position === 'left') && (
              {/* Profile sesuai referensi - Format baru LEFT */}
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-start gap-2">
                  {/* Profile bulat */}
                  <div className="relative">
                    {/* Timer berputar ketika giliran pemain */}
                    {gameState.players.find(p => p.position === 'left')?.isCurrentTurn && (
                      <div className="absolute inset-0 w-14 h-14 rounded-full">
                        <svg className="w-full h-full transform -rotate-90 animate-spin" viewBox="0 0 56 56">
                          <circle
                            cx="28"
                            cy="28"
                            r="26"
                            fill="none"
                            stroke="url(#timerGradientLeftNew)"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeDasharray="163"
                            strokeDashoffset="41"
                            className="opacity-90"
                          />
                          <defs>
                            <linearGradient id="timerGradientLeftNew" x1="0%" y1="0%" x2="100%" y2="100%">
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
                        src={gameState.players.find(p => p.position === 'left')?.avatar}
                        alt="Left Player"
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
                    {gameState.players.find(p => p.position === 'left')?.cardCount}
                  </div>
                </div>
                
                {/* Nama dan koin di bawah */}
                <div className="text-center">
                  <div className="text-white font-bold text-sm drop-shadow-lg">{gameState.players.find(p => p.position === 'left')?.name}</div>
                  <div className="flex items-center justify-center gap-1 mt-1">
                    <span className="text-yellow-400 text-xs">🪙</span>
                    <span className="text-yellow-300 text-xs font-semibold">6.3M</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Player */}
          <div className="absolute right-6 top-1/2 transform -translate-y-1/2 z-20">
            {gameState.players.find(p => p.position === 'right') && (
              {/* Profile sesuai referensi - Format baru RIGHT */}
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-start gap-2">
                  {/* Profile bulat */}
                  <div className="relative">
                    {/* Timer berputar ketika giliran pemain */}
                    {gameState.players.find(p => p.position === 'right')?.isCurrentTurn && (
                      <div className="absolute inset-0 w-14 h-14 rounded-full">
                        <svg className="w-full h-full transform -rotate-90 animate-spin" viewBox="0 0 56 56">
                          <circle
                            cx="28"
                            cy="28"
                            r="26"
                            fill="none"
                            stroke="url(#timerGradientRightNew)"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeDasharray="163"
                            strokeDashoffset="41"
                            className="opacity-90"
                          />
                          <defs>
                            <linearGradient id="timerGradientRightNew" x1="0%" y1="0%" x2="100%" y2="100%">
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
                        src={gameState.players.find(p => p.position === 'right')?.avatar}
                        alt="Right Player"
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
                    {gameState.players.find(p => p.position === 'right')?.cardCount}
                  </div>
                </div>
                
                {/* Nama dan koin di bawah */}
                <div className="text-center">
                  <div className="text-white font-bold text-sm drop-shadow-lg">{gameState.players.find(p => p.position === 'right')?.name}</div>
                  <div className="flex items-center justify-center gap-1 mt-1">
                    <span className="text-yellow-400 text-xs">🪙</span>
                    <span className="text-yellow-300 text-xs font-semibold">4.1M</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Center - Board */}
          <div className="absolute inset-0 flex items-center justify-center z-10 px-20 py-20">
            <div className="max-w-4xl max-h-96 overflow-auto">
              {gameState.board.length > 0 ? (
                <div className="flex gap-1 p-6 bg-gradient-to-br from-black/20 via-emerald-800/20 to-black/20 rounded-3xl backdrop-blur-md border-2 border-yellow-400/30 shadow-2xl">
                  {gameState.board.map((tile, index) => (
                    <div 
                      key={tile.id} 
                      className="relative w-16 h-32 flex-shrink-0 transition-all duration-300"
                    >
                      <div className="w-full h-full bg-gradient-to-br from-amber-50 via-white to-amber-100 rounded-xl border-2 border-amber-600 shadow-xl flex flex-col items-center justify-center relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-transparent"></div>
                        
                        {/* Top half */}
                        <div className="flex-1 flex items-center justify-center z-10">
                          <div className="grid grid-cols-3 gap-1">
                            {Array.from({ length: tile.top }, (_, i) => (
                              <div key={i} className="w-2 h-2 bg-gradient-to-br from-amber-600 to-amber-800 rounded-full shadow-sm border border-amber-700"></div>
                            ))}
                          </div>
                        </div>
                        
                        {/* Center divider */}
                        <div className="w-full h-0.5 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 z-10"></div>
                        
                        {/* Bottom half */}
                        <div className="flex-1 flex items-center justify-center z-10">
                          <div className="grid grid-cols-3 gap-1">
                            {Array.from({ length: tile.bottom }, (_, i) => (
                              <div key={i} className="w-2 h-2 bg-gradient-to-br from-amber-600 to-amber-800 rounded-full shadow-md border border-amber-700"></div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-white/90 bg-gradient-to-br from-green-800/30 via-emerald-700/30 to-green-800/30 p-8 rounded-3xl backdrop-blur-sm border border-yellow-400/20 shadow-xl">
                  <div className="text-3xl font-bold mb-2 text-yellow-300">{modeStyles.icon} Area Bermain</div>
                  <div className="text-lg text-green-100">Menunggu kartu pertama...</div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Player (Human) */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-30 w-full max-w-4xl">
            <div className="flex flex-col items-center">
              {/* Turn indicator for human */}
              {isMyTurn && (
                <div className="mb-4">
                  <div className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-300 text-black font-bold px-8 py-3 rounded-2xl shadow-2xl animate-pulse ring-4 ring-yellow-200/50 border-2 border-yellow-500">
                    ✨ GILIRAN ANDA! ✨
                  </div>
                </div>
              )}

              {/* Human player cards */}
              <div className="flex gap-1 mb-4 max-w-full overflow-x-auto p-2 justify-center">
                {humanPlayer?.cards.map((tile, index) => (
                  <div
                    key={tile.id}
                    className={`
                      relative transition-all duration-300 w-12 h-24 cursor-pointer flex-shrink-0
                      ${selectedTile === tile.id ? 'scale-110 -translate-y-4 z-20 ring-2 ring-yellow-400' : 'hover:scale-105 hover:-translate-y-2'}
                      ${!isMyTurn ? 'cursor-not-allowed opacity-60' : ''}
                    `}
                    onClick={() => isMyTurn && setSelectedTile(selectedTile === tile.id ? null : tile.id)}
                  >
                    <div className="w-full h-full bg-gradient-to-br from-amber-50 via-white to-amber-100 rounded-lg border-2 border-amber-600 shadow-xl flex flex-col items-center justify-center relative overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-br from-white/50 via-transparent to-transparent"></div>
                      {selectedTile === tile.id && (
                        <div className="absolute inset-0 bg-gradient-to-br from-yellow-300/40 via-yellow-200/30 to-transparent animate-pulse border-2 border-yellow-400 rounded-lg"></div>
                      )}
                      
                      {/* Top half */}
                      <div className="flex-1 flex items-center justify-center z-10">
                        <div className="grid grid-cols-3 gap-0.5">
                          {Array.from({ length: tile.top }, (_, i) => (
                            <div key={i} className="w-1.5 h-1.5 bg-gradient-to-br from-amber-600 to-amber-800 rounded-full shadow-md border border-amber-700"></div>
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
                          {Array.from({ length: tile.bottom }, (_, i) => (
                            <div key={i} className="w-1.5 h-1.5 bg-gradient-to-br from-amber-600 to-amber-800 rounded-full shadow-sm border border-amber-700"></div>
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
                    {isMyTurn && (
                      <div className="absolute inset-0 w-16 h-16 rounded-full">
                        <svg className="w-full h-full transform -rotate-90 animate-spin" viewBox="0 0 64 64">
                          <circle
                            cx="32"
                            cy="32"
                            r="30"
                            fill="none"
                            stroke="url(#timerGradientYouNew)"
                            strokeWidth="4"
                            strokeLinecap="round"
                            strokeDasharray="188"
                            strokeDashoffset="47"
                            className="opacity-90"
                          />
                          <defs>
                            <linearGradient id="timerGradientYouNew" x1="0%" y1="0%" x2="100%" y2="100%">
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
                        alt="You"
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
                    {humanPlayer?.cardCount || 0}
                  </div>
                </div>
                
                {/* Nama dan koin di bawah */}
                <div className="text-center">
                  <div className="text-white font-bold text-sm drop-shadow-lg">ANDA</div>
                  <div className="flex items-center justify-center gap-1 mt-1">
                    <span className="text-yellow-400 text-xs">🪙</span>
                    <span className="text-yellow-300 text-xs font-semibold">15.2M</span>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              {isMyTurn && !gameState.gameEnded && (
                <div className="flex justify-center gap-3">
                  {selectedTile && gameState.board.length > 0 && (
                    <>
                      <button
                        onClick={() => selectedTile && playTile(selectedTile, 'left')}
                        className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-bold px-6 py-3 rounded-xl shadow-xl border-2 border-emerald-300/50 transition-all duration-300 active:scale-95 hover:scale-105"
                      >
                        <span className="flex items-center gap-2">
                          <span>⬅️</span>
                          <span>KIRI</span>
                        </span>
                      </button>
                      <button
                        onClick={() => selectedTile && playTile(selectedTile, 'right')}
                        className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white font-bold px-6 py-3 rounded-xl shadow-xl border-2 border-blue-300/50 transition-all duration-300 active:scale-95 hover:scale-105"
                      >
                        <span className="flex items-center gap-2">
                          <span>KANAN</span>
                          <span>➡️</span>
                        </span>
                      </button>
                    </>
                  )}
                  {selectedTile && gameState.board.length === 0 && (
                    <button
                      onClick={() => selectedTile && playTile(selectedTile, 'left')}
                      className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-white font-bold px-8 py-3 rounded-xl shadow-xl border-2 border-yellow-300/50 transition-all duration-300 active:scale-95 hover:scale-105"
                    >
                      <span className="flex items-center gap-2">
                        <span>🎯</span>
                        <span>MULAI</span>
                      </span>
                    </button>
                  )}
                  <button
                    onClick={drawTile}
                    disabled={gameState.boneyard.length === 0}
                    className="bg-gradient-to-r from-purple-500 to-violet-600 hover:from-purple-400 hover:to-violet-500 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white font-bold px-5 py-3 rounded-xl shadow-xl border-2 border-purple-300/50 disabled:border-gray-300/50 transition-all duration-300 active:scale-95 hover:scale-105 disabled:hover:scale-100 disabled:opacity-60"
                  >
                    <span className="flex items-center gap-2">
                      <span>🎲</span>
                      <span>AMBIL ({gameState.boneyard.length})</span>
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Game End Modal */}
      {gameState.gameEnded && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-slate-900 via-gray-900 to-slate-800 rounded-2xl p-8 border-2 border-yellow-400/50 shadow-2xl text-center max-w-md">
            <div className="text-6xl mb-4">
              {gameState.winner === playerData.id ? '🏆' : '😔'}
            </div>
            <div className="text-2xl font-bold text-white mb-2">
              {gameState.winner === playerData.id ? 'SELAMAT!' : 'KALAH'}
            </div>
            <div className="text-white/80 mb-6">
              {gameState.winner === playerData.id 
                ? `Anda menang melawan ${gameState.players.length - 1} bot!`
                : `${gameState.players.find(p => p.id === gameState.winner)?.name} menang!`
              }
            </div>
            <div className="flex gap-4 justify-center">
              <button
                onClick={onBack}
                className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-500 hover:to-gray-600 text-white font-bold px-6 py-3 rounded-xl shadow-xl transition-all duration-300"
              >
                Kembali
              </button>
              <button
                onClick={() => {
                  setGameState(prev => ({ ...prev, gameStarted: false, gameEnded: false }));
                  initializeGame();
                }}
                className="bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-500 hover:to-indigo-600 text-white font-bold px-6 py-3 rounded-xl shadow-xl transition-all duration-300"
              >
                Main Lagi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DominoGameNew;