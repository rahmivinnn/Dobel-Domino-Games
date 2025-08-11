import { useState } from "react";
import { Button } from "./button";
import { Card, CardContent } from "./card";
import { Badge } from "./badge";
import { Progress } from "./progress";
import { useDominoGame } from "../../lib/stores/useDominoGame";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { Coins, Gem, Trophy, Clock, Users, Pause, Menu } from "lucide-react";

export default function GameHUD() {
  const { currentSession, pauseGame, resetGame } = useDominoGame();
  const { profile } = usePlayerData();
  const [showMenu, setShowMenu] = useState(false);

  if (!currentSession) return null;

  const gameTime = Math.floor((Date.now() - currentSession.startTime) / 1000);
  const minutes = Math.floor(gameTime / 60);
  const seconds = gameTime % 60;

  const handlePause = () => {
    pauseGame();
    setShowMenu(true);
  };

  const handleQuit = () => {
    resetGame();
  };

  return (
    <>
      {/* Top HUD Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-black bg-opacity-50 backdrop-blur-sm">
        <div className="flex items-center justify-between p-4">
          
          {/* Left Section - Player Info */}
          <div className="flex items-center gap-4">
            <Card className="bg-black bg-opacity-70 border-yellow-500">
              <CardContent className="p-2 flex items-center gap-3">
                <div className="text-white">
                  <p className="font-bold">{profile.username}</p>
                  <p className="text-sm text-gray-300">Level {profile.level}</p>
                </div>
                <Badge variant="outline" className="border-yellow-400 text-yellow-400">
                  {profile.rank}
                </Badge>
              </CardContent>
            </Card>

            <Card className="bg-black bg-opacity-70 border-blue-500">
              <CardContent className="p-2">
                <div className="flex items-center gap-3 text-white">
                  <div className="flex items-center gap-1">
                    <Coins className="h-4 w-4 text-yellow-400" />
                    <span className="text-sm">{profile.coins.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Gem className="h-4 w-4 text-purple-400" />
                    <span className="text-sm">{profile.gems}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Center Section - Game Info */}
          <div className="flex items-center gap-4">
            <Card className="bg-black bg-opacity-70 border-green-500">
              <CardContent className="p-2">
                <div className="flex items-center gap-2 text-white">
                  <Clock className="h-4 w-4" />
                  <span className="font-mono">
                    {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Badge 
              variant="outline" 
              className={`px-3 py-1 ${
                currentSession.mode === 'ranked' 
                  ? 'border-red-500 text-red-400' 
                  : 'border-green-500 text-green-400'
              }`}
            >
              {currentSession.mode === 'ranked' ? '🏆 RANKED' : '🎮 CASUAL'}
            </Badge>
          </div>

          {/* Right Section - Controls */}
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="sm"
              className="border-gray-500 text-gray-300 hover:bg-gray-600"
              onClick={handlePause}
            >
              <Pause className="h-4 w-4" />
            </Button>
            
            <Button 
              variant="outline" 
              size="sm"
              className="border-red-500 text-red-400 hover:bg-red-600"
              onClick={handleQuit}
            >
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Bottom HUD Bar - Game Status */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-black bg-opacity-50 backdrop-blur-sm">
        <div className="flex items-center justify-between p-4">
          
          {/* Player Status */}
          <Card className="bg-black bg-opacity-70 border-green-500">
            <CardContent className="p-3">
              <div className="text-white">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="h-4 w-4" />
                  <span className="font-bold">You</span>
                  {currentSession.currentTurn === 'player' && (
                    <Badge variant="outline" className="border-green-400 text-green-400 animate-pulse">
                      Your Turn
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-gray-300">
                  Tiles: {currentSession.playerTiles.length}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Game Instructions */}
          <Card className="bg-black bg-opacity-70 border-blue-500">
            <CardContent className="p-3">
              <div className="text-center text-white">
                <p className="text-sm">
                  {currentSession.currentTurn === 'player' 
                    ? 'Click a tile to select, then click where to place it'
                    : 'AI is thinking...'
                  }
                </p>
                <div className="flex items-center justify-center gap-4 mt-1 text-xs text-gray-400">
                  <span>SPACE: Select</span>
                  <span>R: Rotate</span>
                  <span>ESC: Cancel</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Status */}
          <Card className="bg-black bg-opacity-70 border-red-500">
            <CardContent className="p-3">
              <div className="text-white">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="h-4 w-4" />
                  <span className="font-bold">AI</span>
                  {currentSession.currentTurn === 'ai' && (
                    <Badge variant="outline" className="border-red-400 text-red-400 animate-pulse">
                      AI Turn
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-gray-300">
                  Tiles: {currentSession.aiTiles.length}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Pause Menu Overlay */}
      {showMenu && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <Card className="w-96 bg-black bg-opacity-90 border-gray-500">
            <CardContent className="p-6">
              <h2 className="text-2xl font-bold text-white mb-6 text-center">Game Paused</h2>
              
              <div className="space-y-4">
                <Button 
                  className="w-full" 
                  onClick={() => setShowMenu(false)}
                >
                  Resume Game
                </Button>
                
                <Button 
                  variant="outline" 
                  className="w-full border-red-500 text-red-400 hover:bg-red-600"
                  onClick={handleQuit}
                >
                  Quit to Menu
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
