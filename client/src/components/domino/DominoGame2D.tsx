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
  const [showTutorial, setShowTutorial] = useState(false);
  const [gameMessage, setGameMessage] = useState<string>('KLIK kartu domino di tangan Anda untuk memilih!');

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
    setGameMessage('Game dimulai! KLIK kartu di tangan Anda, lalu KLIK tombol "PLAY SELECTED TILE"');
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
      // Show tutorial for new players
      setShowTutorial(true);
    }
  }, [gameState]);

  // Handle tile selection
  const handleTileSelect = (tileId: string) => {
    if (game.currentPlayer !== 'player') {
      setGameMessage("Tunggu giliran AI selesai!");
      return;
    }
    
    if (selectedTile === tileId) {
      setSelectedTile(null);
      setGameMessage('KLIK kartu domino di tangan Anda untuk memilih!');
    } else {
      setSelectedTile(tileId);
      setGameMessage('Kartu dipilih! Sekarang KLIK tombol hijau "PLAY SELECTED TILE" untuk memainkannya!');
    }
  };

  // Handle tile play
  const handleTilePlay = (tileId: string) => {
    if (!selectedTile || game.currentPlayer !== 'player') return;
    
    setGameMessage('Anda memainkan kartu! AI sedang berpikir...');
    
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
            
            setGameMessage(aiGameEnded ? 'AI menghabiskan semua kartu!' : 'Giliran Anda! KLIK kartu untuk memilih.');
            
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

  // Tutorial modal
  const TutorialModal = () => (
    <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50">
      <Card className="w-[600px] max-h-[80vh] overflow-y-auto bg-white">
        <CardContent className="p-6">
          <h2 className="text-2xl font-bold mb-4 text-center">How to Play Domino</h2>
          
          <div className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-bold text-lg mb-2 text-blue-800">🎯 Tujuan Permainan:</h3>
              <p className="text-blue-700">Habiskan semua kartu domino Anda sebelum AI!</p>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-bold text-lg mb-2 text-green-800">🎮 Cara Bermain:</h3>
              <ol className="list-decimal list-inside space-y-2 text-green-700">
                <li><strong>KLIK</strong> kartu domino di tangan Anda (baris bawah)</li>
                <li>Kartu akan <strong>NAIK</strong> dan berubah warna <strong>BIRU</strong></li>
                <li><strong>KLIK</strong> tombol hijau <strong>"PLAY SELECTED TILE"</strong></li>
                <li>AI akan bermain otomatis setelah Anda</li>
                <li>Ulangi sampai ada yang habis kartunya</li>
              </ol>
            </div>
            
            <div className="bg-yellow-50 p-4 rounded-lg">
              <h3 className="font-bold text-lg mb-2 text-yellow-800">⚠️ Penting:</h3>
              <p className="text-yellow-700">Pastikan Anda <strong>KLIK 2 KALI</strong>:</p>
              <p className="text-yellow-700">1. Klik kartu untuk pilih</p>
              <p className="text-yellow-700">2. Klik tombol untuk mainkan</p>
            </div>
            
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-bold text-lg mb-2 text-purple-800">🏆 Menang:</h3>
              <p className="text-purple-700">Yang pertama habis kartu menang! Dapat XP dan koin.</p>
            </div>
          </div>
          
          <div className="mt-6 text-center">
            <Button
              onClick={() => setShowTutorial(false)}
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg font-bold"
            >
              Paham! Mari Bermain!
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div 
      className="w-full h-screen overflow-hidden relative"
      style={{
        backgroundImage: `
          linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(147, 51, 234, 0.1) 100%),
          url(/images/village-background.png)
        `,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Unity-style gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/20 via-purple-900/20 to-pink-900/20"></div>
      <div className="absolute inset-0 bg-black/20"></div>
      {/* Unity-style Header */}
      <div className="relative flex justify-between items-center p-6 bg-gradient-to-r from-slate-900/80 via-blue-900/80 to-purple-900/80 backdrop-blur-xl border-b-2 border-gradient-to-r from-blue-400 to-purple-400 shadow-2xl">
        {/* Left side - Unity-style Player info */}
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Button
              onClick={() => setShowProfile(true)}
              className="bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 text-white px-6 py-3 rounded-2xl shadow-2xl border border-white/20 flex items-center backdrop-blur-sm transition-all duration-300 hover:scale-105"
            >
              <div 
                className="w-10 h-10 mr-3 rounded-full bg-cover bg-center border-2 border-white shadow-lg"
                style={{
                  backgroundImage: 'url(/images/character-avatar.png)'
                }}
              ></div>
              <span className="font-bold text-lg">{profile.username}</span>
            </Button>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white animate-pulse"></div>
          </div>
          
          <div className="relative group">
            <div className="flex items-center space-x-3 bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-500 px-5 py-3 rounded-2xl shadow-2xl border border-yellow-300/50 transition-all duration-300 hover:scale-105">
              <div className="relative">
                <Coins className="w-6 h-6 text-white drop-shadow-lg" />
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full animate-ping"></div>
              </div>
              <span className="text-white font-black text-xl drop-shadow-lg tracking-wider">{profile.coins.toLocaleString()}</span>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/20 to-orange-400/20 rounded-2xl animate-pulse"></div>
          </div>
          
          <div className="relative group">
            <div className="flex items-center space-x-3 bg-gradient-to-br from-purple-500 via-pink-500 to-violet-600 px-5 py-3 rounded-2xl shadow-2xl border border-purple-300/50 transition-all duration-300 hover:scale-105">
              <div className="relative">
                <Gem className="w-6 h-6 text-white drop-shadow-lg" />
                <div className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full animate-ping"></div>
              </div>
              <span className="text-white font-black text-xl drop-shadow-lg tracking-wider">{profile.gems}</span>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-2xl animate-pulse"></div>
          </div>
        </div>

        {/* Center - Unity-style Game info */}
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-600 px-6 py-3 rounded-2xl shadow-2xl border border-blue-300/30 backdrop-blur-sm">
              <span className="text-white font-black text-lg drop-shadow-lg tracking-wide">
                {gameMode === 'casual' ? '🎮 CASUAL' : '🏆 RANKED'}
              </span>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-2xl animate-pulse"></div>
          </div>
          
          <div className="relative">
            <div className="flex items-center space-x-3 bg-gradient-to-br from-slate-800 via-gray-800 to-slate-900 px-5 py-3 rounded-2xl shadow-2xl border border-gray-600/50">
              <Clock className="w-6 h-6 text-cyan-400 drop-shadow-lg animate-pulse" />
              <span className="text-cyan-100 font-mono text-xl font-bold drop-shadow-lg tracking-wider">{formatTime(gameTime)}</span>
            </div>
          </div>
          
          <div className="relative">
            <div className={`px-6 py-3 rounded-2xl shadow-2xl border transition-all duration-500 ${
              game.currentPlayer === 'player' 
                ? 'bg-gradient-to-br from-green-500 via-emerald-500 to-teal-600 border-green-300/50 animate-pulse' 
                : 'bg-gradient-to-br from-red-500 via-orange-500 to-yellow-600 border-red-300/50'
            }`}>
              <span className="text-white font-black text-lg drop-shadow-lg tracking-wide">
                {game.currentPlayer === 'player' ? '👤 YOUR TURN' : '🤖 AI TURN'}
              </span>
            </div>
          </div>
        </div>

        {/* Right side - Controls */}
        <div className="flex items-center space-x-2">
          <Button
            onClick={() => setShowTutorial(true)}
            className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white px-3 py-2 rounded-full shadow-lg border-2 border-white/30"
            size="sm"
          >
            ❓ Help
          </Button>
          
          <Button
            onClick={() => setShowRewards(true)}
            className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white p-2 rounded-full shadow-lg border-2 border-white/30"
            size="sm"
          >
            <Trophy className="w-4 h-4" />
          </Button>
          
          <Button
            onClick={() => setShowLeaderboard(true)}
            className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white p-2 rounded-full shadow-lg border-2 border-white/30"
            size="sm"
          >
            🏆
          </Button>
          
          <Button
            onClick={() => setShowStore(true)}
            className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white p-2 rounded-full shadow-lg border-2 border-white/30"
            size="sm"
          >
            <Coins className="w-4 h-4" />
          </Button>
          
          <Button
            onClick={() => setGameState('menu')}
            className="bg-gradient-to-r from-gray-600 to-slate-600 hover:from-gray-700 hover:to-slate-700 text-white p-2 rounded-full shadow-lg border-2 border-white/30"
            size="sm"
          >
            <Home className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Main game area */}
      <div className="relative flex-1 p-4 space-y-4">
        {/* AI tiles area */}
        <div className="text-center">
          <div className="text-white text-xl font-bold drop-shadow-lg mb-3 bg-black/40 inline-block px-4 py-1 rounded-full">
            🤖 AI Player ({game.aiTiles.length} tiles)
          </div>
          <div className="flex justify-center space-x-1">
            {game.aiTiles.slice(0, 7).map((tile) => (
              <Card key={tile.id} className="w-16 h-24 bg-gradient-to-b from-red-800 to-red-900 border-2 border-red-400 shadow-xl transform hover:scale-105 transition-transform">
                <CardContent className="p-1 flex flex-col justify-between h-full">
                  {renderDots(tile.leftDots)}
                  <div className="border-t border-red-400 my-1"></div>
                  {renderDots(tile.rightDots)}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Unity-style Game instructions */}
        <div className="text-center relative">
          <div className="relative inline-block">
            <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 backdrop-blur-xl rounded-3xl px-8 py-4 shadow-2xl border-2 border-white/20">
              <div className="flex items-center justify-center space-x-3">
                <div className="w-3 h-3 bg-yellow-400 rounded-full animate-ping"></div>
                <span className="text-white font-black text-xl drop-shadow-2xl tracking-wide">{gameMessage}</span>
                <div className="w-3 h-3 bg-yellow-400 rounded-full animate-ping"></div>
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-purple-400/30 to-pink-400/30 rounded-3xl animate-pulse blur-sm"></div>
          </div>
        </div>

        {/* Unity-style Board area */}
        <div className="flex-1 relative">
          <div className="bg-gradient-to-br from-slate-800/40 via-blue-900/40 to-purple-900/40 backdrop-blur-xl rounded-3xl border-2 border-gradient-to-r from-blue-400/50 to-purple-400/50 p-8 min-h-[250px] shadow-2xl relative overflow-hidden">
            {/* Animated background effects */}
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-purple-600/10 to-pink-600/10 animate-pulse"></div>
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.1),transparent_50%)] animate-pulse"></div>
            
            <div className="relative">
              <div className="text-center mb-8">
                <div className="inline-block relative">
                  <div className="bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 px-8 py-4 rounded-2xl shadow-2xl border-2 border-yellow-300/50">
                    <span className="text-white font-black text-2xl drop-shadow-2xl tracking-wider">
                      🎯 GAME BOARD ({game.boardTiles.length})
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/20 to-orange-400/20 rounded-2xl animate-pulse blur-sm"></div>
                </div>
              </div>
          <div className="flex flex-wrap justify-center gap-2">
            {game.boardTiles.length === 0 ? (
              <div className="relative">
                <div className="bg-gradient-to-br from-amber-600/30 via-orange-600/30 to-red-600/30 backdrop-blur-md rounded-3xl border-3 border-dashed border-yellow-400/80 p-12 text-center">
                  <div className="text-8xl mb-6 animate-bounce filter drop-shadow-2xl">🎮</div>
                  <div className="text-white text-3xl font-black mb-4 drop-shadow-2xl tracking-wide">BOARD KOSONG!</div>
                  <div className="text-yellow-200 text-2xl font-bold mb-6 drop-shadow-lg">Mainkan kartu pertama Anda!</div>
                  <div className="flex justify-center items-center space-x-4 text-yellow-300 text-xl font-bold animate-pulse">
                    <div className="text-4xl animate-bounce">⬇️</div>
                    <span>PILIH KARTU DI BAWAH</span>
                    <div className="text-4xl animate-bounce">⬇️</div>
                  </div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/10 to-orange-400/10 rounded-3xl animate-pulse blur-lg"></div>
              </div>
            ) : (
              game.boardTiles.map((tile, index) => (
                <div key={tile.id} className="relative group">
                  <Card className="w-20 h-28 bg-gradient-to-br from-white via-gray-50 to-gray-100 border-3 border-amber-400 shadow-2xl relative transform transition-all duration-300 hover:scale-125 hover:rotate-3 hover:shadow-3xl">
                    <CardContent className="p-2 flex flex-col justify-between h-full">
                      <div className="flex-1 flex items-center justify-center">
                        {renderDots(tile.leftDots)}
                      </div>
                      <div className="border-t-3 border-gradient-to-r from-amber-400 to-orange-400 my-2"></div>
                      <div className="flex-1 flex items-center justify-center">
                        {renderDots(tile.rightDots)}
                      </div>
                    </CardContent>
                    
                    {/* Unity-style number badge */}
                    <div className="absolute -top-4 -right-4 bg-gradient-to-br from-blue-500 via-blue-600 to-purple-600 text-white text-lg rounded-full w-10 h-10 flex items-center justify-center font-black shadow-2xl border-3 border-white transform rotate-12 animate-pulse">
                      {index + 1}
                    </div>
                    
                    {/* Glow effect */}
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/20 to-orange-400/20 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-sm"></div>
                  </Card>
                </div>
              ))
            )}
            </div>
            </div>
          </div>
        </div>

        {/* Unity-style Player tiles area */}
        <div className="text-center relative">
          <div className="relative mb-6">
            <div className="bg-gradient-to-br from-green-600 via-emerald-600 to-teal-600 px-8 py-4 rounded-2xl shadow-2xl border-2 border-green-300/50 inline-block">
              <span className="text-white font-black text-2xl drop-shadow-2xl tracking-wider">
                👤 YOUR TILES ({game.playerTiles.length})
              </span>
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-green-400/20 to-teal-400/20 rounded-2xl animate-pulse blur-sm"></div>
          </div>
          
          {/* Unity-style Step indicators */}
          {!selectedTile && game.currentPlayer === 'player' && (
            <div className="mb-6">
              <div className="relative inline-block">
                <div className="bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 text-white px-8 py-4 rounded-3xl font-black text-2xl animate-pulse shadow-2xl border-2 border-yellow-300/50">
                  <div className="flex items-center space-x-4">
                    <div className="text-3xl animate-bounce">👆</div>
                    <span>STEP 1: CLICK CARD BELOW!</span>
                    <div className="text-3xl animate-bounce">👇</div>
                  </div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/30 to-red-400/30 rounded-3xl animate-pulse blur-lg"></div>
              </div>
            </div>
          )}
          
          {selectedTile && game.currentPlayer === 'player' && (
            <div className="mb-6">
              <div className="relative inline-block">
                <div className="bg-gradient-to-br from-green-400 via-emerald-500 to-teal-600 text-white px-8 py-4 rounded-3xl font-black text-2xl animate-pulse shadow-2xl border-2 border-green-300/50">
                  <div className="flex items-center space-x-4">
                    <div className="text-3xl animate-bounce">🚀</div>
                    <span>STEP 2: CLICK GREEN BUTTON!</span>
                    <div className="text-3xl animate-bounce">⬇️</div>
                  </div>
                </div>
                <div className="absolute inset-0 bg-gradient-to-br from-green-400/30 to-teal-400/30 rounded-3xl animate-pulse blur-lg"></div>
              </div>
            </div>
          )}
          <div className="flex justify-center space-x-2 mb-8">
            {game.playerTiles.map((tile) => (
              <div key={tile.id} className="relative group">
                <Card 
                  className={`w-20 h-28 cursor-pointer transition-all duration-500 transform ${
                    selectedTile === tile.id 
                      ? 'bg-gradient-to-br from-cyan-300 via-blue-400 to-indigo-500 border-4 border-cyan-400 -translate-y-8 shadow-2xl scale-125 ring-4 ring-cyan-400/60 animate-pulse' 
                      : game.currentPlayer === 'player' 
                        ? 'bg-gradient-to-br from-white via-gray-50 to-gray-100 border-3 border-yellow-400 hover:border-yellow-500 hover:shadow-2xl hover:scale-110 hover:-translate-y-2 animate-pulse ring-2 ring-yellow-400/40' 
                        : 'bg-gradient-to-br from-gray-200 to-gray-300 border-2 border-gray-400 opacity-50'
                  }`}
                  onClick={() => handleTileSelect(tile.id)}
                >
                  <CardContent className="p-2 flex flex-col justify-between h-full relative">
                    <div className="flex-1 flex items-center justify-center">
                      {renderDots(tile.leftDots)}
                    </div>
                    <div className={`border-t-3 my-2 ${
                      selectedTile === tile.id 
                        ? 'border-cyan-500' 
                        : 'border-gradient-to-r from-yellow-400 to-orange-400'
                    }`}></div>
                    <div className="flex-1 flex items-center justify-center">
                      {renderDots(tile.rightDots)}
                    </div>
                    
                    {/* Glow effect for player tiles */}
                    <div className={`absolute inset-0 rounded-lg transition-opacity duration-300 ${
                      selectedTile === tile.id 
                        ? 'bg-gradient-to-br from-cyan-400/30 to-blue-400/30 opacity-100 blur-sm animate-pulse'
                        : 'bg-gradient-to-br from-yellow-400/20 to-orange-400/20 opacity-0 group-hover:opacity-100 blur-sm'
                    }`}></div>
                  </CardContent>
                  
                  {selectedTile === tile.id && (
                    <>
                      <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 text-white text-sm px-4 py-2 rounded-2xl font-black animate-bounce shadow-2xl border-2 border-white">
                        ✓ SELECTED
                      </div>
                      <div className="absolute inset-0 border-4 border-cyan-400 rounded-lg animate-pulse"></div>
                    </>
                  )}
                  
                  {/* Click indicator for unselected tiles */}
                  {!selectedTile && game.currentPlayer === 'player' && (
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-black text-xs px-2 py-1 rounded-full font-bold animate-bounce">
                      CLICK
                    </div>
                  )}
                </Card>
              </div>
            ))}
          </div>
          
          {/* Unity-style Play button */}
          <div className="relative">
            {selectedTile && game.currentPlayer === 'player' ? (
              <div className="relative inline-block">
                <Button
                  onClick={() => handleTilePlay(selectedTile)}
                  className="bg-gradient-to-br from-green-400 via-emerald-500 to-teal-600 hover:from-green-500 hover:via-emerald-600 hover:to-teal-700 text-white px-12 py-6 text-2xl font-black rounded-3xl shadow-2xl border-4 border-green-300/50 transform hover:scale-110 transition-all duration-300 animate-pulse"
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-3xl animate-bounce">🚀</div>
                    <span>PLAY SELECTED TILE</span>
                    <div className="text-3xl animate-bounce">⚡</div>
                  </div>
                </Button>
                <div className="absolute inset-0 bg-gradient-to-br from-green-400/40 to-teal-400/40 rounded-3xl animate-pulse blur-lg"></div>
              </div>
            ) : game.currentPlayer === 'player' ? (
              <div className="text-center">
                <div className="mb-4">
                  <div className="text-yellow-300 text-2xl font-black mb-3 animate-pulse drop-shadow-2xl">
                    ⚠️ SELECT A CARD FIRST ⚠️
                  </div>
                </div>
                <div className="relative inline-block">
                  <Button
                    disabled
                    className="bg-gradient-to-br from-gray-600 via-slate-600 to-gray-700 text-white px-12 py-6 text-2xl font-black cursor-not-allowed rounded-3xl shadow-2xl border-4 border-gray-500/50 opacity-60"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="text-3xl">❌</div>
                      <span>SELECT CARD FIRST</span>
                      <div className="text-3xl">❌</div>
                    </div>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="relative inline-block">
                <Button
                  disabled
                  className="bg-gradient-to-br from-red-500 via-orange-500 to-yellow-600 text-white px-12 py-6 text-2xl font-black cursor-not-allowed rounded-3xl shadow-2xl border-4 border-red-400/50 animate-pulse"
                >
                  <div className="flex items-center space-x-4">
                    <div className="text-3xl animate-spin">⚙️</div>
                    <span>AI THINKING...</span>
                    <div className="text-3xl animate-spin">🤖</div>
                  </div>
                </Button>
                <div className="absolute inset-0 bg-gradient-to-br from-red-400/30 to-yellow-400/30 rounded-3xl animate-pulse blur-lg"></div>
              </div>
            )}
          </div>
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

        {/* Tutorial overlay */}
        {showTutorial && <TutorialModal />}
      </div>
    </div>
  );
}