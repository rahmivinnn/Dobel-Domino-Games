import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, Volume2, VolumeX, Settings, Gift, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';

// Types for the reference-based domino game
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
  botType?: 'master' | 'pro' | 'pintar';
  isCurrentTurn: boolean;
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
  gameMode: 'casual';
}

interface DominoGameReferenceProps {
  playerData: any;
  onGameEnd: (result: 'win' | 'lose' | 'draw', xp: number) => void;
  onBack: () => void;
}

const DominoGameReference: React.FC<DominoGameReferenceProps> = ({ playerData, onGameEnd, onBack }) => {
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
    gameMode: 'casual'
  });

  const [selectedTile, setSelectedTile] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [botHands, setBotHands] = useState<{ [botId: string]: DominoTile[] }>({});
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

  // Initialize game
  const initializeGame = useCallback(() => {
    const allTiles = generateDominoSet();
    const humanPlayer: Player = {
      id: playerData.id,
      name: 'ANDA',
      avatar: '/images/karakterr.png',
      cards: [],
      cardCount: 6, // According to reference image
      position: 'bottom',
      isBot: false,
      isCurrentTurn: true // Start with human player
    };

    // Create 3 AI bots exactly like reference image
    const botPlayers: Player[] = [
      {
        id: 'bot-pintar',
        name: 'Bot Pintar',
        avatar: '/images/karakterr1.png',
        cards: [],
        cardCount: 7,
        position: 'top',
        isBot: true,
        botType: 'pintar',
        isCurrentTurn: false
      },
      {
        id: 'master-ai',
        name: 'Master AI',
        avatar: '/images/karakterr3.png',
        cards: [],
        cardCount: 7,
        position: 'left',
        isBot: true,
        botType: 'master',
        isCurrentTurn: false
      },
      {
        id: 'pro-bot',
        name: 'Pro Bot',
        avatar: '/images/karakterr5.png',
        cards: [],
        cardCount: 7,
        position: 'right',
        isBot: true,
        botType: 'pro',
        isCurrentTurn: false
      }
    ];

    const allPlayers = [humanPlayer, ...botPlayers];
    
    // Deal cards to human player
    const humanCards = allTiles.slice(0, 6); // Human gets 6 cards like in reference
    const updatedPlayers = allPlayers.map(player => ({
      ...player,
      cards: player.id === playerData.id ? humanCards : [],
      cardCount: player.id === playerData.id ? 6 : 7
    }));

    // Initialize bot hands and remaining tiles go to boneyard
    const currentBotHands = initializeBotHands(allPlayers, allTiles);
    const boneyard = allTiles.slice(27); // 6 + 7*3 = 27 total dealt
    
    // Set up initial board like in reference (6 tiles already played)
    const initialBoard = [
      { top: 6, bottom: 6, id: 'board-0' },
      { top: 6, bottom: 5, id: 'board-1' },
      { top: 5, bottom: 4, id: 'board-2' },
      { top: 4, bottom: 3, id: 'board-3' },
      { top: 3, bottom: 1, id: 'board-4' },
      { top: 1, bottom: 0, id: 'board-5' }
    ];

    setGameState({
      players: updatedPlayers,
      board: initialBoard,
      boneyard: boneyard,
      currentTurn: humanPlayer.id,
      gameStarted: true,
      gameEnded: false,
      winner: null,
      turnTimeLeft: 30,
      lastMove: 'Game dimulai - Giliran Anda!',
      gameMode: 'casual'
    });

    toast.success('Game CASUAL dimulai! Giliran Anda!');
  }, [playerData, generateDominoSet, initializeBotHands]);

  // Bot AI Logic
  const getBotMove = useCallback((bot: Player, board: DominoTile[], boneyard: DominoTile[], currentBotHands: { [botId: string]: DominoTile[] }) => {
    const botHand = currentBotHands[bot.id] || [];
    
    // Get playable ends
    const leftEnd = board.length > 0 ? board[0].top : null;
    const rightEnd = board.length > 0 ? board[board.length - 1].bottom : null;

    // Find playable tiles
    const playableTiles = botHand.filter(tile => {
      if (board.length === 0) return true;
      return (tile.top === leftEnd || tile.bottom === leftEnd || 
              tile.top === rightEnd || tile.bottom === rightEnd);
    });

    if (playableTiles.length > 0) {
      let selectedTile;
      
      switch (bot.botType) {
        case 'master':
          // Master AI: Very strategic, prefers high-value blocking moves
          selectedTile = playableTiles.reduce((best, tile) => {
            const tileValue = tile.top + tile.bottom;
            const bestValue = best.top + best.bottom;
            
            // Strong preference for doubles and high values
            const tileScore = (tile.top === tile.bottom ? 8 : 0) + tileValue * 1.5;
            const bestScore = (best.top === best.bottom ? 8 : 0) + bestValue * 1.5;
            
            return tileScore > bestScore ? tile : best;
          });
          break;
          
        case 'pro':
          // Pro Bot: Balanced strategy, good at resource management
          selectedTile = playableTiles.reduce((best, tile) => {
            const tileValue = tile.top + tile.bottom;
            const bestValue = best.top + best.bottom;
            
            // Moderate strategy - balance between saving and playing
            const tileScore = tileValue + (tile.top === tile.bottom ? 3 : 0);
            const bestScore = bestValue + (best.top === best.bottom ? 3 : 0);
            
            // Prefer tiles with values around 6-9 (mid-range)
            const idealRange = Math.abs(tileValue - 7.5);
            const bestIdealRange = Math.abs(bestValue - 7.5);
            
            return (idealRange < bestIdealRange) ? tile : best;
          });
          break;
          
        case 'pintar':
        default:
          // Bot Pintar: Smart but not overpowered, sometimes unpredictable
          if (Math.random() > 0.25) {
            selectedTile = playableTiles.reduce((best, tile) => {
              const tileValue = tile.top + tile.bottom;
              const bestValue = best.top + best.bottom;
              
              // Smart play - prefer doubles or mid-value tiles
              const tileScore = (tile.top === tile.bottom ? 4 : 0) + 
                              (tileValue >= 4 && tileValue <= 8 ? 3 : 0) + tileValue;
              const bestScore = (best.top === best.bottom ? 4 : 0) + 
                               (bestValue >= 4 && bestValue <= 8 ? 3 : 0) + bestValue;
              
              return tileScore > bestScore ? tile : best;
            });
          } else {
            // 25% chance for "creative" moves
            selectedTile = playableTiles[Math.floor(Math.random() * playableTiles.length)];
          }
          break;
      }

      // Determine which end to play on
      let side: 'left' | 'right' = 'left';
      let tileToPlay = selectedTile;
      
      if (board.length === 0) {
        side = 'left';
      } else {
        const canPlayLeft = selectedTile.top === leftEnd || selectedTile.bottom === leftEnd;
        const canPlayRight = selectedTile.top === rightEnd || selectedTile.bottom === rightEnd;
        
        if (canPlayLeft && canPlayRight) {
          // Strategic side selection
          switch (bot.botType) {
            case 'master':
              side = (leftEnd! > rightEnd!) ? 'left' : 'right';
              break;
            case 'pro':
              side = (leftEnd! < rightEnd!) ? 'left' : 'right';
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

  // Execute bot move with thinking behavior
  const triggerBotMove = useCallback((bot: Player) => {
    // Different thinking times based on bot type
    let baseDelay = 800;
    let randomDelay = 1200;
    
    switch (bot.botType) {
      case 'master':
        baseDelay = 1000; // Master AI thinks longer
        randomDelay = 1500;
        break;
      case 'pro':
        baseDelay = 700; // Pro Bot is efficient
        randomDelay = 1000;
        break;
      case 'pintar':
        baseDelay = 600; // Bot Pintar is quick
        randomDelay = 800;
        break;
    }
    
    const delay = baseDelay + Math.random() * randomDelay;
    
    if (aiThinkingTimeoutRef.current) {
      clearTimeout(aiThinkingTimeoutRef.current);
    }

    toast.info(`${bot.name} sedang berpikir...`);

    aiThinkingTimeoutRef.current = setTimeout(() => {
      const move = getBotMove(bot, gameState.board, gameState.boneyard, botHands);
      executeBotMove(bot, move);
    }, delay);
  }, [gameState.board, gameState.boneyard, botHands, getBotMove]);

  // Execute the bot's move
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
          
          onGameEnd('lose', 15);
          toast.error(`${bot.name} menang!`);
          return newState;
        }

        newState.players = updatedPlayers;
        newState.board = newBoard;
        newState.lastMove = `${bot.name} memainkan [${move.tile.top}|${move.tile.bottom}]`;
        
        toast.success(newState.lastMove);
        
      } else if (move.type === 'draw') {
        // Bot draws from boneyard
        if (prevState.boneyard.length > 0) {
          const newBoneyard = [...prevState.boneyard];
          const drawnTile = newBoneyard.pop()!;
          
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
          newState.lastMove = `${bot.name} mengambil kartu`;
          
          toast.info(newState.lastMove);
        }
        
      } else if (move.type === 'pass') {
        // Bot passes
        const updatedPlayers = prevState.players.map(p => ({
          ...p,
          isCurrentTurn: false
        }));
        
        newState.players = updatedPlayers;
        newState.lastMove = `${bot.name} melewati giliran`;
        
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
        }, 300);
      }
      
      return newState;
    });
  }, [onGameEnd, triggerBotMove]);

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
        onGameEnd('win', 60);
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
        }, 500);
      }
      
      return newState;
    });

    setSelectedTile(null);
  }, [gameState, playerData.id, onGameEnd, triggerBotMove]);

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
        }, 500);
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

  return (
    <div className="w-full h-screen bg-gradient-to-br from-orange-500 via-red-500 to-pink-600 relative overflow-hidden">
      {/* Header matching reference */}
      <div className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-r from-orange-500 to-red-600 px-4 py-3 shadow-2xl">
        <div className="flex justify-between items-center">
          {/* Left - Back button and CASUAL title */}
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors border border-white/30"
            >
              <ArrowLeft className="w-6 h-6 text-white" />
            </button>
            <div className="text-white text-2xl font-black">CASUAL</div>
          </div>

          {/* Right - Gift and Shop buttons like in reference */}
          <div className="flex items-center gap-2">
            <button className="bg-purple-500 hover:bg-purple-600 p-3 rounded-xl transition-colors border-2 border-white/20">
              <Gift className="w-6 h-6 text-white" />
            </button>
            <button className="bg-green-500 hover:bg-green-600 p-3 rounded-xl transition-colors border-2 border-white/20">
              <ShoppingCart className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Game Table - Green felt like reference */}
      <div className="absolute inset-0 pt-16">
        <div className="w-full h-full bg-gradient-to-br from-green-600 via-green-500 to-emerald-600 relative rounded-t-3xl border-4 border-black shadow-2xl">
          
          {/* Top Player - Bot Pintar */}
          <div className="absolute top-8 left-1/2 transform -translate-x-1/2 z-20">
            {gameState.players.find(p => p.position === 'top') && (
              <div className="flex flex-col items-center">
                <div className={`bg-gradient-to-r ${
                  gameState.players.find(p => p.position === 'top')?.isCurrentTurn 
                    ? 'from-yellow-400 to-amber-500 ring-4 ring-yellow-300/60 scale-110' 
                    : 'from-lime-400 to-green-500'
                } px-6 py-3 rounded-full shadow-xl border-2 border-white/20 transition-all duration-300`}>
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full bg-white p-0.5">
                        <img
                          src="/images/karakterr1.png"
                          alt="Bot Pintar"
                          className="w-full h-full rounded-full object-cover"
                        />
                      </div>
                      <div className="absolute -bottom-1 -right-1 bg-red-500 text-white text-sm font-bold rounded-full w-6 h-6 flex items-center justify-center border-2 border-white">
                        {gameState.players.find(p => p.position === 'top')?.cardCount}
                      </div>
                    </div>
                    <div className="text-black font-bold text-sm">Bot Pintar</div>
                  </div>
                </div>
                
                {/* Bot's cards (face down) */}
                <div className="flex gap-1 mt-3">
                  {Array.from({ length: gameState.players.find(p => p.position === 'top')?.cardCount || 0 }, (_, i) => (
                    <div key={i} className="w-6 h-10 bg-gradient-to-br from-orange-600 to-red-700 rounded border border-black shadow-lg"></div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Left Player - Master AI */}
          <div className="absolute left-8 top-1/2 transform -translate-y-1/2 z-20 -rotate-90">
            {gameState.players.find(p => p.position === 'left') && (
              <div className="flex flex-col items-center">
                <div className={`bg-gradient-to-r ${
                  gameState.players.find(p => p.position === 'left')?.isCurrentTurn 
                    ? 'from-yellow-400 to-amber-500 ring-4 ring-yellow-300/60 scale-110' 
                    : 'from-white to-gray-100'
                } px-6 py-3 rounded-full shadow-xl border-2 border-black transition-all duration-300`}>
                  <div className="flex items-center gap-3 rotate-90">
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full bg-white p-0.5">
                        <img
                          src="/images/karakterr3.png"
                          alt="Master AI"
                          className="w-full h-full rounded-full object-cover"
                        />
                      </div>
                      <div className="absolute -bottom-1 -right-1 bg-red-500 text-white text-sm font-bold rounded-full w-6 h-6 flex items-center justify-center border-2 border-white">
                        {gameState.players.find(p => p.position === 'left')?.cardCount}
                      </div>
                    </div>
                    <div className="text-black font-bold text-sm">Master AI</div>
                  </div>
                </div>
                
                {/* Bot's cards (face down) */}
                <div className="flex gap-1 mt-3 rotate-90">
                  {Array.from({ length: gameState.players.find(p => p.position === 'left')?.cardCount || 0 }, (_, i) => (
                    <div key={i} className="w-6 h-10 bg-gradient-to-br from-orange-600 to-red-700 rounded border border-black shadow-lg"></div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Player - Pro Bot */}
          <div className="absolute right-8 top-1/2 transform -translate-y-1/2 z-20 rotate-90">
            {gameState.players.find(p => p.position === 'right') && (
              <div className="flex flex-col items-center">
                <div className={`bg-gradient-to-r ${
                  gameState.players.find(p => p.position === 'right')?.isCurrentTurn 
                    ? 'from-yellow-400 to-amber-500 ring-4 ring-yellow-300/60 scale-110' 
                    : 'from-white to-gray-100'
                } px-6 py-3 rounded-full shadow-xl border-2 border-black transition-all duration-300`}>
                  <div className="flex items-center gap-3 -rotate-90">
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full bg-white p-0.5">
                        <img
                          src="/images/karakterr5.png"
                          alt="Pro Bot"
                          className="w-full h-full rounded-full object-cover"
                        />
                      </div>
                      <div className="absolute -bottom-1 -right-1 bg-red-500 text-white text-sm font-bold rounded-full w-6 h-6 flex items-center justify-center border-2 border-white">
                        {gameState.players.find(p => p.position === 'right')?.cardCount}
                      </div>
                    </div>
                    <div className="text-black font-bold text-sm">Pro Bot</div>
                  </div>
                </div>
                
                {/* Bot's cards (face down) */}
                <div className="flex gap-1 mt-3 -rotate-90">
                  {Array.from({ length: gameState.players.find(p => p.position === 'right')?.cardCount || 0 }, (_, i) => (
                    <div key={i} className="w-6 h-10 bg-gradient-to-br from-orange-600 to-red-700 rounded border border-black shadow-lg"></div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Center - Board (horizontal layout like reference) */}
          <div className="absolute inset-0 flex items-center justify-center z-10 px-24 py-24">
            <div className="flex gap-1 max-w-full overflow-x-auto">
              {gameState.board.map((tile, index) => (
                <div 
                  key={tile.id} 
                  className="w-16 h-32 bg-gradient-to-br from-white via-gray-50 to-gray-100 rounded-lg border-2 border-black shadow-xl flex flex-col items-center justify-center relative flex-shrink-0"
                >
                  {/* Top half dots */}
                  <div className="flex-1 flex items-center justify-center">
                    <div className="grid grid-cols-3 gap-1">
                      {Array.from({ length: tile.top }, (_, i) => (
                        <div key={i} className="w-2.5 h-2.5 bg-black rounded-full"></div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Center divider */}
                  <div className="w-full h-0.5 bg-black"></div>
                  
                  {/* Bottom half dots */}
                  <div className="flex-1 flex items-center justify-center">
                    <div className="grid grid-cols-3 gap-1">
                      {Array.from({ length: tile.bottom }, (_, i) => (
                        <div key={i} className="w-2.5 h-2.5 bg-black rounded-full"></div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Player (Human) - ANDA */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-30 w-full max-w-4xl">
            <div className="flex flex-col items-center">
              {/* Turn indicator for human */}
              {isMyTurn && (
                <div className="mb-4">
                  <div className="bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-300 text-black font-bold px-8 py-3 rounded-2xl shadow-2xl animate-pulse ring-4 ring-yellow-200/60">
                    ✨ GILIRAN ANDA! ✨
                  </div>
                </div>
              )}

              {/* Human player info */}
              <div className={`bg-gradient-to-r ${
                isMyTurn 
                  ? 'from-yellow-400 to-amber-500 ring-4 ring-yellow-300/60 scale-110' 
                  : 'from-white to-gray-100'
              } px-8 py-4 rounded-full shadow-xl border-2 border-black transition-all duration-300 mb-4`}>
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full bg-white p-0.5">
                      <img
                        src="/images/karakterr.png"
                        alt="ANDA"
                        className="w-full h-full rounded-full object-cover"
                      />
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-red-500 text-white text-lg font-bold rounded-full w-8 h-8 flex items-center justify-center border-2 border-white">
                      {humanPlayer?.cardCount || 0}
                    </div>
                  </div>
                  <div className="text-black font-black text-xl">ANDA</div>
                </div>
              </div>

              {/* Human player cards */}
              <div className="flex gap-1 mb-4 max-w-full overflow-x-auto p-2">
                {humanPlayer?.cards.map((tile, index) => (
                  <div
                    key={tile.id}
                    className={`
                      w-14 h-28 bg-gradient-to-br from-white via-gray-50 to-gray-100 rounded-lg border-2 border-black shadow-xl cursor-pointer transition-all duration-300 flex-shrink-0 flex flex-col items-center justify-center relative
                      ${selectedTile === tile.id ? 'scale-110 -translate-y-4 ring-4 ring-blue-400' : 'hover:scale-105 hover:-translate-y-2'}
                      ${!isMyTurn ? 'cursor-not-allowed opacity-60' : ''}
                    `}
                    onClick={() => isMyTurn && setSelectedTile(selectedTile === tile.id ? null : tile.id)}
                  >
                    {selectedTile === tile.id && (
                      <div className="absolute inset-0 bg-blue-400/30 rounded-lg animate-pulse"></div>
                    )}
                    
                    {/* Top half dots */}
                    <div className="flex-1 flex items-center justify-center z-10">
                      <div className="grid grid-cols-3 gap-0.5">
                        {Array.from({ length: tile.top }, (_, i) => (
                          <div key={i} className="w-2 h-2 bg-black rounded-full"></div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Center divider */}
                    <div className="w-full h-0.5 bg-black z-10"></div>
                    
                    {/* Bottom half dots */}
                    <div className="flex-1 flex items-center justify-center z-10">
                      <div className="grid grid-cols-3 gap-0.5">
                        {Array.from({ length: tile.bottom }, (_, i) => (
                          <div key={i} className="w-2 h-2 bg-black rounded-full"></div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Action buttons */}
              {isMyTurn && !gameState.gameEnded && (
                <div className="flex justify-center gap-4">
                  {selectedTile && gameState.board.length > 0 && (
                    <>
                      <button
                        onClick={() => selectedTile && playTile(selectedTile, 'left')}
                        className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white font-bold px-6 py-3 rounded-xl shadow-xl transition-all duration-300 active:scale-95"
                      >
                        KIRI ⬅️
                      </button>
                      <button
                        onClick={() => selectedTile && playTile(selectedTile, 'right')}
                        className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 text-white font-bold px-6 py-3 rounded-xl shadow-xl transition-all duration-300 active:scale-95"
                      >
                        ➡️ KANAN
                      </button>
                    </>
                  )}
                  {selectedTile && gameState.board.length === 0 && (
                    <button
                      onClick={() => selectedTile && playTile(selectedTile, 'left')}
                      className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-400 hover:to-purple-500 text-white font-bold px-8 py-3 rounded-xl shadow-xl transition-all duration-300 active:scale-95"
                    >
                      🎯 MULAI
                    </button>
                  )}
                  <button
                    onClick={drawTile}
                    disabled={gameState.boneyard.length === 0}
                    className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white font-bold px-5 py-3 rounded-xl shadow-xl transition-all duration-300 active:scale-95 disabled:opacity-60"
                  >
                    🎲 AMBIL ({gameState.boneyard.length})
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
          <div className="bg-gradient-to-br from-white via-gray-50 to-gray-100 rounded-2xl p-8 border-4 border-black shadow-2xl text-center max-w-md">
            <div className="text-6xl mb-4">
              {gameState.winner === playerData.id ? '🏆' : '😔'}
            </div>
            <div className="text-2xl font-bold text-black mb-2">
              {gameState.winner === playerData.id ? 'SELAMAT!' : 'GAME OVER'}
            </div>
            <div className="text-gray-700 mb-6">
              {gameState.winner === playerData.id 
                ? 'Anda mengalahkan semua bot!'
                : `${gameState.players.find(p => p.id === gameState.winner)?.name} menang!`
              }
            </div>
            <div className="flex gap-4 justify-center">
              <button
                onClick={onBack}
                className="bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-400 hover:to-gray-500 text-white font-bold px-6 py-3 rounded-xl shadow-xl transition-all duration-300"
              >
                Kembali
              </button>
              <button
                onClick={() => {
                  setGameState(prev => ({ ...prev, gameStarted: false, gameEnded: false }));
                  initializeGame();
                }}
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 text-white font-bold px-6 py-3 rounded-xl shadow-xl transition-all duration-300"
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

export default DominoGameReference;