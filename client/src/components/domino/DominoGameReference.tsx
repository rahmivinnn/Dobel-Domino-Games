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
  gameMode: 'casual';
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
    gameMode: 'casual'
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
        cardCount: 10, // Extended for longer gameplay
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
        cardCount: 10, // Extended for longer gameplay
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
      lastMove: 'EXTENDED GAME! Setiap pemain punya 10 kartu dari set domino 0-9. Gameplay akan lebih lama!',
      gameMode: 'casual'
    });

    toast.success('EXTENDED DOMINO GAME dimulai! 10 kartu per pemain, 55 kartu total!');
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

    toast.info(`${bot.name} menganalisis 10 kartu dari set domino 0-9...`);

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
        
        newState.lastMove = moveDescription;
        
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
          // Enhanced draw descriptions with strategic context
          const remainingTiles = newBoneyard.length;
          let drawDescription = `${bot.name} mengambil kartu`;
          
          if (remainingTiles < 5) {
            drawDescription += " (BONEYARD HAMPIR HABIS!)";
          } else if (remainingTiles < 10) {
            drawDescription += " (STRATEGIC DRAW)";
          }
          
          newState.lastMove = drawDescription;
          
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
        lastMove: `Anda memainkan [${tileToPlay.top}|${tileToPlay.bottom}]`
      };

      toast.success(newState.lastMove);
      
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
        lastMove: `Anda mengambil kartu [${drawnTile.top}|${drawnTile.bottom}]`
      };

      toast.success(newState.lastMove);
      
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
      {/* Floating Control Buttons - Top Right */}
      <div className="absolute top-4 right-4 z-50 flex items-center gap-3">
        <button 
          onClick={() => setShowSpinPopup(true)}
          className="bg-gradient-to-r from-amber-600 to-orange-700 hover:from-amber-500 hover:to-orange-600 p-3 rounded-full transition-all duration-200 border border-amber-300/30 shadow-lg group"
        >
          <div className="w-5 h-5 text-amber-100 group-hover:scale-110 transition-transform flex items-center justify-center">
            <div className="w-4 h-4 border-2 border-amber-100 rounded-full border-t-transparent animate-spin"></div>
          </div>
        </button>
        <button 
          onClick={() => setShowMenuPopup(!showMenuPopup)}
          className="bg-black/40 hover:bg-black/60 p-3 rounded-full transition-all duration-200 border border-white/20 shadow-lg group relative"
        >
          <div className="w-5 h-5 text-white group-hover:scale-110 transition-transform flex flex-col justify-center items-center gap-0.5">
            <div className="w-1 h-1 bg-white rounded-full"></div>
            <div className="w-1 h-1 bg-white rounded-full"></div>
            <div className="w-1 h-1 bg-white rounded-full"></div>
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

      {/* Game Status - Top Center */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50">
        <div className="bg-black/40 backdrop-blur-sm text-white px-4 py-2 rounded-full border border-white/20 shadow-lg">
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="font-medium">Online</span>
            </div>
            <div className="text-white/60">|</div>
            <div className="font-medium capitalize">{mode.toUpperCase()}</div>
            <div className="text-white/60">|</div>
            <div className="font-medium">Turn: {gameState.turnTimeLeft}s</div>
          </div>
        </div>
      </div>

      {/* Clean Game Table - Full Screen Design */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="w-full h-full bg-gradient-to-br from-green-700 via-green-600 to-emerald-700 relative overflow-hidden">
          {/* Subtle felt texture */}
          <div className="absolute inset-0 opacity-5">
            <div 
              className="w-full h-full"
              style={{
                backgroundImage: `radial-gradient(circle at 30% 40%, rgba(0,0,0,0.1) 0%, transparent 70%)`
              }}
            />
          </div>
          
          {/* Top Player - Bot Pintar */}
          <div className="absolute top-6 left-1/2 transform -translate-x-1/2 z-20">
            {gameState.players.find(p => p.position === 'top') && (
              <div className="flex flex-col items-center">
                {gameState.players.find(p => p.position === 'top')?.isCurrentTurn && (
                  <div className="bg-yellow-400 text-black text-xs font-bold px-3 py-1 rounded-full mb-2">
                    GILIRAN
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 p-0.5 shadow-lg">
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center overflow-hidden">
                        <img 
                          src="/assets/characters/bot-pintar.png" 
                          alt="Bot Pintar"
                          className="w-12 h-12 object-contain"
                          onError={(e) => {
                            console.log('Bot Pintar image failed to load');
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-red-500 text-white text-sm font-bold rounded-full w-7 h-7 flex items-center justify-center border-2 border-white shadow-lg">
                      {gameState.players.find(p => p.position === 'top')?.cardCount}
                    </div>
                    <AvatarReaction 
                      playerId="bot-top" 
                      position="top" 
                      trigger={gameState.players.find(p => p.position === 'top')?.isCurrentTurn ? 'turn' : ''} 
                    />
                  </div>
                  <div className="text-white font-bold text-sm drop-shadow-lg">Bot Pintar</div>
                </div>
                
                {/* Simple card count indicator */}
                <div className="mt-3">
                  <div className="bg-black/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs text-white/80 font-medium">
                    {gameState.players.find(p => p.position === 'top')?.cardCount} kartu
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Left Player - Master AI */}
          <div className="absolute left-6 top-1/2 transform -translate-y-1/2 z-20">
            {gameState.players.find(p => p.position === 'left') && (
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-2 -rotate-90">
                  {gameState.players.find(p => p.position === 'left')?.isCurrentTurn && (
                    <div className="bg-yellow-400 text-black text-xs font-bold px-2 py-1 rounded-full">
                      TURN
                    </div>
                  )}
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 p-0.5 shadow-lg">
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center overflow-hidden">
                        <img 
                          src="/assets/characters/master-bot.png" 
                          alt="Master Bot"
                          className="w-10 h-10 object-contain"
                          onError={(e) => {
                            console.log('Master Bot image failed to load');
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center border-2 border-white shadow-lg">
                      {gameState.players.find(p => p.position === 'left')?.cardCount}
                    </div>
                    <AvatarReaction 
                      playerId="bot-left" 
                      position="left" 
                      trigger={gameState.players.find(p => p.position === 'left')?.isCurrentTurn ? 'turn' : ''} 
                    />
                  </div>
                  <div className="text-white font-bold text-xs drop-shadow-lg">Master</div>
                </div>
                
                {/* Simple card count indicator */}
                <div className="mt-3 transform rotate-90">
                  <div className="bg-black/20 backdrop-blur-sm px-2 py-1 rounded-full text-xs text-white/80 font-medium">
                    {gameState.players.find(p => p.position === 'left')?.cardCount}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Player - Pro Bot */}
          <div className="absolute right-6 top-1/2 transform -translate-y-1/2 z-20">
            {gameState.players.find(p => p.position === 'right') && (
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-2 rotate-90">
                  {gameState.players.find(p => p.position === 'right')?.isCurrentTurn && (
                    <div className="bg-yellow-400 text-black text-xs font-bold px-2 py-1 rounded-full">
                      TURN
                    </div>
                  )}
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 p-0.5 shadow-lg">
                      <div className="w-full h-full rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center overflow-hidden">
                        <img 
                          src="/assets/characters/pro-bot.png" 
                          alt="Pro Bot"
                          className="w-10 h-10 object-contain"
                          onError={(e) => {
                            console.log('Pro Bot image failed to load');
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      </div>
                    </div>
                    <div className="absolute -bottom-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center border-2 border-white shadow-lg">
                      {gameState.players.find(p => p.position === 'right')?.cardCount}
                    </div>
                    <AvatarReaction 
                      playerId="bot-right" 
                      position="right" 
                      trigger={gameState.players.find(p => p.position === 'right')?.isCurrentTurn ? 'turn' : ''} 
                    />
                  </div>
                  <div className="text-white font-bold text-xs drop-shadow-lg">Pro Bot</div>
                </div>
                
                {/* Simple card count indicator */}
                <div className="mt-3 transform -rotate-90">
                  <div className="bg-black/20 backdrop-blur-sm px-2 py-1 rounded-full text-xs text-white/80 font-medium">
                    {gameState.players.find(p => p.position === 'right')?.cardCount}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Clean Center Board with Drag Drop Zones */}
          <div className="absolute inset-0 flex items-center justify-center z-10 px-16 py-32">
            <div className="flex items-center gap-4 max-w-full overflow-x-auto">
              {/* Left Drop Zone */}
              {gameState.board.length > 0 && (
                <div 
                  className={`w-12 h-20 border-2 border-dashed rounded-lg flex items-center justify-center transition-all duration-200 ${
                    isDragging && draggedTile ? 'border-blue-400 bg-blue-400/10 scale-110' : 'border-white/30 bg-white/5'
                  }`}
                  onDragOver={(e) => handleDragOver(e, 'left')}
                  onDrop={(e) => handleDrop(e, 'left')}
                >
                  <div className="text-white/50 text-xs font-medium">KIRI</div>
                </div>
              )}
              
              {/* Board Cards */}
              <div className="flex gap-1">
                {gameState.board.length === 0 ? (
                  <div 
                    className={`flex items-center justify-center p-6 border-2 border-dashed rounded-xl transition-all duration-200 ${
                      isDragging && draggedTile ? 'border-blue-400 bg-blue-400/10' : 'border-white/30 bg-white/5'
                    }`}
                    onDragOver={(e) => handleDragOver(e, 'center')}
                    onDrop={(e) => handleDrop(e, 'center')}
                  >
                    <div className="text-white/70 text-base font-medium">
                      {isDragging ? 'Letakkan di sini' : 'Drag kartu ke sini'}
                    </div>
                  </div>
                ) : (
                  gameState.board.map((tile, index) => {
                    // Realistic rotation like Higgs Domino Island - some portrait, some landscape
                    const isRotated = tile.isRotated || false;
                    
                    return (
                      <div 
                        key={tile.id} 
                        className={`bg-gradient-to-br from-white via-gray-50 to-gray-100 rounded-lg border-2 border-gray-800 shadow-lg flex items-center justify-center relative flex-shrink-0 transition-all duration-300 ${
                          isRotated 
                            ? 'w-16 h-32 flex-col' // Portrait orientation
                            : 'w-32 h-16 flex-row'  // Landscape orientation
                        }`}
                        style={{
                          transform: isRotated ? 'rotate(90deg)' : 'rotate(0deg)'
                        }}
                      >
                        {/* First half dots */}
                        <div className="flex-1 flex items-center justify-center">
                          <div className="grid grid-cols-3 gap-1 p-2">
                            {Array.from({ length: tile.top }, (_, i) => (
                              <div key={i} className="w-2.5 h-2.5 bg-black rounded-full"></div>
                            ))}
                          </div>
                        </div>
                        
                        {/* Center divider */}
                        <div className={`bg-black ${isRotated ? 'w-full h-0.5' : 'w-0.5 h-full'}`}></div>
                        
                        {/* Second half dots */}
                        <div className="flex-1 flex items-center justify-center">
                          <div className="grid grid-cols-3 gap-1 p-2">
                            {Array.from({ length: tile.bottom }, (_, i) => (
                              <div key={i} className="w-2.5 h-2.5 bg-black rounded-full"></div>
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
                  className={`w-12 h-20 border-2 border-dashed rounded-lg flex items-center justify-center transition-all duration-200 ${
                    isDragging && draggedTile ? 'border-blue-400 bg-blue-400/10 scale-110' : 'border-white/30 bg-white/5'
                  }`}
                  onDragOver={(e) => handleDragOver(e, 'right')}
                  onDrop={(e) => handleDrop(e, 'right')}
                >
                  <div className="text-white/50 text-xs font-medium">KANAN</div>
                </div>
              )}
            </div>
          </div>

          {/* Player Info - Bottom Left */}
          <div className="absolute bottom-6 left-6 z-30">
            {/* Turn indicator for human */}
            {isMyTurn && (
              <div className="mb-3">
                <div className="bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-400 text-black font-black px-4 py-2 rounded-full shadow-xl border-2 border-yellow-300">
                  <span className="text-sm">⏰ GILIRAN ANDA! ({gameState.turnTimeLeft}s)</span>
                </div>
              </div>
            )}

            {/* Clean Human player info */}
            <div className="flex flex-col items-center">
              {isMyTurn && (
                <div className="bg-yellow-400 text-black text-xs font-bold px-3 py-1 rounded-full mb-2">
                  AKTIF
                </div>
              )}
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-green-600 p-0.5 shadow-lg">
                    <div className="w-full h-full rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center overflow-hidden">
                      <img 
                        src="/assets/characters/player.png" 
                        alt="Anda"
                        className="w-12 h-12 object-contain"
                        onError={(e) => {
                          console.log('Player image failed to load');
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    </div>
                  </div>
                  <div className="absolute -bottom-1 -right-1 bg-red-500 text-white text-sm font-bold rounded-full w-7 h-7 flex items-center justify-center border-2 border-white shadow-lg">
                    {humanPlayer?.cardCount || 0}
                  </div>
                  <AvatarReaction 
                    playerId="player-bottom" 
                    position="bottom" 
                    trigger={isMyTurn ? 'turn' : ''} 
                  />
                </div>
                <div className="text-white font-black text-lg drop-shadow-lg">ANDA</div>
              </div>
            </div>
          </div>

          {/* Clean Player Cards - Bottom Center */}
          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 z-30 w-full max-w-6xl">
            <div className="flex flex-col items-center">
              {/* Clean Human player cards - No background interference */}
              <div className="flex gap-2 mb-2 max-w-full overflow-x-auto px-4 py-4">
                {humanPlayer?.cards.map((tile, index) => (
                  <SimpleCardBounce key={tile.id} delay={index * 0.1}>
                    <div
                      draggable={isMyTurn}
                      onDragStart={(e) => handleDragStart(e, tile.id)}
                      onDragEnd={handleDragEnd}
                      className={`
                        w-14 h-28 bg-gradient-to-br from-white via-gray-50 to-gray-100 rounded-lg border-2 border-gray-800 shadow-lg cursor-pointer transition-all duration-200 flex-shrink-0 flex flex-col items-center justify-center relative
                        ${draggedTile === tile.id ? 'scale-75 opacity-50' : 'hover:scale-101 hover:shadow-md hover:z-10'}
                        ${!isMyTurn ? 'cursor-not-allowed opacity-60' : 'cursor-grab active:cursor-grabbing'}
                      `}
                    >
                    {/* Drag indicator */}
                    {isMyTurn && (
                      <div className="absolute -top-2 -right-2 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      </div>
                    )}
                    
                    {/* Top half dots */}
                    <div className="flex-1 flex items-center justify-center z-10">
                      <div className="grid grid-cols-3 gap-1 p-2">
                        {Array.from({ length: tile.top }, (_, i) => (
                          <div key={i} className="w-2.5 h-2.5 bg-black rounded-full"></div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Center divider */}
                    <div className="w-full h-0.5 bg-black z-10"></div>
                    
                    {/* Bottom half dots */}
                    <div className="flex-1 flex items-center justify-center z-10">
                      <div className="grid grid-cols-3 gap-1 p-2">
                        {Array.from({ length: tile.bottom }, (_, i) => (
                          <div key={i} className="w-2.5 h-2.5 bg-black rounded-full"></div>
                        ))}
                      </div>
                    </div>
                    </div>
                  </SimpleCardBounce>
                ))}
              </div>

              {/* Clean Action buttons - Drag & Drop replaces KIRI/KANAN */}
              {isMyTurn && !gameState.gameEnded && (
                <div className="flex justify-center gap-4 mb-2">
                  {/* Draw button - Only button needed now */}
                  <button
                    onClick={drawTile}
                    disabled={gameState.boneyard.length === 0}
                    className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed text-white font-bold px-6 py-3 rounded-xl shadow-lg transition-all duration-200 active:scale-95 disabled:opacity-60 border border-amber-300/30 hover:shadow-amber-400/30 hover:shadow-xl disabled:hover:shadow-none"
                  >
                    <span className="flex items-center gap-2">
                      <img 
                        src="/images/wooden-domino.png" 
                        alt="Domino" 
                        className="w-4 h-4 object-contain"
                      />
                      <span className="text-sm">AMBIL</span>
                      <span className="bg-black/20 px-2 py-1 rounded-full text-sm">
                        {gameState.boneyard.length}
                      </span>
                    </span>
                  </button>

                  {/* Strategic Pass Button for extended gameplay */}
                  {gameState.boneyard.length === 0 && isMyTurn && (
                    <button
                      onClick={() => {
                        toast.warning('Anda PASS - Strategic Move!');
                        
                        const currentPlayerIndex = gameState.players.findIndex(p => p.id === gameState.currentTurn);
                        const nextPlayerIndex = (currentPlayerIndex + 1) % gameState.players.length;
                        const nextPlayer = gameState.players[nextPlayerIndex];
                        
                        setGameState(prev => ({
                          ...prev,
                          currentTurn: nextPlayer.id,
                          players: prev.players.map(p => ({ ...p, isCurrentTurn: p.id === nextPlayer.id })),
                          lastMove: 'ANDA melakukan strategic pass',
                          turnTimeLeft: 90
                        }));

                        if (nextPlayer.isBot) {
                          setTimeout(() => triggerBotMove(nextPlayer), 1000);
                        }
                      }}
                      className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-400 hover:to-red-500 text-white font-bold px-4 py-3 rounded-xl shadow-lg transition-all duration-200 active:scale-95 border border-orange-300/30 hover:shadow-orange-400/30 hover:shadow-xl"
                    >
                      <span className="flex items-center gap-2">
                        <span>⏭️</span>
                        <span className="text-sm">PASS</span>
                      </span>
                    </button>
                  )}

                  {/* Enhanced Game Progress Tracker */}
                  <div className="bg-black/30 backdrop-blur-sm text-white px-4 py-2 rounded-xl border border-white/20">
                    <div className="text-center">
                      <div className="text-xs font-bold text-yellow-300 mb-1">EXTENDED MODE</div>
                      <div className="text-xs text-green-300">
                        {55 - gameState.boneyard.length}/55 kartu dimainkan
                      </div>
                      <div className="text-xs text-blue-300">
                        Round {Math.floor((55 - gameState.boneyard.length) / 10) + 1}
                      </div>
                      {gameState.boneyard.length < 10 && (
                        <div className="text-xs text-red-300 font-bold mt-1">
                          🔥 FINAL PHASE! 🔥
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Drag instruction */}
                  {!isDragging && (
                    <div className="bg-black/20 backdrop-blur-sm px-4 py-3 rounded-xl">
                      <div className="text-white/80 text-sm font-medium flex items-center gap-2">
                        <span>👆</span>
                        <span>Drag kartu ke area meja untuk bermain</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Game status info - Bottom Right */}
          {gameState.lastMove && (
            <div className="absolute bottom-6 right-6 z-30">
              <div className="bg-black/30 backdrop-blur-sm text-white px-4 py-2 rounded-2xl text-sm font-medium border border-white/20 max-w-xs">
                {gameState.lastMove}
              </div>
            </div>
          )}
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
                className="bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-400 hover:to-gray-500 text-white font-bold px-6 py-3 rounded-2xl shadow-xl transition-all duration-300"
              >
                Kembali
              </button>
              <button
                onClick={() => {
                  setGameState(prev => ({ ...prev, gameStarted: false, gameEnded: false }));
                  initializeGame();
                }}
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 text-white font-bold px-6 py-3 rounded-2xl shadow-xl transition-all duration-300"
              >
                Main Lagi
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
              <div className="text-white text-2xl font-bold mb-2">Event Bonus Spin</div>
              <div className="text-white/80 text-sm mb-6">Selasa - Kamis 12:00-14:00</div>
              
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
                    className="bg-white text-amber-800 font-bold px-8 py-4 rounded-xl shadow-lg hover:bg-amber-50 transition-colors text-lg border-2 border-amber-600"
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
                    <div className="text-xl font-bold">Sedang memutar...</div>
                    <div className="text-sm opacity-80">Tunggu sebentar ya!</div>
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
                    <div className="text-2xl font-bold">SELAMAT!</div>
                    <div className="text-lg">
                      Anda mendapat <span className="font-bold text-yellow-300">
                        {spinResult.amount} {spinResult.type === 'coins' ? 'Koin' : spinResult.type === 'xp' ? 'XP' : 'Permata'}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowSpinPopup(false);
                      setSpinResult(null);
                    }}
                    className="bg-white text-purple-600 font-bold px-8 py-4 rounded-xl shadow-lg hover:bg-gray-100 transition-colors"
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
      </div>
    </SimpleScreenShake>
  );
};

export default DominoGameReference;