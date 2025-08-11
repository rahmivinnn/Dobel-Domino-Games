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
        backgroundImage: 'url(/images/village-background.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Dark overlay for better text visibility */}
      <div className="absolute inset-0 bg-black/30"></div>
      {/* Header */}
      <div className="relative flex justify-between items-center p-4 bg-black/40 backdrop-blur-md border-b border-white/20">
        {/* Left side - Player info */}
        <div className="flex items-center space-x-4">
          <Button
            onClick={() => setShowProfile(true)}
            className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white px-4 py-2 rounded-full shadow-lg border-2 border-white/30 flex items-center"
          >
            <div 
              className="w-8 h-8 mr-2 rounded-full bg-cover bg-center border-2 border-white/50"
              style={{
                backgroundImage: 'url(/images/character-avatar.png)'
              }}
            ></div>
            <span className="font-bold">{profile.username}</span>
          </Button>
          
          <div className="flex items-center space-x-2 bg-gradient-to-r from-yellow-500 to-yellow-600 px-4 py-2 rounded-full shadow-lg border-2 border-white/30">
            <Coins className="w-5 h-5 text-white drop-shadow-md" />
            <span className="text-white font-bold text-lg drop-shadow-md">{profile.coins.toLocaleString()}</span>
          </div>
          
          <div className="flex items-center space-x-2 bg-gradient-to-r from-purple-500 to-pink-600 px-4 py-2 rounded-full shadow-lg border-2 border-white/30">
            <Gem className="w-5 h-5 text-white drop-shadow-md" />
            <span className="text-white font-bold text-lg drop-shadow-md">{profile.gems}</span>
          </div>
        </div>

        {/* Center - Game info */}
        <div className="flex items-center space-x-4">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 rounded-full shadow-lg border-2 border-white/30">
            <span className="text-white font-bold drop-shadow-md">
              {gameMode === 'casual' ? '🎮 Casual' : '🏆 Ranked'} Mode
            </span>
          </div>
          
          <div className="flex items-center space-x-2 bg-black/50 px-4 py-2 rounded-full shadow-lg border-2 border-white/20">
            <Clock className="w-5 h-5 text-white drop-shadow-md" />
            <span className="text-white font-mono text-lg drop-shadow-md">{formatTime(gameTime)}</span>
          </div>
          
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-4 py-2 rounded-full shadow-lg border-2 border-white/30">
            <span className="text-white font-bold drop-shadow-md">
              Turn: {game.currentPlayer === 'player' ? '👤 You' : '🤖 AI'}
            </span>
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

        {/* Game instructions */}
        <div className="text-center">
          <div className="bg-gradient-to-r from-indigo-600/80 to-purple-600/80 backdrop-blur-md rounded-2xl px-6 py-3 inline-block shadow-2xl border-2 border-white/30">
            <span className="text-white font-bold text-lg drop-shadow-lg">💡 {gameMessage}</span>
          </div>
        </div>

        {/* Board area */}
        <div className="flex-1 bg-gradient-to-br from-amber-200/20 to-yellow-300/20 backdrop-blur-md rounded-2xl border-4 border-yellow-400/50 p-6 min-h-[200px] shadow-2xl">
          <div className="text-white text-xl font-bold text-center mb-6 drop-shadow-lg bg-amber-600/80 inline-block px-6 py-2 rounded-full mx-auto">
            🎯 Game Board - Played Tiles ({game.boardTiles.length})
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {game.boardTiles.length === 0 ? (
              <div className="text-white/90 text-center py-12 bg-amber-500/20 rounded-xl border-2 border-dashed border-yellow-400/60">
                <div className="text-4xl mb-4 animate-bounce">👈</div>
                <div className="text-xl font-bold drop-shadow-lg">Belum ada kartu yang dimainkan!</div>
                <div className="text-lg drop-shadow-md mb-4">KLIK kartu di bawah, lalu KLIK tombol hijau!</div>
                <div className="text-base text-yellow-200 animate-pulse">⬇️ Lihat tangan Anda di bawah ⬇️</div>
              </div>
            ) : (
              game.boardTiles.map((tile, index) => (
                <Card key={tile.id} className="w-16 h-24 bg-gradient-to-b from-white to-gray-100 border-3 border-amber-400 shadow-xl relative transform hover:scale-110 transition-transform">
                  <CardContent className="p-1 flex flex-col justify-between h-full">
                    {renderDots(tile.leftDots)}
                    <div className="border-t-2 border-amber-400 my-1"></div>
                    {renderDots(tile.rightDots)}
                  </CardContent>
                  <div className="absolute -top-3 -right-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm rounded-full w-7 h-7 flex items-center justify-center font-bold shadow-lg border-2 border-white">
                    {index + 1}
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>

        {/* Player tiles area */}
        <div className="text-center">
          <div className="text-white text-xl font-bold drop-shadow-lg mb-3 bg-black/40 inline-block px-4 py-1 rounded-full">
            👤 Your Tiles ({game.playerTiles.length})
          </div>
          
          {/* Step indicator */}
          {!selectedTile && game.currentPlayer === 'player' && (
            <div className="mb-4">
              <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black px-6 py-3 rounded-full font-bold text-lg animate-pulse shadow-lg">
                LANGKAH 1: KLIK KARTU DI BAWAH! 👇
              </div>
            </div>
          )}
          
          {selectedTile && game.currentPlayer === 'player' && (
            <div className="mb-4">
              <div className="bg-gradient-to-r from-green-400 to-emerald-500 text-white px-6 py-3 rounded-full font-bold text-lg animate-pulse shadow-lg">
                LANGKAH 2: KLIK TOMBOL HIJAU DI BAWAH! ⬇️
              </div>
            </div>
          )}
          <div className="flex justify-center space-x-1">
            {game.playerTiles.map((tile) => (
              <Card 
                key={tile.id} 
                className={`w-16 h-24 cursor-pointer transition-all duration-300 ${
                  selectedTile === tile.id 
                    ? 'bg-gradient-to-b from-blue-300 to-blue-400 border-4 border-blue-600 transform -translate-y-6 shadow-2xl scale-125 ring-4 ring-yellow-400/80 animate-pulse' 
                    : game.currentPlayer === 'player' 
                      ? 'bg-gradient-to-b from-white to-gray-100 border-3 border-yellow-400 hover:bg-gradient-to-b hover:from-yellow-100 hover:to-yellow-200 hover:border-yellow-500 hover:shadow-2xl hover:scale-110 animate-pulse ring-2 ring-yellow-400/30' 
                      : 'bg-gradient-to-b from-white to-gray-100 border-2 border-gray-400 opacity-70'
                }`}
                onClick={() => handleTileSelect(tile.id)}
              >
                <CardContent className="p-1 flex flex-col justify-between h-full">
                  {renderDots(tile.leftDots)}
                  <div className={`border-t-2 my-1 ${selectedTile === tile.id ? 'border-blue-600' : 'border-green-400'}`}></div>
                  {renderDots(tile.rightDots)}
                </CardContent>
                {selectedTile === tile.id && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-yellow-400 text-black text-sm px-3 py-1 rounded-full font-bold animate-bounce shadow-lg">
                    DIPILIH ✓
                  </div>
                )}
              </Card>
            ))}
          </div>
          
          {/* Play button */}
          <div className="mt-6">
            {selectedTile && game.currentPlayer === 'player' ? (
              <Button
                onClick={() => handleTilePlay(selectedTile)}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-10 py-4 text-xl font-bold animate-pulse shadow-2xl border-4 border-white/30 rounded-2xl transform hover:scale-105 transition-all"
              >
                🚀 PLAY SELECTED TILE
              </Button>
            ) : game.currentPlayer === 'player' ? (
              <div className="text-center">
                <div className="text-white text-lg mb-3 animate-pulse">⬇️ KLIK KARTU DULU ⬇️</div>
                <Button
                  disabled
                  className="bg-gradient-to-r from-gray-500 to-gray-600 text-white px-10 py-4 text-xl cursor-not-allowed shadow-xl border-4 border-white/20 rounded-2xl opacity-70"
                >
                  ⚠️ Pilih kartu dulu
                </Button>
              </div>
            ) : (
              <Button
                disabled
                className="bg-gradient-to-r from-red-500 to-red-600 text-white px-10 py-4 text-xl cursor-not-allowed shadow-xl border-4 border-white/20 rounded-2xl opacity-70 animate-pulse"
              >
                🤖 AI's turn...
              </Button>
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