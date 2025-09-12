import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, Volume2, VolumeX, Settings, Gift, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  SimpleFloatingParticles, 
  SimpleCoinAnimation, 
  SimpleVictoryAnimation, 
  SimpleCardBounce,
  SimpleScreenShake,
  SimpleComboAnimation
} from '../animations/SimpleHiggsAnimations';
import AvatarReaction from '../animations/AvatarReactions';

// Types for the reference-based domino game
interface DominoTile {
  top: number;
  bottom: number;
  id: string;
  isRotated?: boolean;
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
  gameMode: string;
}

interface DominoGameReferenceProps {
  playerData: any;
  onGameEnd: (result: 'win' | 'lose' | 'draw', xp: number) => void;
  onBack: () => void;
  mode?: 'casual' | 'ranked' | 'tournament' | 'training';
}

const DominoGameReference: React.FC<DominoGameReferenceProps> = ({ playerData, onGameEnd, onBack, mode = 'casual' }) => {
  // Prevent body scrolling when component mounts
  useEffect(() => {
    document.body.classList.add('domino-game');
    document.documentElement.classList.add('domino-game');
    
    return () => {
      document.body.classList.remove('domino-game');
      document.documentElement.classList.remove('domino-game');
    };
  }, []);
  const [gameState, setGameState] = useState<GameState>({
    players: [],
    board: [],
    boneyard: [],
    currentTurn: '',
    gameStarted: false,
    gameEnded: false,
    winner: null,
    turnTimeLeft: 90, // Longer turn time for strategic play
    lastMove: null,
    gameMode: mode
  });

  const [selectedTile, setSelectedTile] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showSpinPopup, setShowSpinPopup] = useState(false);
  const [showMenuPopup, setShowMenuPopup] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState<{type: 'coins' | 'xp' | 'gems', amount: number} | null>(null);
  const [botHands, setBotHands] = useState<{ [botId: string]: DominoTile[] }>({});
  const [draggedTile, setDraggedTile] = useState<string | null>(null);
  
  // Animation states for Higgs Domino effects
  const [showVictory, setShowVictory] = useState(false);
  const [showCoinRain, setShowCoinRain] = useState(false);
  const [showGemScatter, setShowGemScatter] = useState(false);
  const [showCombo, setShowCombo] = useState(false);
  const [comboMultiplier, setComboMultiplier] = useState(1);
  const [screenShake, setScreenShake] = useState(false);
  const [coinRainAmount, setCoinRainAmount] = useState(0);
  const [gemScatterCount, setGemScatterCount] = useState(0);
  const [consecutiveWins, setConsecutiveWins] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);
  const aiThinkingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Extended gameplay features for more engaging experience
  const [gameStats, setGameStats] = useState({
    roundsPlayed: 0,
    consecutiveBlocks: 0,
    specialMoves: 0,
    doubleChain: 0,
    longestChain: 0
  });

  const [bonusFeatures, setBonusFeatures] = useState({
    doubleBonus: false,
    chainCombo: 0,
    blockingStreak: 0,
    strategicPlay: false
  });

  // Animation states for special effects
  const [showDoublePopup, setShowDoublePopup] = useState(false);
  const [dealingCards, setDealingCards] = useState(false);
  const [doubleReward, setDoubleReward] = useState(0);

  // Generate extended domino set (0-9 double nine dominoes for longer gameplay)
  const generateDominoSet = useCallback((): DominoTile[] => {
    const tiles: DominoTile[] = [];
    let id = 0;
    
    // Extended set 0-9 for much longer games (55 tiles total)
    for (let i = 0; i <= 9; i++) {
      for (let j = i; j <= 9; j++) {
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

  // Initialize bot hands with more tiles for longer games
  const initializeBotHands = useCallback((players: Player[], tiles: DominoTile[]) => {
    const hands: { [botId: string]: DominoTile[] } = {};
    let tileIndex = 10; // Human gets first 10 cards for extended gameplay
    
    players.filter(p => p.isBot).forEach(bot => {
      hands[bot.id] = tiles.slice(tileIndex, tileIndex + 10); // Bots also get 10 cards
      tileIndex += 10;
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
      avatar: '/images/w2_new.png',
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
        avatar: '/images/w6_new.png',
        cards: [],
        cardCount: 10, // Extended for longer gameplay
        position: 'top',
        isBot: true,
        botType: 'pintar',
        isCurrentTurn: false
      },
      {
        id: 'master-ai',
        name: 'Master AI',
        avatar: '/images/w2_new.png',
        cards: [],
        cardCount: 10, // Extended for longer gameplay
        position: 'left',
        isBot: true,
        botType: 'master',
        isCurrentTurn: false
      },
      {
        id: 'pro-bot',
        name: 'Pro Bot',
        avatar: '/images/w6_new.png',
        cards: [],
        cardCount: 10, // Extended for longer gameplay
        position: 'right',
        isBot: true,
        botType: 'pro',
        isCurrentTurn: false
      }
    ];

    const allPlayers = [humanPlayer, ...botPlayers];
    
    // Deal more cards to human player for extended gameplay
    const humanCards = allTiles.slice(0, 10); // Human gets 10 cards for longer games
    const updatedPlayers = allPlayers.map(player => ({
      ...player,
      cards: player.id === playerData.id ? humanCards : [],
      cardCount: player.id === playerData.id ? 10 : 10 // Everyone gets 10 cards
    }));

    // Initialize bot hands and remaining tiles go to boneyard
    const currentBotHands = initializeBotHands(allPlayers, allTiles);
    const boneyard = allTiles.slice(40); // 10*4 = 40 total dealt, 15 tiles left in boneyard
    
    // Start with empty board - let player drag first card
    const initialBoard: DominoTile[] = [];

    setGameState({
      players: updatedPlayers,
      board: initialBoard,
      boneyard: boneyard,
      currentTurn: humanPlayer.id,
      gameStarted: true,
      gameEnded: false,
      winner: null,
      turnTimeLeft: 30,
      lastMove: '',
      gameMode: 'casual'
    });

    // Game started silently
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
        baseDelay = 4000; // Master AI deep strategic analysis with 10 cards
        randomDelay = 3000;
        break;
      case 'pro':
        baseDelay = 3000; // Pro Bot thorough planning
        randomDelay = 2500;
        break;
      case 'pintar':
        baseDelay = 2500; // Bot Pintar careful consideration
        randomDelay = 2000;
        break;
    }
    
    const delay = baseDelay + Math.random() * randomDelay;
    
    if (aiThinkingTimeoutRef.current) {
      clearTimeout(aiThinkingTimeoutRef.current);
    }

    // Bot analyzing silently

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
          // Bot victory processed silently
          return newState;
        }

        newState.players = updatedPlayers;
        newState.board = newBoard;
        // Enhanced move descriptions with strategy detection
        const isDouble = move.tile.top === move.tile.bottom;
        const tileValue = move.tile.top + move.tile.bottom;
        
        let moveDescription = `${bot.name} memainkan [${move.tile.top}|${move.tile.bottom}]`;
        
        // Add strategic annotations
        if (isDouble) {
          moveDescription += " (DOUBLE!)";
        }
        if (tileValue >= 12) {
          moveDescription += " (HIGH VALUE!)";
        }
        if (newBoard.length > 5 && Math.random() > 0.7) {
          moveDescription += " (STRATEGIC!)";
        }
        
        newState.lastMove = null;
        
        // Move executed silently
        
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
          // Enhanced draw descriptions with strategic context
          const remainingTiles = newBoneyard.length;
          let drawDescription = `${bot.name} mengambil kartu`;
          
          if (remainingTiles < 5) {
            drawDescription += " (BONEYARD HAMPIR HABIS!)";
          } else if (remainingTiles < 10) {
            drawDescription += " (STRATEGIC DRAW)";
          }
          
          newState.lastMove = null;
          
          // Draw executed silently
        }
        
      } else if (move.type === 'pass') {
        // Bot passes
        const updatedPlayers = prevState.players.map(p => ({
          ...p,
          isCurrentTurn: false
        }));
        
        newState.players = updatedPlayers;
        newState.lastMove = null;
        
        // Pass executed silently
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
  // Enhanced reward system based on comprehensive economy
  const calculateGameRewards = useCallback((result: 'win' | 'lose' | 'draw') => {
    let coinReward = 0;
    let xpReward = 0;
    let gemReward = 0;

    switch (result) {
      case 'win':
        coinReward = Math.floor(Math.random() * 100) + 50; // 50-150 coins
        xpReward = 100;
        gemReward = Math.random() > 0.8 ? Math.floor(Math.random() * 5) + 1 : 0; // 20% chance for gems
        break;
      case 'lose':
        coinReward = Math.floor(Math.random() * 30) + 10; // 10-40 coins (participation)
        xpReward = 30;
        gemReward = 0;
        break;
      case 'draw':
        coinReward = Math.floor(Math.random() * 50) + 25; // 25-75 coins
        xpReward = 60;
        gemReward = Math.random() > 0.9 ? 1 : 0; // 10% chance for 1 gem
        break;
    }

    return { coinReward, xpReward, gemReward };
  }, []);

  const playTile = useCallback((tileId: string, side: 'left' | 'right') => {
    const humanPlayer = gameState.players.find(p => p.id === playerData.id);
    if (!humanPlayer || !humanPlayer.isCurrentTurn || gameState.gameEnded) return;

    const tile = humanPlayer.cards.find(t => t.id === tileId);
    if (!tile) return;

    // Check if tile is already on board to prevent duplicates
    const tileAlreadyOnBoard = gameState.board.some(boardTile => boardTile.id === tileId);
    if (tileAlreadyOnBoard) {
      console.log('Tile already on board, preventing duplicate');
      return;
    }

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
      
      // Realistic domino rotation like Higgs Domino Island
      if (newBoard.length > 0) {
        if (side === 'left') {
          const leftEnd = newBoard[0].top;
          if (tileToPlay.bottom !== leftEnd && tileToPlay.top === leftEnd) {
            tileToPlay = { ...tileToPlay, top: tile.bottom, bottom: tile.top };
          }
          
          // Realistic rotation pattern like Higgs Domino Island
          // Based on position in chain - creates natural look  
          const shouldRotate = (newBoard.length % 3 === 1); // Every 2nd and 5th card rotates
          tileToPlay = { ...tileToPlay, isRotated: shouldRotate };
          
          newBoard.unshift(tileToPlay);
        } else {
          const rightEnd = newBoard[newBoard.length - 1].bottom;
          if (tileToPlay.top !== rightEnd && tileToPlay.bottom === rightEnd) {
            tileToPlay = { ...tileToPlay, top: tile.bottom, bottom: tile.top };
          }
          
          // Realistic rotation pattern like Higgs Domino Island
          // Based on position in chain - creates natural look
          const shouldRotate = (newBoard.length % 3 === 1); // Every 2nd and 5th card rotates
          tileToPlay = { ...tileToPlay, isRotated: shouldRotate };
          
          newBoard.push(tileToPlay);
        }
      } else {
        // First tile is always landscape (horizontal) like in reference
        const shouldRotate = false; // First tile stays horizontal
        tileToPlay = { ...tileToPlay, isRotated: shouldRotate };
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
        const rewards = calculateGameRewards('win');
        onGameEnd('win', rewards.xpReward);
        
        toast.success(`🎉 Selamat! Anda menang! +${rewards.coinReward} Koin, +${rewards.xpReward} XP${rewards.gemReward > 0 ? `, +${rewards.gemReward} Permata` : ''}!`);
        
        return {
          ...prevState,
          players: updatedPlayers,
          board: newBoard,
          gameEnded: true,
          winner: playerData.id,
          lastMove: `Anda menang! Reward: ${rewards.coinReward} Koin, ${rewards.xpReward} XP${rewards.gemReward > 0 ? `, ${rewards.gemReward} Permata` : ''}`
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
        turnTimeLeft: 90, // Extended time for strategic gameplay
        lastMove: null
      };

      // Human move executed silently
      
      // If next player is bot, trigger their move with strategic delay
      if (nextPlayer.isBot) {
        const strategicDelay = nextPlayer.botType === 'master' ? 6000 : 
                             nextPlayer.botType === 'pro' ? 5000 : 4500;
        setTimeout(() => {
          triggerBotMove(nextPlayer);
        }, strategicDelay); // Extended thinking for 10-card strategic gameplay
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
        turnTimeLeft: 90, // Extended time for strategic gameplay
        lastMove: null
      };

      // Human draw executed silently
      
      // If next player is bot, trigger their move with strategic delay
      if (nextPlayer.isBot) {
        const strategicDelay = nextPlayer.botType === 'master' ? 6000 : 
                             nextPlayer.botType === 'pro' ? 5000 : 4500;
        setTimeout(() => {
          triggerBotMove(nextPlayer);
        }, strategicDelay); // Extended thinking for complex 10-card decisions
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

  // Auto-draw logic for player when they can't make a move
  useEffect(() => {
    if (!isMyTurn || gameState.gameEnded || gameState.board.length === 0) return;
    
    const humanCards = humanPlayer?.cards || [];
    if (humanCards.length === 0) return;
    
    const leftEnd = gameState.board[0].top;
    const rightEnd = gameState.board[gameState.board.length - 1].bottom;
    
    const canPlay = humanCards.some(card => 
      card.top === leftEnd || card.bottom === leftEnd ||
      card.top === rightEnd || card.bottom === rightEnd
    );
    
    // Auto-draw if player can't play and boneyard has cards
    if (!canPlay && gameState.boneyard.length > 0) {
      const autoDrawTimer = setTimeout(() => {
        drawTile();
        // Auto draw executed silently
      }, 2000); // Give 2 seconds for player to see they can't play
      
      return () => clearTimeout(autoDrawTimer);
    }
  }, [isMyTurn, gameState.board, gameState.boneyard.length, humanPlayer?.cards, gameState.gameEnded, drawTile]);

  // Drag & Drop handlers (defined after isMyTurn)
  const handleDragStart = useCallback((e: React.DragEvent, tileId: string) => {
    if (!isMyTurn) {
      e.preventDefault();
      return;
    }
    setDraggedTile(tileId);
    setIsDragging(true);
    e.dataTransfer.setData('text/plain', tileId);
    e.dataTransfer.effectAllowed = 'move';
  }, [isMyTurn]);

  const handleDragEnd = useCallback(() => {
    setDraggedTile(null);
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent, dropZone: 'left' | 'right' | 'center') => {
    e.preventDefault();
    if (!draggedTile || !isMyTurn) return;
    
    const tile = humanPlayer?.cards.find(t => t.id === draggedTile);
    if (!tile) return;

    let canDrop = false;
    if (gameState.board.length === 0) {
      canDrop = dropZone === 'center';
    } else {
      const leftEnd = gameState.board[0];
      const rightEnd = gameState.board[gameState.board.length - 1];
      
      if (dropZone === 'left') {
        canDrop = tile.bottom === leftEnd.top || tile.top === leftEnd.top;
      } else if (dropZone === 'right') {
        canDrop = tile.top === rightEnd.bottom || tile.bottom === rightEnd.bottom;
      }
    }
    
    e.dataTransfer.dropEffect = canDrop ? 'move' : 'none';
  }, [draggedTile, isMyTurn, gameState, humanPlayer]);

  const handleDrop = useCallback((e: React.DragEvent, dropZone: 'left' | 'right' | 'center') => {
    e.preventDefault();
    const tileId = e.dataTransfer.getData('text/plain');
    if (!tileId || !isMyTurn || !draggedTile) return;

    const tile = humanPlayer?.cards.find(t => t.id === tileId);
    if (!tile || tileId !== draggedTile) return;

    // Validate drop is allowed
    let canDrop = false;
    if (gameState.board.length === 0) {
      canDrop = dropZone === 'center';
    } else {
      const leftEnd = gameState.board[0];
      const rightEnd = gameState.board[gameState.board.length - 1];
      
      if (dropZone === 'left') {
        canDrop = tile.bottom === leftEnd.top || tile.top === leftEnd.top;
      } else if (dropZone === 'right') {
        canDrop = tile.top === rightEnd.bottom || tile.bottom === rightEnd.bottom;
      }
    }

    if (!canDrop) return;

    // Clear drag state immediately to prevent double execution
    setDraggedTile(null);
    setIsDragging(false);

    // Play the tile
    if (gameState.board.length === 0) {
      playTile(tileId, 'left'); // Side doesn't matter for first tile
    } else {
      if (dropZone === 'left') {
        playTile(tileId, 'left');
      } else if (dropZone === 'right') {
        playTile(tileId, 'right');
      }
    }
  }, [isMyTurn, gameState, humanPlayer, playTile, draggedTile]);

  return (
    <SimpleScreenShake trigger={screenShake}>
      <div className="w-full h-screen bg-gradient-to-br from-orange-400 via-red-500 to-pink-600 relative overflow-hidden fixed inset-0">
        {/* Floating Particles Background */}
        <SimpleFloatingParticles />
        
        {/* Victory Animation */}
        <SimpleVictoryAnimation 
          show={showVictory} 
          onComplete={() => setShowVictory(false)}
        />
        
        {/* Coin Rain */}
        <SimpleCoinAnimation show={showCoinRain} amount={coinRainAmount} />
        
        {/* Combo Animation */}
        <SimpleComboAnimation 
          show={showCombo} 
          multiplier={comboMultiplier}
        />
      {/* Floating Control Buttons - Top Right - Higgs Style */}
      <div className="absolute top-4 right-4 z-50 flex flex-col gap-3">
        {/* Hamburger Menu Button - Elegant Gold */}
        <button 
          onClick={() => setShowMenuPopup(!showMenuPopup)}
          className="bg-gradient-to-br from-yellow-400 to-yellow-600 hover:scale-105 p-3 rounded-2xl transition-all duration-300 border border-yellow-500/40 shadow-lg shadow-yellow-800/30 group relative"
          style={{
            fontFamily: 'Poppins, sans-serif',
            filter: 'drop-shadow(0 0 8px rgba(255, 215, 0, 0.3))'
          }}
        >
          <div className="w-5 h-5 text-white group-hover:scale-110 transition-transform flex flex-col justify-center items-center gap-1" style={{ filter: 'drop-shadow(0 0 4px rgba(255, 255, 255, 0.5))' }}>
            <div className="w-4 h-0.5 bg-white rounded-full shadow-sm"></div>
            <div className="w-4 h-0.5 bg-white rounded-full shadow-sm"></div>
            <div className="w-4 h-0.5 bg-white rounded-full shadow-sm"></div>
          </div>
        </button>
        
        {/* 2x Double Bonus Button with Card Vector - Elegant Gold */}
        <button 
          onClick={() => {
            setShowSpinPopup(true);
            console.log('Double bonus clicked');
          }}
          className="bg-gradient-to-br from-yellow-400 to-yellow-600 hover:scale-105 p-3 rounded-2xl transition-all duration-300 border border-yellow-500/40 shadow-lg shadow-yellow-800/30 group relative"
          style={{
            fontFamily: 'Poppins, sans-serif',
            filter: 'drop-shadow(0 0 8px rgba(255, 215, 0, 0.3))'
          }}
        >
          <div className="w-5 h-5 text-white group-hover:scale-110 transition-transform flex items-center justify-center" style={{ filter: 'drop-shadow(0 0 4px rgba(255, 255, 255, 0.5))' }}>
            <div className="relative">
              {/* Card vector icon */}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="opacity-60">
                <path d="M19 3H5C3.9 3 3 3.9 3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10h-4v4h-2v-4H7v-2h4V7h2v4h4v2z"/>
              </svg>
              {/* 2x text overlay */}
              <div className="absolute inset-0 flex items-center justify-center font-bold text-xs" style={{ fontFamily: 'Playfair Display, serif' }}>
                2x
              </div>
            </div>
          </div>
          {/* Sparkle effect */}
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full flex items-center justify-center text-xs animate-pulse">
            ✨
          </div>
        </button>
      </div>

      {/* Back Button - Top Left */}
      <div className="absolute top-4 left-4 z-50">
        <button
          onClick={onBack}
          className="bg-black/40 hover:bg-black/60 p-3 rounded-full transition-all duration-200 border border-white/20 shadow-lg"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* Game Mode Notification Bar - Brown Lobby Style - Top Left */}
      <div className="absolute top-20 left-4 z-50">
        <div 
          className="px-4 py-2 rounded-xl shadow-lg border border-amber-600 max-w-[250px]"
          style={{
            background: `
              linear-gradient(135deg, #92400e, #78350f),
              radial-gradient(circle at 30% 30%, rgba(252, 211, 77, 0.2) 0%, transparent 50%)
            `
          }}
        >
          <div className="flex flex-col gap-1">
            <div className="text-white text-xs font-medium">Ronde game ini selesai</div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <span className="text-white text-xs">Hadiah:</span>
                <span className="text-yellow-300 font-bold text-xs">200</span>
                <div className="w-3 h-3 bg-yellow-400 rounded-sm flex items-center justify-center text-xs">💎</div>
              </div>
              <div className="text-white text-xs opacity-80">07:00-08:00</div>
            </div>
            <div className="bg-amber-700 text-white text-center py-1 px-2 rounded text-xs font-bold">
              Double Bonus
            </div>
          </div>
        </div>
      </div>



      {/* Futuristic Sci-Fi Game Table */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Futuristic Background with Diamond Panel Design */}
        <div 
          className="w-full h-full relative overflow-hidden"
          style={{
            background: `
              linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 50%, #1a1a1a 100%),
              radial-gradient(circle at 50% 50%, rgba(0, 150, 150, 0.1) 0%, transparent 70%)
            `
          }}
        >
          {/* Central Teal-Green Diamond Panel */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div 
              className="w-96 h-96 transform rotate-45 relative"
              style={{
                background: `
                  linear-gradient(135deg, 
                    rgba(0, 200, 200, 0.8) 0%, 
                    rgba(0, 150, 150, 0.9) 30%, 
                    rgba(0, 120, 120, 0.7) 70%, 
                    rgba(0, 100, 100, 0.6) 100%
                  )
                `,
                boxShadow: `
                  inset 0 0 50px rgba(0, 200, 200, 0.3),
                  0 0 100px rgba(0, 200, 200, 0.2),
                  0 0 200px rgba(0, 200, 200, 0.1)
                `,
                borderRadius: '20px'
              }}
            >
              {/* Inner Rectangle Outline */}
              <div 
                className="absolute inset-8 border border-cyan-300/40 rounded-lg"
                style={{
                  boxShadow: 'inset 0 0 20px rgba(0, 200, 200, 0.2)'
                }}
              ></div>
              
              {/* Subtle Horizontal Lines */}
              <div 
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage: `
                    repeating-linear-gradient(
                      0deg,
                      transparent,
                      transparent 2px,
                      rgba(255, 255, 255, 0.1) 2px,
                      rgba(255, 255, 255, 0.1) 4px
                    )
                  `
                }}
              ></div>
            </div>
          </div>
          
          {/* Reddish-Brown Outer Structure */}
          <div className="absolute inset-0">
            {/* Top Panel */}
            <div 
              className="absolute top-0 left-0 right-0 h-32"
              style={{
                background: `
                  linear-gradient(135deg, #8B4513 0%, #A0522D 50%, #8B4513 100%),
                  repeating-linear-gradient(
                    45deg,
                    rgba(139, 69, 19, 0.3) 0px,
                    rgba(139, 69, 19, 0.3) 2px,
                    transparent 2px,
                    transparent 8px
                  )
                `,
                boxShadow: 'inset 0 0 20px rgba(0, 0, 0, 0.3)'
              }}
            >
              {/* Panel Rivets */}
              <div className="absolute inset-0">
                {Array.from({ length: 8 }, (_, i) => (
                  <div
                    key={i}
                    className="absolute w-2 h-2 bg-amber-600 rounded-full"
                    style={{
                      left: `${10 + i * 12}%`,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.5)'
                    }}
                  ></div>
                ))}
              </div>
            </div>
            
            {/* Bottom Panel */}
            <div 
              className="absolute bottom-0 left-0 right-0 h-32"
              style={{
                background: `
                  linear-gradient(135deg, #8B4513 0%, #A0522D 50%, #8B4513 100%),
                  repeating-linear-gradient(
                    -45deg,
                    rgba(139, 69, 19, 0.3) 0px,
                    rgba(139, 69, 19, 0.3) 2px,
                    transparent 2px,
                    transparent 8px
                  )
                `,
                boxShadow: 'inset 0 0 20px rgba(0, 0, 0, 0.3)'
              }}
            >
              {/* Panel Rivets */}
              <div className="absolute inset-0">
                {Array.from({ length: 8 }, (_, i) => (
                  <div
                    key={i}
                    className="absolute w-2 h-2 bg-amber-600 rounded-full"
                    style={{
                      left: `${10 + i * 12}%`,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.5)'
                    }}
                  ></div>
                ))}
              </div>
            </div>
            
            {/* Left Panel */}
            <div 
              className="absolute left-0 top-0 bottom-0 w-32"
              style={{
                background: `
                  linear-gradient(45deg, #8B4513 0%, #A0522D 50%, #8B4513 100%),
                  repeating-linear-gradient(
                    0deg,
                    rgba(139, 69, 19, 0.3) 0px,
                    rgba(139, 69, 19, 0.3) 2px,
                    transparent 2px,
                    transparent 8px
                  )
                `,
                boxShadow: 'inset 0 0 20px rgba(0, 0, 0, 0.3)'
              }}
            ></div>
            
            {/* Right Panel */}
            <div 
              className="absolute right-0 top-0 bottom-0 w-32"
              style={{
                background: `
                  linear-gradient(-45deg, #8B4513 0%, #A0522D 50%, #8B4513 100%),
                  repeating-linear-gradient(
                    0deg,
                    rgba(139, 69, 19, 0.3) 0px,
                    rgba(139, 69, 19, 0.3) 2px,
                    transparent 2px,
                    transparent 8px
                  )
                `,
                boxShadow: 'inset 0 0 20px rgba(0, 0, 0, 0.3)'
              }}
            ></div>
          </div>
          
          {/* Purple/Magenta Corner Accents */}
          <div 
            className="absolute top-0 left-0 w-16 h-16"
            style={{
              background: 'linear-gradient(135deg, rgba(150, 50, 150, 0.6) 0%, rgba(200, 100, 200, 0.4) 100%)',
              borderRadius: '0 0 20px 0'
            }}
          ></div>
          <div 
            className="absolute top-0 right-0 w-16 h-16"
            style={{
              background: 'linear-gradient(225deg, rgba(150, 50, 150, 0.6) 0%, rgba(200, 100, 200, 0.4) 100%)',
              borderRadius: '0 0 0 20px'
            }}
          ></div>
          
          {/* Central Glow Effect */}
          <div 
            className="absolute inset-0 flex items-center justify-center"
            style={{
              background: `
                radial-gradient(ellipse 600px 400px at center, rgba(0, 200, 200, 0.1) 0%, transparent 70%)
              `
            }}
          ></div>
          
          {/* Top Player - Exact Higgs Domino Style - Centered */}
          <div className="absolute top-12 left-1/2 transform -translate-x-1/2 z-30">
            {gameState.players.find(p => p.position === 'top') && (
              <div className="flex items-center gap-2">
                {/* Avatar with orange-red border exactly like Higgs */}
                <div className="relative">
                  <div className="w-10 h-10 rounded-full border-2 border-red-500 overflow-hidden bg-gradient-to-br from-blue-400 to-green-500">
                    <img 
                      src="/images/w2.png" 
                      alt="Redmi Not.."
                      className="w-full h-full object-cover object-center scale-110"
                      style={{ objectPosition: 'center top' }}
                    />
                  </div>

                  {/* Turn indicator */}
                  {gameState.players.find(p => p.position === 'top')?.isCurrentTurn && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full animate-pulse border border-white"></div>
                  )}
                </div>
                
                {/* Card count in brown box with white text */}
                <div className="bg-amber-800 text-white px-2 py-1 rounded font-bold text-sm min-w-[24px] text-center border border-amber-600">
                  {gameState.players.find(p => p.position === 'top')?.cardCount}
                </div>
                
                {/* Player name and coin amount - exactly like Higgs */}
                <div className="flex flex-col">
                  <div className="text-white text-sm font-medium">Redmi Not..</div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                    <span className="text-yellow-300 text-xs font-semibold">7.7M</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Left Player - Exact Higgs Domino Style - Centered */}
          <div className="absolute left-12 top-1/2 transform -translate-y-1/2 z-30">
            {gameState.players.find(p => p.position === 'left') && (
              <div className="flex flex-col items-center gap-1">
                {/* Avatar with orange-red border exactly like Higgs */}
                <div className="relative">
                  <div className="w-10 h-10 rounded-full border-2 border-red-500 overflow-hidden bg-gradient-to-br from-blue-400 to-green-500">
                    <img 
                      src="/images/w2.png" 
                      alt="RMX1821"
                      className="w-full h-full object-cover object-center scale-110"
                      style={{ objectPosition: 'center top' }}
                    />
                  </div>

                  {/* Turn indicator */}
                  {gameState.players.find(p => p.position === 'left')?.isCurrentTurn && (
                    <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-yellow-400 rounded-full animate-pulse border border-white"></div>
                  )}
                </div>
                
                {/* Card count in brown box with white text */}
                <div className="bg-amber-800 text-white px-2 py-1 rounded font-bold text-sm min-w-[24px] text-center border border-amber-600">
                  {gameState.players.find(p => p.position === 'left')?.cardCount}
                </div>
                
                {/* Player name and coin amount - exactly like Higgs */}
                <div className="flex flex-col items-center">
                  <div className="text-white text-sm font-medium">RMX1821</div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                    <span className="text-yellow-300 text-xs font-semibold">6.09M</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Player - Exact Higgs Domino Style - Centered */}
          <div className="absolute right-12 top-1/2 transform -translate-y-1/2 z-30">
            {gameState.players.find(p => p.position === 'right') && (
              <div className="flex flex-col items-center gap-1">
                {/* Avatar with orange-red border exactly like Higgs */}
                <div className="relative">
                  <div className="w-10 h-10 rounded-full border-2 border-red-500 overflow-hidden bg-gradient-to-br from-blue-400 to-green-500">
                    <img 
                      src="/images/w2.png" 
                      alt="V2026"
                      className="w-full h-full object-cover object-center scale-110"
                      style={{ objectPosition: 'center top' }}
                    />
                  </div>

                  {/* Turn indicator */}
                  {gameState.players.find(p => p.position === 'right')?.isCurrentTurn && (
                    <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-yellow-400 rounded-full animate-pulse border border-white"></div>
                  )}
                </div>
                
                {/* Card count in brown box with white text */}
                <div className="bg-amber-800 text-white px-2 py-1 rounded font-bold text-sm min-w-[24px] text-center border border-amber-600">
                  {gameState.players.find(p => p.position === 'right')?.cardCount}
                </div>
                
                {/* Player name and coin amount - exactly like Higgs */}
                <div className="flex flex-col items-center">
                  <div className="text-white text-sm font-medium">V2026</div>
                  <div className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                    <span className="text-yellow-300 text-xs font-semibold">7.74M</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Clean Center Board with Drag Drop Zones - Properly Centered */}
          <div className="absolute inset-0 flex items-center justify-center z-10 px-16 py-20">
            <div className="flex items-center gap-2 max-w-full overflow-x-auto">
              {/* Left Drop Zone */}
              {gameState.board.length > 0 && (
                <div 
                  className={`w-12 h-20 border-2 rounded-lg flex items-center justify-center transition-all duration-300 ${
                    isDragging && draggedTile ? 'border-yellow-400 bg-yellow-400/20 scale-110 shadow-lg shadow-yellow-400/30' : 'border-yellow-500/40 bg-yellow-500/10'
                  }`}
                  style={{
                    borderStyle: isDragging && draggedTile ? 'solid' : 'dashed',
                    filter: isDragging && draggedTile ? 'drop-shadow(0 0 12px rgba(255, 215, 0, 0.4))' : 'drop-shadow(0 0 6px rgba(255, 215, 0, 0.2))'
                  }}
                  onDragOver={(e) => handleDragOver(e, 'left')}
                  onDrop={(e) => handleDrop(e, 'left')}
                >
                  <div className="text-yellow-300 text-xs font-medium" style={{ fontFamily: 'Poppins, sans-serif', textShadow: '0 0 4px rgba(255, 215, 0, 0.5)' }}>KIRI</div>
                </div>
              )}
              
              {/* Board Cards */}
              <div className="flex gap-1">
                {gameState.board.length === 0 ? (
                  <div 
                    className={`flex items-center justify-center p-6 border-2 rounded-xl transition-all duration-300 ${
                      isDragging && draggedTile ? 'border-yellow-400 bg-yellow-400/20 shadow-lg shadow-yellow-400/30' : 'border-yellow-500/40 bg-yellow-500/10'
                    }`}
                    style={{
                      borderStyle: isDragging && draggedTile ? 'solid' : 'dashed',
                      filter: isDragging && draggedTile ? 'drop-shadow(0 0 12px rgba(255, 215, 0, 0.4))' : 'drop-shadow(0 0 8px rgba(255, 215, 0, 0.2))'
                    }}
                    onDragOver={(e) => handleDragOver(e, 'center')}
                    onDrop={(e) => handleDrop(e, 'center')}
                  >
                    <div className="text-yellow-300 text-base font-medium" style={{ fontFamily: 'Poppins, sans-serif', textShadow: '0 0 6px rgba(255, 215, 0, 0.6)' }}>
                      {isDragging ? 'Letakkan di sini' : 'Drag kartu ke sini'}
                    </div>
                  </div>
                ) : (
                  gameState.board.map((tile, index) => {
                    // Match the reference images - all tiles should be vertical (portrait)
                    const isRotated = false; // Always vertical like in the reference images
                    
                    return (
                      <div 
                        key={tile.id} 
                        className={`bg-white rounded-lg border-2 border-black shadow-xl flex items-center justify-center relative flex-shrink-0 transition-all duration-500 hover:scale-105 w-12 h-24 flex-col`}
                        style={{
                          boxShadow: `
                            0 10px 25px rgba(0,0,0,0.3),
                            inset 0 1px 0 rgba(255,255,255,0.8),
                            inset 0 -1px 0 rgba(0,0,0,0.2)
                          `,
                          animation: `cardDrop 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${index * 0.1}s both`
                        }}
                      >
                        {/* First half dots */}
                        <div className="flex-1 flex items-center justify-center">
                          <div className="grid grid-cols-3 gap-0.5 p-1.5">
                            {Array.from({ length: tile.top }, (_, i) => (
                              <div key={i} className="w-1.5 h-1.5 bg-red-600 rounded-full"></div>
                            ))}
                          </div>
                        </div>
                        
                        {/* Center divider - Red line */}
                        <div className="w-full h-0.5 bg-red-600"></div>
                        
                        {/* Second half dots */}
                        <div className="flex-1 flex items-center justify-center">
                          <div className="grid grid-cols-3 gap-0.5 p-1.5">
                            {Array.from({ length: tile.bottom }, (_, i) => (
                              <div key={i} className="w-1.5 h-1.5 bg-red-600 rounded-full"></div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
              
              {/* Right Drop Zone */}
              {gameState.board.length > 0 && (
                <div 
                  className={`w-12 h-20 border-2 rounded-lg flex items-center justify-center transition-all duration-300 ${
                    isDragging && draggedTile ? 'border-yellow-400 bg-yellow-400/20 scale-110 shadow-lg shadow-yellow-400/30' : 'border-yellow-500/40 bg-yellow-500/10'
                  }`}
                  style={{
                    borderStyle: isDragging && draggedTile ? 'solid' : 'dashed',
                    filter: isDragging && draggedTile ? 'drop-shadow(0 0 12px rgba(255, 215, 0, 0.4))' : 'drop-shadow(0 0 6px rgba(255, 215, 0, 0.2))'
                  }}
                  onDragOver={(e) => handleDragOver(e, 'right')}
                  onDrop={(e) => handleDrop(e, 'right')}
                >
                  <div className="text-yellow-300 text-xs font-medium" style={{ fontFamily: 'Poppins, sans-serif', textShadow: '0 0 4px rgba(255, 215, 0, 0.5)' }}>KANAN</div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Player (Human) - Exact Higgs Domino Style - Centered */}
          <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 z-30">
            <div className="flex items-center gap-2">
              {/* Avatar with orange-red border exactly like Higgs */}
              <div className="relative">
                <div className="w-10 h-10 rounded-full border-2 border-red-500 overflow-hidden bg-gradient-to-br from-blue-400 to-green-500">
                  <img 
                    src="/images/w2.png" 
                    alt={playerData.username}
                    className="w-full h-full object-cover object-center scale-110"
                    style={{ objectPosition: 'center top' }}
                  />
                </div>

                {/* Turn indicator */}
                {isMyTurn && (
                  <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-yellow-400 rounded-full animate-pulse border border-white"></div>
                )}
              </div>
              
              {/* Card count in elegant gold frame */}
              <div 
                className="bg-gradient-to-br from-yellow-400 to-yellow-600 text-white px-3 py-1 rounded-2xl font-bold text-sm min-w-[28px] text-center border border-yellow-500/40 shadow-lg shadow-yellow-800/30"
                style={{
                  fontFamily: 'Playfair Display, serif',
                  filter: 'drop-shadow(0 0 6px rgba(255, 215, 0, 0.4))'
                }}
              >
                {humanPlayer?.cardCount || 0}
              </div>
              
              {/* Player name and coin amount - elegant gold frame */}
              <div className="flex flex-col bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 px-3 py-2 rounded-2xl border border-yellow-500/30" style={{ filter: 'drop-shadow(0 0 8px rgba(255, 215, 0, 0.2))' }}>
                <div className="text-white text-sm font-medium" style={{ fontFamily: 'Poppins, sans-serif', textShadow: '0 0 4px rgba(0, 0, 0, 0.5)' }}>{playerData.username}</div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full shadow-sm" style={{ filter: 'drop-shadow(0 0 4px rgba(255, 215, 0, 0.6))' }}></div>
                  <span className="text-yellow-300 text-xs font-semibold" style={{ fontFamily: 'Playfair Display, serif', textShadow: '0 0 4px rgba(255, 215, 0, 0.5)' }}>15.2M</span>
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Player Cards - Curved Layout Following Table */}
          <div className="absolute bottom-24 left-1/2 transform -translate-x-1/2 z-20 w-full max-w-6xl">
            <div className="flex flex-col items-center">
              {/* Enhanced Human player cards with curved positioning */}
              <div className="relative">
                <div 
                  className="flex gap-2 mb-2 max-w-full overflow-x-auto px-4 py-6"
                  style={{
                    transform: 'perspective(1000px) rotateX(15deg)',
                    transformOrigin: 'center bottom'
                  }}
                >
                  {humanPlayer?.cards.map((tile, index) => {
                    const cardAngle = (index - (humanPlayer.cards.length - 1) / 2) * 3; // Curve cards slightly
                    return (
                      <SimpleCardBounce key={tile.id} delay={index * 0.1}>
                        <div
                          draggable={isMyTurn}
                          onDragStart={(e) => handleDragStart(e, tile.id)}
                          onDragEnd={handleDragEnd}
                          className={`
                            w-12 h-24 bg-white rounded-lg border-2 border-black shadow-xl cursor-pointer transition-all duration-300 flex-shrink-0 flex flex-col items-center justify-center relative
                            ${draggedTile === tile.id ? 'scale-75 opacity-50 ring-4 ring-yellow-400/50' : 'hover:scale-110 hover:shadow-2xl hover:z-10 hover:-translate-y-2 hover:ring-4 hover:ring-blue-400/30'}
                            ${!isMyTurn ? 'cursor-not-allowed opacity-60' : 'cursor-grab active:cursor-grabbing'}
                          `}
                          style={{
                            transform: `rotate(${cardAngle}deg) translateY(${Math.abs(cardAngle) * 2}px)`,
                            boxShadow: `
                              0 15px 35px rgba(0,0,0,0.4),
                              inset 0 2px 0 rgba(255,255,255,0.9),
                              inset 0 -2px 0 rgba(0,0,0,0.3),
                              ${draggedTile === tile.id ? '0 0 20px rgba(255, 215, 0, 0.6)' : ''}
                            `,
                            filter: draggedTile === tile.id ? 'drop-shadow(0 0 12px rgba(255, 215, 0, 0.8))' : ''
                          }}
                        >
                          {/* Enhanced Drag indicator */}
                          {isMyTurn && (
                            <div className="absolute -top-2 -right-2 w-4 h-4 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center shadow-lg animate-bounce" style={{ filter: 'drop-shadow(0 0 6px rgba(255, 215, 0, 0.8))' }}>
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                          )}
                          
                          {/* Top half dots with shadow - Red dots */}
                          <div className="flex-1 flex items-center justify-center z-10">
                            <div className="grid grid-cols-3 gap-0.5 p-2">
                              {Array.from({ length: tile.top }, (_, i) => (
                                <div key={i} className="w-2 h-2 bg-red-600 rounded-full shadow-md" style={{ filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.5))' }}></div>
                              ))}
                            </div>
                          </div>
                          
                          {/* Center divider - Red line */}
                          <div className="w-full h-0.5 bg-red-600 z-10"></div>
                          
                          {/* Bottom half dots with shadow - Red dots */}
                          <div className="flex-1 flex items-center justify-center z-10">
                            <div className="grid grid-cols-3 gap-0.5 p-2">
                              {Array.from({ length: tile.bottom }, (_, i) => (
                                <div key={i} className="w-2 h-2 bg-red-600 rounded-full shadow-md" style={{ filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.5))' }}></div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </SimpleCardBounce>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>



          {/* Domino Card Counter - Bottom Center - Elegant Gold Frame */}
          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 z-30">
            <div className="flex items-center gap-4 px-6 py-3 rounded-2xl bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border border-yellow-500/30" style={{ filter: 'drop-shadow(0 0 12px rgba(255, 215, 0, 0.3))' }}>
              {gameState.players.map((player, index) => (
                <div key={player.id} className="flex items-center gap-2">
                  <div className="text-white font-bold text-lg" style={{ fontFamily: 'Playfair Display, serif', textShadow: '0 0 6px rgba(255, 215, 0, 0.5)' }}>{player.cardCount}</div>
                  <div className="w-6 h-8 bg-white rounded border-2 border-black flex items-center justify-center">
                    <div className="grid grid-cols-2 gap-0.5">
                      <div className="w-1 h-1 bg-red-600 rounded-full"></div>
                      <div className="w-1 h-1 bg-red-600 rounded-full"></div>
                      <div className="w-1 h-1 bg-red-600 rounded-full"></div>
                      <div className="w-1 h-1 bg-red-600 rounded-full"></div>
                    </div>
                  </div>
                  {player.cardCount === 2 && (
                    <div className="w-6 h-8 bg-white rounded border-2 border-black flex items-center justify-center">
                      <div className="grid grid-cols-2 gap-0.5">
                        <div className="w-1 h-1 bg-red-600 rounded-full"></div>
                        <div className="w-1 h-1 bg-red-600 rounded-full"></div>
                      </div>
                    </div>
                  )}
                  {player.cardCount === 1 && (
                    <div className="w-6 h-8 bg-white rounded border-2 border-black flex items-center justify-center">
                      <div className="w-1 h-1 bg-red-600 rounded-full"></div>
                    </div>
                  )}
                  {player.cardCount === 0 && (
                    <div className="w-6 h-8 bg-white rounded border-2 border-black flex items-center justify-center">
                      <div className="text-black text-xs font-bold">0</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Brown Lobby-Style Action Buttons - Bottom Right */}
          <div className="absolute bottom-6 right-6 z-30 flex gap-3">
            {/* Rose/Gift Button */}
            <button className="w-12 h-12 rounded-full border-2 border-amber-600 shadow-xl relative group transition-all duration-200"
              style={{
                background: 'linear-gradient(135deg, #92400e, #78350f)'
              }}
              onClick={() => {
                console.log('Gift/Rose clicked');
                setDoubleReward(500);
                setShowDoublePopup(true);
                setTimeout(() => setShowDoublePopup(false), 3000);
              }}
            >
              <div className="text-red-400 text-xl group-hover:scale-110 transition-transform">🌹</div>
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                0
              </div>
            </button>

            {/* Smiley/Emoticon Button */}
            <button className="w-12 h-12 rounded-full border-2 border-amber-600 shadow-xl relative group transition-all duration-200"
              style={{
                background: 'linear-gradient(135deg, #92400e, #78350f)'
              }}
              onClick={() => {
                console.log('Emoticon clicked');
                setDealingCards(true);
                setTimeout(() => setDealingCards(false), 3000);
              }}
            >
              <div className="text-yellow-400 text-xl group-hover:scale-110 transition-transform">😊</div>
              <div className="absolute bottom-0 right-0 text-white text-xs">↓</div>
            </button>
          </div>

          {/* DOUBLE Popup Animation */}
          {showDoublePopup && (
            <motion.div
              className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="bg-gradient-to-br from-yellow-400 to-orange-500 text-black font-bold text-6xl px-8 py-4 rounded-2xl shadow-2xl border-4 border-white"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: [0, 1.3, 1], rotate: [0, 360, 0] }}
                transition={{ duration: 1.5, ease: "elastic" }}
              >
                DOUBLE!
              </motion.div>
              
              {/* Coin reward animation */}
              <motion.div
                className="absolute top-20 flex items-center gap-2 text-white font-bold text-2xl"
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.5 }}
              >
                <div className="w-8 h-8 bg-yellow-400 rounded-full"></div>
                <span>+{doubleReward}</span>
              </motion.div>
            </motion.div>
          )}

          {/* Card Dealing Animation */}
          {dealingCards && (
            <div className="absolute inset-0 z-40 pointer-events-none">
              {Array.from({ length: 28 }, (_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-8 h-12 rounded border-2 border-white shadow-lg"
                  style={{
                    background: 'linear-gradient(145deg, #8B4513, #A0522D)',
                    left: '50%',
                    top: '50%'
                  }}
                  initial={{ 
                    x: 0, 
                    y: 0, 
                    scale: 1, 
                    rotate: 0,
                    opacity: 0
                  }}
                  animate={{ 
                    x: (i % 4) * 200 - 300,
                    y: Math.floor(i / 4) * 150 - 200,
                    scale: 0.8,
                    rotate: Math.random() * 360,
                    opacity: [0, 1, 0]
                  }}
                  transition={{ 
                    duration: 2,
                    delay: i * 0.1,
                    ease: "easeOut"
                  }}
                />
              ))}
            </div>
          )}

          {/* Game status info removed - no more move notifications */}
        </div>
      </div>
      </div>

      {/* Enhanced Casino-Style Game End Modal */}
      {gameState.gameEnded && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-lg flex items-center justify-center z-50 p-4">
          {/* Confetti Animation for Win */}
          {gameState.winner === playerData.id && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {Array.from({ length: 50 }, (_, i) => (
                <div
                  key={i}
                  className="absolute animate-pulse"
                  style={{
                    left: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 3}s`,
                    fontSize: `${Math.random() * 20 + 10}px`
                  }}
                >
                  🎉
                </div>
              ))}
            </div>
          )}
          
          <div className={`rounded-3xl p-10 border-4 shadow-2xl text-center max-w-lg transform transition-all duration-500 ${
            gameState.winner === playerData.id 
              ? 'bg-gradient-to-br from-yellow-200 via-amber-100 to-orange-200 border-yellow-400 animate-pulse' 
              : 'bg-gradient-to-br from-gray-200 via-gray-100 to-gray-300 border-gray-500'
          }`}>
            <div className="text-8xl mb-6 animate-bounce">
              {gameState.winner === playerData.id ? '🏆' : '😔'}
            </div>
            <div className={`text-4xl font-bold mb-4 ${
              gameState.winner === playerData.id ? 'text-yellow-800' : 'text-gray-800'
            }`}>
              {gameState.winner === playerData.id ? '🎊 MENANG! 🎊' : '😞 KALAH 😞'}
            </div>
            <div className="text-lg text-gray-700 mb-8">
              {gameState.winner === playerData.id 
                ? 'Hebat! Anda mengalahkan semua bot!'
                : `${gameState.players.find(p => p.id === gameState.winner)?.name} memenangkan permainan!`
              }
            </div>
            <div className="flex gap-4 justify-center">
              <button
                onClick={onBack}
                className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-500 hover:to-gray-600 text-white font-bold px-8 py-4 rounded-2xl shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                🏠 Kembali
              </button>
              <button
                onClick={() => {
                  setGameState(prev => ({ ...prev, gameStarted: false, gameEnded: false }));
                  initializeGame();
                }}
                className="bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-500 hover:to-emerald-600 text-white font-bold px-8 py-4 rounded-2xl shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                🎮 Main Lagi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Menu Popup */}
      {showMenuPopup && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setShowMenuPopup(false)}
          />
          <div className="absolute top-16 right-4 z-50 bg-black/90 backdrop-blur-md rounded-3xl border border-white/20 shadow-2xl p-4 min-w-[200px]">
            <div className="space-y-3">
              <button 
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="w-full flex items-center gap-3 text-white hover:bg-white/10 p-3 rounded-2xl transition-colors"
              >
                {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                <span className="font-medium">{soundEnabled ? 'Matikan Suara' : 'Nyalakan Suara'}</span>
              </button>
              <button className="w-full flex items-center gap-3 text-white hover:bg-white/10 p-3 rounded-2xl transition-colors">
                <Gift className="w-5 h-5" />
                <span className="font-medium">Gift & Bonus</span>
              </button>
              <button className="w-full flex items-center gap-3 text-white hover:bg-white/10 p-3 rounded-2xl transition-colors">
                <ShoppingCart className="w-5 h-5" />
                <span className="font-medium">Toko</span>
              </button>
              <div className="border-t border-white/20 my-2"></div>
              <button 
                onClick={() => setShowMenuPopup(false)}
                className="w-full text-gray-400 hover:text-white p-2 text-sm transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        </>
      )}

      {/* Spin Popup */}
      {showSpinPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div 
            className="rounded-3xl border-4 border-amber-600 shadow-2xl p-8 max-w-sm mx-4"
            style={{
              background: `
                linear-gradient(135deg, #92400e, #78350f),
                radial-gradient(circle at 30% 30%, rgba(252, 211, 77, 0.3) 0%, transparent 50%),
                repeating-linear-gradient(45deg, 
                  rgba(120, 53, 15, 0.1) 0px, 
                  rgba(120, 53, 15, 0.1) 2px, 
                  transparent 2px, 
                  transparent 8px
                ),
                repeating-linear-gradient(-45deg, 
                  rgba(146, 64, 14, 0.1) 0px, 
                  rgba(146, 64, 14, 0.1) 1px, 
                  transparent 1px, 
                  transparent 6px
                )
              `
            }}
          >
            <div className="text-center">
              <div className="text-white text-2xl font-bold mb-2" style={{ fontFamily: 'Playfair Display, serif', textShadow: '0 0 8px rgba(255, 215, 0, 0.5)' }}>Event Bonus Spin</div>
              <div className="text-white/80 text-sm mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>Selasa - Kamis 12:00-14:00</div>
              
              {!isSpinning && !spinResult && (
                <div className="space-y-6">
                  <div className="w-32 h-32 mx-auto relative">
                    <div className="w-32 h-32 rounded-full bg-gradient-to-br from-yellow-400 via-orange-500 to-red-600 border-4 border-white shadow-lg flex items-center justify-center">
                      <div className="text-white text-6xl">🎰</div>
                    </div>
                    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2">
                      <div className="w-4 h-4 bg-white rounded-full shadow-lg"></div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsSpinning(true);
                      // Simulate spin delay
                      setTimeout(() => {
                        const rewards = [
                          {type: 'coins' as const, amount: 250},
                          {type: 'coins' as const, amount: 500},
                          {type: 'xp' as const, amount: 300},
                          {type: 'xp' as const, amount: 500},
                          {type: 'gems' as const, amount: 10},
                          {type: 'gems' as const, amount: 25}
                        ];
                        const result = rewards[Math.floor(Math.random() * rewards.length)];
                        setSpinResult(result);
                        setIsSpinning(false);
                        console.log('Spin reward:', result);
                      }, 3000);
                    }}
                    className="bg-gradient-to-br from-yellow-400 to-yellow-600 text-white font-bold px-8 py-4 rounded-2xl shadow-lg shadow-yellow-800/30 hover:scale-105 transition-all duration-300 text-lg border border-yellow-500/40"
                    style={{
                      fontFamily: 'Poppins, sans-serif',
                      filter: 'drop-shadow(0 0 8px rgba(255, 215, 0, 0.4))'
                    }}
                  >
                    PUTAR SEKARANG!
                  </button>
                </div>
              )}

              {isSpinning && (
                <div className="space-y-6">
                  <div className="w-40 h-40 mx-auto relative">
                    <div className="w-40 h-40 rounded-full bg-gradient-to-br from-yellow-400 via-orange-500 to-red-600 border-4 border-white shadow-lg flex items-center justify-center animate-spin">
                      {/* Spinning wheel segments */}
                      <div className="w-36 h-36 rounded-full relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-conic from-red-500 via-yellow-500 via-green-500 via-blue-500 to-red-500"></div>
                        <div className="absolute inset-2 bg-gradient-to-br from-yellow-300 to-orange-400 rounded-full flex items-center justify-center">
                          <div className="text-white text-2xl font-bold">SPIN</div>
                        </div>
                      </div>
                    </div>
                    {/* Pointer */}
                    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1">
                      <div className="w-0 h-0 border-l-[8px] border-r-[8px] border-b-[16px] border-l-transparent border-r-transparent border-b-white drop-shadow-lg"></div>
                    </div>
                  </div>
                  <div className="text-white space-y-2">
                    <div className="text-xl font-bold" style={{ fontFamily: 'Playfair Display, serif', textShadow: '0 0 6px rgba(255, 215, 0, 0.5)' }}>Sedang memutar...</div>
                    <div className="text-sm opacity-80" style={{ fontFamily: 'Poppins, sans-serif' }}>Tunggu sebentar ya!</div>
                  </div>
                </div>
              )}

              {spinResult && (
                <div className="space-y-6">
                  <div className="w-32 h-32 mx-auto relative">
                    <div className="w-32 h-32 rounded-full bg-gradient-to-br from-green-400 via-emerald-500 to-green-600 border-4 border-white shadow-lg flex items-center justify-center">
                      <div className="text-white text-6xl">🎉</div>
                    </div>
                  </div>
                  <div className="text-white space-y-2">
                    <div className="text-2xl font-bold" style={{ fontFamily: 'Playfair Display, serif', textShadow: '0 0 8px rgba(255, 215, 0, 0.6)' }}>SELAMAT!</div>
                    <div className="text-lg" style={{ fontFamily: 'Poppins, sans-serif' }}>
                      Anda mendapat <span className="font-bold text-yellow-300" style={{ fontFamily: 'Playfair Display, serif', textShadow: '0 0 6px rgba(255, 215, 0, 0.8)' }}>
                        {spinResult.amount} {spinResult.type === 'coins' ? 'Koin' : spinResult.type === 'xp' ? 'XP' : 'Permata'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowSpinPopup(false);
                      setSpinResult(null);
                    }}
                    className="bg-gradient-to-br from-yellow-400 to-yellow-600 text-white font-bold px-8 py-4 rounded-2xl shadow-lg shadow-yellow-800/30 hover:scale-105 transition-all duration-300"
                    style={{
                      fontFamily: 'Poppins, sans-serif',
                      filter: 'drop-shadow(0 0 8px rgba(255, 215, 0, 0.4))'
                    }}
                  >
                    TERIMA
                  </button>
                </div>
              )}

              <button
                onClick={() => {
                  setShowSpinPopup(false);
                  setSpinResult(null);
                  setIsSpinning(false);
                }}
                className="absolute top-4 right-4 text-white/60 hover:text-white text-2xl font-bold"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      )}
    </SimpleScreenShake>
  );
};

export default DominoGameReference;