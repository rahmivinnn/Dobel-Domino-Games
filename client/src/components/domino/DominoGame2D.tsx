import React, { useState, useEffect } from 'react';
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";
import { useDominoGame } from "../../lib/stores/useDominoGame";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { Coins, Gem, Trophy, Clock, User, Settings, Home, Pause, Play } from "lucide-react";
import PlayerProfile from "../ui/PlayerProfile";
import Store from "../ui/Store";
import Leaderboard from "../ui/Leaderboard";
import DailyRewards from "../ui/DailyRewards";

// Domino tile interface
interface DominoTile {
  id: string;
  leftDots: number;
  rightDots: number;
  isSelected: boolean;
  canPlay: boolean;
}

// Game state interface
interface GameState2D {
  playerTiles: DominoTile[];
  aiTiles: DominoTile[];
  boardTiles: DominoTile[];
  currentPlayer: 'player' | 'ai';
  gameEnded: boolean;
  winner: string | null;
  scores: { player: number; ai: number };
}

export default function DominoGame2D() {
  const { gameState, setGameState, gameMode } = useDominoGame();
  const { profile } = usePlayerData();
  
  // Game state
  const [game, setGame] = useState<GameState2D>({
    playerTiles: [],
    aiTiles: [],
    boardTiles: [],
    currentPlayer: 'player',
    gameEnded: false,
    winner: null,
    scores: { player: 0, ai: 0 }
  });
  
  const [selectedTile, setSelectedTile] = useState<string | null>(null);
  const [gameTime, setGameTime] = useState(0);
  const [showProfile, setShowProfile] = useState(false);
  const [showStore, setShowStore] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showRewards, setShowRewards] = useState(false);

  // Generate domino set
  const generateDominoSet = (): DominoTile[] => {
    const tiles: DominoTile[] = [];
    let id = 0;
    
    for (let i = 0; i <= 6; i++) {
      for (let j = i; j <= 6; j++) {
        tiles.push({
          id: `tile-${id++}`,
          leftDots: i,
          rightDots: j,
          isSelected: false,
          canPlay: true
        });
      }
    }
    
    return tiles.sort(() => Math.random() - 0.5);
  };

  // Initialize new game
  const startNewGame = () => {
    const allTiles = generateDominoSet();
    const playerHand = allTiles.slice(0, 7);
    const aiHand = allTiles.slice(7, 14);
    const firstBoardTile = allTiles[14];
    
    setGame({
      playerTiles: playerHand,
      aiTiles: aiHand.map(tile => ({ ...tile, leftDots: -1, rightDots: -1 })), // Hide AI tiles
      boardTiles: [firstBoardTile],
      currentPlayer: 'player',
      gameEnded: false,
      winner: null,
      scores: { player: 0, ai: 0 }
    });
    
    setSelectedTile(null);
    setGameTime(0);
  };

  // Timer effect
  useEffect(() => {
    if (gameState === 'playing' && !game.gameEnded) {
      const timer = setInterval(() => {
        setGameTime(prev => prev + 1);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [gameState, game.gameEnded]);

  // Initialize game on mount
  useEffect(() => {
    if (gameState === 'playing' && game.playerTiles.length === 0) {
      startNewGame();
    }
  }, [gameState]);

  // Handle tile selection
  const handleTileSelect = (tileId: string) => {
    if (game.currentPlayer !== 'player') return;
    setSelectedTile(selectedTile === tileId ? null : tileId);
  };

  // Handle tile play
  const handleTilePlay = (tileId: string) => {
    if (!selectedTile || game.currentPlayer !== 'player') return;
    
    setGame(prev => {
      const newPlayerTiles = prev.playerTiles.filter(t => t.id !== selectedTile);
      const playedTile = prev.playerTiles.find(t => t.id === selectedTile);
      
      if (!playedTile) return prev;
      
      const newBoardTiles = [...prev.boardTiles, playedTile];
      const gameEnded = newPlayerTiles.length === 0;
      
      return {
        ...prev,
        playerTiles: newPlayerTiles,
        boardTiles: newBoardTiles,
        currentPlayer: gameEnded ? 'player' : 'ai',
        gameEnded,
        winner: gameEnded ? 'player' : null,
        scores: gameEnded ? { ...prev.scores, player: prev.scores.player + 10 } : prev.scores
      };
    });
    
    setSelectedTile(null);
    
    // Simple AI move after delay
    if (!game.gameEnded) {
      setTimeout(() => {
        setGame(prev => {
          if (prev.currentPlayer === 'ai' && prev.aiTiles.length > 0) {
            const aiTile = prev.aiTiles[0];
            const newAiTiles = prev.aiTiles.slice(1);
            const newBoardTiles = [...prev.boardTiles, { ...aiTile, leftDots: Math.floor(Math.random() * 7), rightDots: Math.floor(Math.random() * 7) }];
            const aiGameEnded = newAiTiles.length === 0;
            
            return {
              ...prev,
              aiTiles: newAiTiles,
              boardTiles: newBoardTiles,
              currentPlayer: aiGameEnded ? 'ai' : 'player',
              gameEnded: aiGameEnded,
              winner: aiGameEnded ? 'ai' : null,
              scores: aiGameEnded ? { ...prev.scores, ai: prev.scores.ai + 10 } : prev.scores
            };
          }
          return prev;
        });
      }, 1500);
    }
  };

  // Render domino dots
  const renderDots = (count: number) => {
    if (count === -1) return <div className="w-8 h-8 bg-gray-600 rounded"></div>; // Hidden AI tile
    if (count === 0) return <div className="w-8 h-8"></div>;
    
    const dotPositions = [
      [], // 0
      [[50, 50]], // 1
      [[25, 25], [75, 75]], // 2
      [[25, 25], [50, 50], [75, 75]], // 3
      [[25, 25], [75, 25], [25, 75], [75, 75]], // 4
      [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]], // 5
      [[25, 25], [75, 25], [25, 50], [75, 50], [25, 75], [75, 75]] // 6
    ];
    
    return (
      <div className="relative w-8 h-8 bg-white border border-gray-300 rounded">
        {dotPositions[count]?.map((pos, idx) => (
          <div
            key={idx}
            className="absolute w-1.5 h-1.5 bg-black rounded-full"
            style={{ left: `${pos[0]}%`, top: `${pos[1]}%`, transform: 'translate(-50%, -50%)' }}
          />
        ))}
      </div>
    );
  };

  // Format time
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Show overlays
  if (showProfile) {
    return <PlayerProfile onClose={() => setShowProfile(false)} />;
  }
  
  if (showStore) {
    return <Store onClose={() => setShowStore(false)} />;
  }
  
  if (showLeaderboard) {
    return <Leaderboard onClose={() => setShowLeaderboard(false)} />;
  }
  
  if (showRewards) {
    return <DailyRewards onClose={() => setShowRewards(false)} />;
  }

  return (
    <div className="w-full h-screen bg-gradient-to-br from-green-800 via-green-700 to-green-900 overflow-hidden relative">
      {/* Header */}
      <div className="flex justify-between items-center p-4 bg-black/20 backdrop-blur-sm">
        {/* Left side - Player info */}
        <div className="flex items-center space-x-4">
          <Button
            onClick={() => setShowProfile(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2"
          >
            <User className="w-4 h-4 mr-2" />
            {profile.username}
          </Button>
          
          <div className="flex items-center space-x-2 bg-yellow-600/90 px-3 py-1 rounded-lg">
            <Coins className="w-4 h-4 text-white" />
            <span className="text-white font-bold">{profile.coins.toLocaleString()}</span>
          </div>
          
          <div className="flex items-center space-x-2 bg-purple-600/90 px-3 py-1 rounded-lg">
            <Gem className="w-4 h-4 text-white" />
            <span className="text-white font-bold">{profile.gems}</span>
          </div>
        </div>

        {/* Center - Game info */}
        <div className="flex items-center space-x-4">
          <Badge variant="outline" className="bg-white/10 text-white border-white/30">
            {gameMode === 'casual' ? 'Casual' : 'Ranked'} Mode
          </Badge>
          
          <div className="flex items-center space-x-2 bg-black/30 px-3 py-1 rounded-lg">
            <Clock className="w-4 h-4 text-white" />
            <span className="text-white font-mono">{formatTime(gameTime)}</span>
          </div>
          
          <div className="text-white font-bold">
            Turn: {game.currentPlayer === 'player' ? 'You' : 'AI'}
          </div>
        </div>

        {/* Right side - Controls */}
        <div className="flex items-center space-x-2">
          <Button
            onClick={() => setShowRewards(true)}
            className="bg-orange-600 hover:bg-orange-700 text-white"
            size="sm"
          >
            <Trophy className="w-4 h-4" />
          </Button>
          
          <Button
            onClick={() => setShowLeaderboard(true)}
            className="bg-red-600 hover:bg-red-700 text-white"
            size="sm"
          >
            <Trophy className="w-4 h-4" />
          </Button>
          
          <Button
            onClick={() => setShowStore(true)}
            className="bg-green-600 hover:bg-green-700 text-white"
            size="sm"
          >
            <Coins className="w-4 h-4" />
          </Button>
          
          <Button
            onClick={() => setGameState('menu')}
            className="bg-gray-600 hover:bg-gray-700 text-white"
            size="sm"
          >
            <Home className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Main game area */}
      <div className="flex-1 p-4 space-y-4">
        {/* AI tiles area */}
        <div className="text-center">
          <div className="text-white mb-2">AI Player ({game.aiTiles.length} tiles)</div>
          <div className="flex justify-center space-x-1">
            {game.aiTiles.slice(0, 7).map((tile) => (
              <Card key={tile.id} className="w-16 h-24 bg-red-800/80 border-red-600">
                <CardContent className="p-1 flex flex-col justify-between h-full">
                  {renderDots(tile.leftDots)}
                  <div className="border-t border-red-600 my-1"></div>
                  {renderDots(tile.rightDots)}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Board area */}
        <div className="flex-1 bg-green-600/30 backdrop-blur-sm rounded-lg border-2 border-green-400/50 p-4 min-h-[200px]">
          <div className="text-white text-center mb-4">Game Board</div>
          <div className="flex flex-wrap justify-center gap-2">
            {game.boardTiles.map((tile) => (
              <Card key={tile.id} className="w-16 h-24 bg-white border-2 border-gray-300">
                <CardContent className="p-1 flex flex-col justify-between h-full">
                  {renderDots(tile.leftDots)}
                  <div className="border-t border-gray-400 my-1"></div>
                  {renderDots(tile.rightDots)}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Player tiles area */}
        <div className="text-center">
          <div className="text-white mb-2">Your Tiles ({game.playerTiles.length})</div>
          <div className="flex justify-center space-x-1">
            {game.playerTiles.map((tile) => (
              <Card 
                key={tile.id} 
                className={`w-16 h-24 cursor-pointer transition-all ${
                  selectedTile === tile.id 
                    ? 'bg-blue-200 border-blue-500 transform -translate-y-2 shadow-lg' 
                    : 'bg-white border-gray-300 hover:bg-gray-100'
                }`}
                onClick={() => handleTileSelect(tile.id)}
              >
                <CardContent className="p-1 flex flex-col justify-between h-full">
                  {renderDots(tile.leftDots)}
                  <div className="border-t border-gray-400 my-1"></div>
                  {renderDots(tile.rightDots)}
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* Play button */}
          {selectedTile && game.currentPlayer === 'player' && (
            <div className="mt-4">
              <Button
                onClick={() => handleTilePlay(selectedTile)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2"
              >
                Play Selected Tile
              </Button>
            </div>
          )}
        </div>

        {/* Game over modal */}
        {game.gameEnded && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
            <Card className="w-96 bg-white">
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold mb-4">
                  {game.winner === 'player' ? '🎉 You Won!' : '😞 AI Won!'}
                </div>
                
                <div className="mb-4">
                  <div>Player: {game.scores.player} points</div>
                  <div>AI: {game.scores.ai} points</div>
                </div>
                
                <div className="space-x-2">
                  <Button
                    onClick={startNewGame}
                    className="bg-green-600 hover:bg-green-700 text-white"
                  >
                    Play Again
                  </Button>
                  
                  <Button
                    onClick={() => setGameState('menu')}
                    className="bg-gray-600 hover:bg-gray-700 text-white"
                  >
                    Main Menu
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}