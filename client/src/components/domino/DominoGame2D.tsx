import { useState, useEffect, useCallback } from 'react';
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { useDominoGame } from "../../lib/stores/useDominoGame";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { Coins, Gem, Trophy, Clock, User, Settings, Home } from "lucide-react";

// Domino tile interface
interface DominoTile {
  id: string;
  topDots: number;
  bottomDots: number;
  isPlayable: boolean;
  position?: { x: number; y: number };
}

// Game board line interface
interface BoardLine {
  tiles: DominoTile[];
  direction: 'horizontal' | 'vertical';
}

// Higgs Domino Island style 2D game implementation
export default function DominoGame2D() {
  const { gameState, currentGame, endGame } = useDominoGame();
  const { profile, updateProfile } = usePlayerData();
  
  // Game state
  const [playerTiles, setPlayerTiles] = useState<DominoTile[]>([]);
  const [aiTiles, setAiTiles] = useState<DominoTile[]>([]);
  const [boardLines, setBoardLines] = useState<BoardLine[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<'player' | 'ai'>('player');
  const [gameTimer, setGameTimer] = useState(0);
  const [selectedTile, setSelectedTile] = useState<string | null>(null);
  const [gameStatus, setGameStatus] = useState<'playing' | 'ended' | 'paused'>('playing');
  const [scores, setScores] = useState({ player: 0, ai: 0 });

  // Initialize domino tiles
  const generateDominoSet = useCallback((): DominoTile[] => {
    const tiles: DominoTile[] = [];
    let id = 0;
    
    // Generate standard domino set (0-6 dots)
    for (let i = 0; i <= 6; i++) {
      for (let j = i; j <= 6; j++) {
        tiles.push({
          id: `domino-${id++}`,
          topDots: i,
          bottomDots: j,
          isPlayable: true
        });
      }
    }
    
    return tiles;
  }, []);

  // Shuffle and deal tiles
  const dealTiles = useCallback(() => {
    const allTiles = generateDominoSet();
    const shuffled = [...allTiles].sort(() => Math.random() - 0.5);
    
    const playerHand = shuffled.slice(0, 7);
    const aiHand = shuffled.slice(7, 14);
    
    setPlayerTiles(playerHand);
    setAiTiles(aiHand);
    
    // Initialize board with first tile from remaining deck
    const startTile = shuffled[14];
    setBoardLines([{
      tiles: [startTile],
      direction: 'horizontal'
    }]);
  }, [generateDominoSet]);

  // Initialize game
  useEffect(() => {
    if (gameState === 'playing') {
      dealTiles();
      setGameTimer(0);
      setGameStatus('playing');
      setScores({ player: 0, ai: 0 });
    }
  }, [gameState, dealTiles]);

  // Game timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (gameStatus === 'playing') {
      interval = setInterval(() => {
        setGameTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameStatus]);

  // Format time display
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Check if tile can be played
  const canPlayTile = (tile: DominoTile): boolean => {
    if (boardLines.length === 0) return true;
    
    const lastLine = boardLines[boardLines.length - 1];
    if (lastLine.tiles.length === 0) return true;
    
    const firstTile = lastLine.tiles[0];
    const lastTile = lastLine.tiles[lastLine.tiles.length - 1];
    
    return (
      tile.topDots === firstTile.topDots ||
      tile.bottomDots === firstTile.topDots ||
      tile.topDots === lastTile.bottomDots ||
      tile.bottomDots === lastTile.bottomDots
    );
  };

  // Handle tile selection
  const handleTileSelect = (tileId: string) => {
    if (currentPlayer !== 'player' || gameStatus !== 'playing') return;
    setSelectedTile(selectedTile === tileId ? null : tileId);
  };

  // Play selected tile
  const playTile = (position: 'start' | 'end') => {
    if (!selectedTile || currentPlayer !== 'player') return;
    
    const tile = playerTiles.find(t => t.id === selectedTile);
    if (!tile || !canPlayTile(tile)) return;

    // Add tile to board
    setBoardLines(prev => {
      const newLines = [...prev];
      const lastLine = newLines[newLines.length - 1];
      
      if (position === 'start') {
        lastLine.tiles.unshift(tile);
      } else {
        lastLine.tiles.push(tile);
      }
      
      return newLines;
    });

    // Remove tile from player hand
    setPlayerTiles(prev => prev.filter(t => t.id !== selectedTile));
    setSelectedTile(null);
    
    // Check win condition
    if (playerTiles.length <= 1) {
      endGameWithWinner('player');
      return;
    }
    
    // Switch to AI turn
    setCurrentPlayer('ai');
    
    // AI plays after delay
    setTimeout(() => {
      playAITurn();
    }, 1500);
  };

  // AI turn logic
  const playAITurn = () => {
    if (currentPlayer !== 'ai' || gameStatus !== 'playing') return;
    
    const playableTiles = aiTiles.filter(canPlayTile);
    
    if (playableTiles.length > 0) {
      const randomTile = playableTiles[Math.floor(Math.random() * playableTiles.length)];
      
      // Add to board
      setBoardLines(prev => {
        const newLines = [...prev];
        const lastLine = newLines[newLines.length - 1];
        lastLine.tiles.push(randomTile);
        return newLines;
      });

      // Remove from AI hand
      setAiTiles(prev => prev.filter(t => t.id !== randomTile.id));
      
      // Check win condition
      if (aiTiles.length <= 1) {
        endGameWithWinner('ai');
        return;
      }
    }
    
    // Switch back to player
    setCurrentPlayer('player');
  };

  // End game with winner
  const endGameWithWinner = async (winner: 'player' | 'ai') => {
    setGameStatus('ended');
    
    const isWin = winner === 'player';
    const xpEarned = isWin ? 50 : 25;
    const coinsEarned = isWin ? 100 : 50;
    const rankPointsEarned = currentGame?.gameMode === 'ranked' ? (isWin ? 25 : -10) : 0;
    
    // Update player profile
    await updateProfile({
      xp: profile.xp + xpEarned,
      coins: profile.coins + coinsEarned,
      rankPoints: Math.max(0, profile.rankPoints + rankPointsEarned),
      totalGamesPlayed: profile.totalGamesPlayed + 1,
      totalWins: profile.totalWins + (isWin ? 1 : 0),
      totalLosses: profile.totalLosses + (isWin ? 0 : 1)
    });

    setScores({
      player: isWin ? scores.player + 1 : scores.player,
      ai: isWin ? scores.ai : scores.ai + 1
    });
    
    // End game after delay
    setTimeout(() => {
      endGame(winner, scores.player, scores.ai);
    }, 3000);
  };

  // Render domino tile with dots
  const renderDominoTile = (tile: DominoTile, isSelectable: boolean = false, isSelected: boolean = false) => {
    const renderDots = (count: number, section: 'top' | 'bottom') => {
      const dots = [];
      const positions = [
        [1], [0, 2], [0, 1, 2], [0, 0.5, 1.5, 2], [0, 0.5, 1, 1.5, 2], [0, 0.33, 0.66, 1.33, 1.66, 2]
      ];
      
      for (let i = 0; i < count; i++) {
        const pos = positions[count - 1]?.[i] || 0;
        dots.push(
          <div
            key={i}
            className="absolute w-2 h-2 bg-white rounded-full shadow-sm"
            style={{
              left: `${15 + (pos % 3) * 25}%`,
              top: section === 'top' ? `${15 + Math.floor(pos / 3) * 25}%` : `${65 + Math.floor(pos / 3) * 25}%`
            }}
          />
        );
      }
      return dots;
    };

    return (
      <div
        className={`
          relative w-16 h-24 bg-gradient-to-b from-gray-100 to-gray-200 
          border-2 border-gray-300 rounded-lg shadow-lg cursor-pointer
          transition-all duration-200 hover:scale-105
          ${isSelectable ? 'hover:border-blue-400' : ''}
          ${isSelected ? 'border-blue-500 bg-blue-50 scale-105' : ''}
        `}
        onClick={() => isSelectable && handleTileSelect(tile.id)}
      >
        {/* Top section */}
        <div className="absolute top-0 left-0 w-full h-1/2 border-b border-gray-300">
          {renderDots(tile.topDots, 'top')}
        </div>
        
        {/* Bottom section */}
        <div className="absolute bottom-0 left-0 w-full h-1/2">
          {renderDots(tile.bottomDots, 'bottom')}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-green-800 via-green-700 to-green-900 flex flex-col">
      {/* Header - Higgs Domino style */}
      <div className="flex justify-between items-center p-4 bg-black bg-opacity-30">
        {/* Player info */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-black bg-opacity-50 px-3 py-1 rounded-full">
            <User className="w-4 h-4 text-white" />
            <span className="text-white font-semibold">{profile.username || 'Player'}</span>
            <Badge variant="secondary">{profile.rank}</Badge>
          </div>
        </div>

        {/* Game timer and status */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-black bg-opacity-50 px-3 py-1 rounded-full">
            <Clock className="w-4 h-4 text-white" />
            <span className="text-white font-mono">{formatTime(gameTimer)}</span>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 bg-yellow-600 px-2 py-1 rounded">
              <Coins className="w-4 h-4 text-white" />
              <span className="text-white font-semibold">{profile.coins}</span>
            </div>
            <div className="flex items-center gap-1 bg-purple-600 px-2 py-1 rounded">
              <Gem className="w-4 h-4 text-white" />
              <span className="text-white font-semibold">{profile.gems}</span>
            </div>
          </div>
        </div>

        {/* Control buttons */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => endGame('quit')}
            className="bg-red-600 hover:bg-red-700 text-white border-red-500"
          >
            <Home className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="bg-gray-600 hover:bg-gray-700 text-white"
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* AI Player Info */}
      <div className="px-4 py-2 bg-black bg-opacity-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-bold">AI</span>
            </div>
            <span className="text-white">AI Opponent</span>
            <Badge variant="outline" className="text-white border-white">
              {aiTiles.length} tiles
            </Badge>
          </div>
          <div className={`text-sm font-semibold ${currentPlayer === 'ai' ? 'text-yellow-300' : 'text-gray-300'}`}>
            {currentPlayer === 'ai' ? 'AI Playing...' : 'AI Waiting'}
          </div>
        </div>
      </div>

      {/* Game Board */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="relative">
          {/* Board background */}
          <div className="bg-green-600 rounded-2xl p-8 border-4 border-yellow-500 shadow-2xl min-w-96 min-h-48">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {boardLines[0]?.tiles.map((tile, index) => (
                <div key={tile.id} className="relative">
                  {renderDominoTile(tile)}
                </div>
              ))}
            </div>
            
            {/* Play positions */}
            {selectedTile && canPlayTile(playerTiles.find(t => t.id === selectedTile)!) && (
              <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 flex gap-4">
                <Button
                  onClick={() => playTile('start')}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-full shadow-lg"
                  size="sm"
                >
                  Play Start
                </Button>
                <Button
                  onClick={() => playTile('end')}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-full shadow-lg"
                  size="sm"
                >
                  Play End
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Player Hand */}
      <div className="bg-black bg-opacity-30 p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-white font-semibold">Your Tiles ({playerTiles.length})</span>
            <div className={`text-sm font-semibold ${currentPlayer === 'player' ? 'text-yellow-300' : 'text-gray-300'}`}>
              {currentPlayer === 'player' ? 'Your Turn' : 'Wait for AI'}
            </div>
          </div>
        </div>
        
        <div className="flex gap-3 overflow-x-auto pb-2">
          {playerTiles.map((tile) => (
            <div key={tile.id} className="flex-shrink-0">
              {renderDominoTile(
                tile, 
                currentPlayer === 'player' && gameStatus === 'playing',
                selectedTile === tile.id
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Game Over Modal */}
      {gameStatus === 'ended' && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <Card className="w-96 bg-gradient-to-b from-yellow-400 to-yellow-600 text-black">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">
                {scores.player > scores.ai ? '🎉 You Won!' : '😞 You Lost!'}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <div className="text-lg font-semibold">
                Final Score: {scores.player} - {scores.ai}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white bg-opacity-50 rounded p-3">
                  <div className="text-sm">XP Earned</div>
                  <div className="font-bold text-lg">+{scores.player > scores.ai ? 50 : 25}</div>
                </div>
                <div className="bg-white bg-opacity-50 rounded p-3">
                  <div className="text-sm">Coins Earned</div>
                  <div className="font-bold text-lg">+{scores.player > scores.ai ? 100 : 50}</div>
                </div>
              </div>
              
              <Button
                onClick={() => endGame('menu')}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold"
              >
                Back to Menu
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}