import { useState, useEffect } from 'react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { useDominoGame } from '../../lib/stores/useDominoGame';
import { usePlayerData } from '../../lib/stores/usePlayerData';
import { Clock, Home, Pause, Coins, Gem } from 'lucide-react';
import PlayerProfile from '../ui/PlayerProfile';

// Mock domino game data structure
const mockGame = {
  currentPlayer: 'player' as 'player' | 'ai',
  playerTiles: [
    { id: '1', leftDots: 6, rightDots: 4 },
    { id: '2', leftDots: 3, rightDots: 2 },
    { id: '3', leftDots: 1, rightDots: 5 },
    { id: '4', leftDots: 2, rightDots: 2 },
    { id: '5', leftDots: 4, rightDots: 1 },
    { id: '6', leftDots: 6, rightDots: 3 },
    { id: '7', leftDots: 0, rightDots: 2 }
  ],
  aiTiles: [
    { id: 'ai1', leftDots: 0, rightDots: 0 },
    { id: 'ai2', leftDots: 0, rightDots: 0 },
    { id: 'ai3', leftDots: 0, rightDots: 0 },
    { id: 'ai4', leftDots: 0, rightDots: 0 },
    { id: 'ai5', leftDots: 0, rightDots: 0 }
  ],
  boardTiles: [
    { id: 'board1', leftDots: 5, rightDots: 3 },
    { id: 'board2', leftDots: 3, rightDots: 1 }
  ],
  gameEnded: false,
  winner: null,
  scores: { player: 0, ai: 0 }
};

export default function DominoGame2D() {
  const { gameState, gameMode, setGameState } = useDominoGame();
  const { profile } = usePlayerData();
  const [selectedTile, setSelectedTile] = useState<string | null>(null);
  const [showProfile, setShowProfile] = useState(false);
  const [showPauseMenu, setShowPauseMenu] = useState(false);
  const [gameTime, setGameTime] = useState(0);

  // Game timer
  useEffect(() => {
    const timer = setInterval(() => {
      setGameTime(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const selectTile = (tileId: string) => {
    setSelectedTile(selectedTile === tileId ? null : tileId);
  };

  const handlePlayTile = () => {
    if (selectedTile) {
      // Play selected tile
      setSelectedTile(null);
    }
  };

  const handleDrawTile = () => {
    // Draw a new tile from deck
    console.log('Drawing tile...');
  };

  const renderDots = (count: number) => {
    if (count === 0) return <div className="w-4 h-4"></div>;
    
    const dots = [];
    for (let i = 0; i < count; i++) {
      dots.push(
        <div key={i} className="w-1.5 h-1.5 bg-gray-800 rounded-full"></div>
      );
    }
    
    return (
      <div className="flex flex-wrap justify-center gap-1 max-w-[40px]">
        {dots}
      </div>
    );
  };

  const canDraw = mockGame.playerTiles.length < 10;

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
      {/* Professional Unity-style overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/40"></div>

      {/* Profile Modal */}
      {showProfile && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <PlayerProfile onClose={() => setShowProfile(false)} />
        </div>
      )}

      {/* Professional Game Header */}
      <div className="relative flex justify-between items-center p-4 bg-black/60 backdrop-blur-md border-b-2 border-white/20 shadow-xl">
        
        {/* Left side - Clean Player info */}
        <div className="flex items-center space-x-3">
          <Button
            onClick={() => setShowProfile(true)}
            className="bg-gradient-to-r from-amber-700 to-amber-800 hover:from-amber-800 hover:to-amber-900 text-white px-4 py-2 rounded-xl shadow-lg border-2 border-amber-600/50 flex items-center transition-all duration-200 hover:scale-105"
          >
            <div 
              className="w-10 h-10 mr-3 rounded-lg bg-cover bg-center border-2 border-white/80 shadow-md"
              style={{
                backgroundImage: 'url(/images/character-avatar.png)'
              }}
            ></div>
            <div className="text-left">
              <div className="font-bold text-sm">{profile.username}</div>
              <div className="text-xs opacity-80">Level {profile.level}</div>
            </div>
          </Button>
          
          <Card className="bg-gradient-to-r from-amber-600 to-amber-700 border-2 border-amber-400/50 px-3 py-2 shadow-lg">
            <div className="flex items-center space-x-2 text-white">
              <Coins className="w-4 h-4" />
              <span className="font-bold text-sm">{profile.coins.toLocaleString()}</span>
            </div>
          </Card>
          
          <Card className="bg-gradient-to-r from-orange-600 to-orange-700 border-2 border-orange-400/50 px-3 py-2 shadow-lg">
            <div className="flex items-center space-x-2 text-white">
              <Gem className="w-4 h-4" />
              <span className="font-bold text-sm">{profile.gems}</span>
            </div>
          </Card>
        </div>

        {/* Center - Clean Game info */}
        <div className="flex items-center space-x-3">
          <Card className={`px-4 py-2 shadow-lg border-2 ${
            gameMode === 'casual' 
              ? 'bg-gradient-to-r from-emerald-700 to-emerald-800 border-emerald-500/50' 
              : 'bg-gradient-to-r from-red-800 to-red-900 border-red-600/50'
          }`}>
            <span className="text-white font-bold text-sm">
              {gameMode === 'casual' ? '🎮 CASUAL' : '🏆 RANKED'}
            </span>
          </Card>
          
          <Card className="bg-black/40 border-2 border-white/20 px-4 py-2 shadow-lg backdrop-blur-sm">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-white" />
              <span className="text-white font-mono text-sm font-bold">{formatTime(gameTime)}</span>
            </div>
          </Card>
          
          <Card className={`px-4 py-2 shadow-lg border-2 transition-all duration-300 ${
            mockGame.currentPlayer === 'player' 
              ? 'bg-gradient-to-r from-amber-700 to-amber-800 border-amber-500/50' 
              : 'bg-gradient-to-r from-orange-700 to-orange-800 border-orange-500/50'
          }`}>
            <span className="text-white font-bold text-sm">
              {mockGame.currentPlayer === 'player' ? '👤 Your Turn' : '🤖 AI Turn'}
            </span>
          </Card>
        </div>

        {/* Right side - Clean Action buttons */}
        <div className="flex items-center space-x-3">
          <Button 
            onClick={() => setShowPauseMenu(true)}
            className="bg-gradient-to-r from-stone-700 to-stone-800 hover:from-stone-800 hover:to-stone-900 text-white px-4 py-2 rounded-xl shadow-lg border-2 border-stone-600/50 transition-all duration-200 hover:scale-105"
          >
            <Pause className="w-5 h-5" />
          </Button>
          
          <Button 
            onClick={() => setGameState('menu')}
            className="bg-gradient-to-r from-amber-800 to-amber-900 hover:from-amber-900 hover:to-red-900 text-white px-4 py-2 rounded-xl shadow-lg border-2 border-amber-700/50 transition-all duration-200 hover:scale-105"
          >
            <Home className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Main game area */}
      <div className="relative flex-1 p-4 space-y-6">
        
        {/* AI tiles area - Unity style */}
        <div className="text-center">
          <Card className="bg-gradient-to-r from-red-800 to-red-900 border-2 border-red-600/50 inline-block px-6 py-2 rounded-2xl shadow-xl mb-4">
            <div className="flex items-center space-x-3 text-white">
              <div className="w-8 h-8 bg-red-900 rounded-full flex items-center justify-center border-2 border-red-600">
                🤖
              </div>
              <div>
                <div className="font-bold text-lg">AI Player</div>
                <div className="text-sm opacity-80">{mockGame.aiTiles.length} kartu tersisa</div>
              </div>
            </div>
          </Card>
          
          <div className="flex justify-center space-x-1">
            {mockGame.aiTiles.map((tile) => (
              <Card key={tile.id} className="w-12 h-16 bg-gradient-to-br from-red-900 to-red-950 border-2 border-red-700/50 shadow-xl">
                <CardContent className="p-1 flex flex-col justify-between h-full">
                  <div className="w-2 h-2 bg-white rounded-full mx-auto"></div>
                  <div className="border-t border-red-400 my-1"></div>
                  <div className="w-2 h-2 bg-white rounded-full mx-auto"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Game board area - Unity style */}
        <div className="flex-1 flex items-center justify-center">
          <Card className="bg-gradient-to-br from-emerald-900/40 to-green-950/40 backdrop-blur-xl border-4 border-emerald-700/30 p-6 rounded-3xl shadow-2xl min-h-[280px] min-w-[400px]">
            {mockGame.boardTiles.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-600 to-emerald-700 rounded-2xl flex items-center justify-center mb-4 shadow-xl border-2 border-emerald-500">
                  <div className="text-3xl">🎯</div>
                </div>
                <div className="text-white text-lg font-bold mb-2">Papan Permainan</div>
                <div className="text-emerald-200 text-sm">Letakkan kartu domino pertama Anda!</div>
              </div>
            ) : (
              <div className="flex flex-wrap justify-center gap-3">
                {mockGame.boardTiles.map((tile) => (
                  <Card key={tile.id} className="w-16 h-24 bg-gradient-to-br from-amber-50 to-amber-100 border-3 border-amber-400/50 shadow-xl hover:scale-105 transition-transform">
                    <CardContent className="p-2 flex flex-col justify-between h-full text-gray-800">
                      {renderDots(tile.leftDots)}
                      <div className="border-t-2 border-gray-400 my-1"></div>
                      {renderDots(tile.rightDots)}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Player tiles area - Unity style */}
        <div className="text-center">
          <Card className="bg-gradient-to-r from-amber-700 to-amber-800 border-2 border-amber-500/50 inline-block px-6 py-2 rounded-2xl shadow-xl mb-4">
            <div className="flex items-center space-x-3 text-white">
              <div 
                className="w-8 h-8 rounded-full bg-cover bg-center border-2 border-blue-300 shadow-md"
                style={{
                  backgroundImage: 'url(/images/character-avatar.png)'
                }}
              ></div>
              <div>
                <div className="font-bold text-lg">Your Hand</div>
                <div className="text-sm opacity-80">{mockGame.playerTiles.length} kartu tersisa</div>
              </div>
            </div>
          </Card>
          
          <div className="flex justify-center space-x-2">
            {mockGame.playerTiles.map((tile) => (
              <Card 
                key={tile.id} 
                className={`w-16 h-24 cursor-pointer transition-all duration-200 shadow-xl border-3 ${
                  selectedTile === tile.id 
                    ? 'bg-gradient-to-br from-amber-300 to-amber-500 border-amber-600 transform scale-110 shadow-2xl' 
                    : 'bg-gradient-to-br from-amber-50 to-amber-100 border-amber-400/50 hover:scale-105 hover:shadow-2xl'
                }`}
                onClick={() => selectTile(tile.id)}
              >
                <CardContent className="p-2 flex flex-col justify-between h-full text-gray-800">
                  {renderDots(tile.leftDots)}
                  <div className="border-t-2 border-gray-400 my-1"></div>
                  {renderDots(tile.rightDots)}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        
        {/* Game Actions - Unity style */}
        <div className="flex justify-center space-x-4 mt-6">
          {selectedTile && (
            <Button
              onClick={handlePlayTile}
              className="bg-gradient-to-r from-amber-700 to-amber-800 hover:from-amber-800 hover:to-amber-900 text-white px-8 py-3 rounded-2xl shadow-xl border-2 border-amber-600/50 transition-all duration-200 hover:scale-105 font-bold text-lg"
            >
              🎯 MAIN KARTU
            </Button>
          )}
          
          <Button
            onClick={handleDrawTile}
            disabled={!canDraw}
            className="bg-gradient-to-r from-stone-600 to-stone-700 hover:from-stone-700 hover:to-stone-800 disabled:from-gray-500 disabled:to-gray-600 text-white px-6 py-3 rounded-2xl shadow-xl border-2 border-stone-500/50 transition-all duration-200 hover:scale-105 font-bold"
          >
            🃏 AMBIL KARTU
          </Button>
        </div>
      </div>

      {/* Game over modal */}
      {mockGame.gameEnded && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50">
          <Card className="w-96 bg-gradient-to-br from-white to-gray-100 border-4 border-yellow-400 shadow-2xl">
            <CardContent className="p-8 text-center">
              <div className="text-3xl font-bold mb-4">
                {mockGame.winner === 'player' ? '🎉 You Won!' : '😞 AI Won!'}
              </div>
              
              <div className="mb-6">
                <div className="text-lg mb-2">Final Score:</div>
                <div className="flex justify-center space-x-4">
                  <div className="bg-blue-500 text-white px-4 py-2 rounded-lg">
                    Player: {mockGame.scores.player}
                  </div>
                  <div className="bg-red-500 text-white px-4 py-2 rounded-lg">
                    AI: {mockGame.scores.ai}
                  </div>
                </div>
              </div>
              
              <div className="space-y-3">
                <Button
                  onClick={() => window.location.reload()}
                  className="w-full bg-gradient-to-r from-amber-700 to-amber-800 hover:from-amber-800 hover:to-amber-900 text-white py-3 rounded-xl shadow-lg font-bold"
                >
                  🔄 Main Lagi
                </Button>
                
                <Button
                  onClick={() => setGameState('menu')}
                  className="w-full bg-gradient-to-r from-stone-600 to-stone-700 hover:from-stone-700 hover:to-stone-800 text-white py-3 rounded-xl shadow-lg font-bold"
                >
                  🏠 Menu Utama
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}