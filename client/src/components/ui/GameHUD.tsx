import React from 'react';
import { Button } from "./button";
import { Badge } from "./badge";
import { Progress } from "./progress";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { useDominoGame } from "../../lib/stores/useDominoGame";
import { Coins, Gem, Trophy, Clock, User, Settings, Home, Volume2, VolumeX } from "lucide-react";
import { useAudio } from "../../lib/stores/useAudio";

interface GameHUDProps {
  gameTimer?: number;
  currentPlayer?: 'player' | 'ai';
  playerTiles?: number;
  aiTiles?: number;
  onPause?: () => void;
  onQuit?: () => void;
}

export default function GameHUD({ 
  gameTimer = 0,
  currentPlayer = 'player',
  playerTiles = 7,
  aiTiles = 7,
  onPause,
  onQuit 
}: GameHUDProps) {
  const { profile } = usePlayerData();
  const { currentGame } = useDominoGame();
  const { isMuted, toggleMute } = useAudio();

  // Format time display
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-40 bg-black bg-opacity-80 backdrop-blur-sm">
      {/* Top HUD Bar */}
      <div className="flex justify-between items-center p-3">
        {/* Left side - Player info */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-black bg-opacity-50 px-3 py-1 rounded-full">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-semibold text-sm">
              {profile.username || 'Player'}
            </span>
            <Badge variant="secondary" className="text-xs">
              {profile.rank}
            </Badge>
          </div>
          
          {/* Player tiles count */}
          <div className="bg-green-600 px-2 py-1 rounded text-white text-sm font-semibold">
            {playerTiles} tiles
          </div>
        </div>

        {/* Center - Game info */}
        <div className="flex items-center gap-4">
          {/* Game mode */}
          <Badge 
            variant="outline" 
            className={`${
              currentGame?.gameMode === 'ranked' 
                ? 'bg-red-600 text-white border-red-500' 
                : 'bg-blue-600 text-white border-blue-500'
            }`}
          >
            {currentGame?.gameMode === 'ranked' ? 'Ranked' : 'Casual'}
          </Badge>

          {/* Game timer */}
          <div className="flex items-center gap-2 bg-black bg-opacity-50 px-3 py-1 rounded-full">
            <Clock className="w-4 h-4 text-white" />
            <span className="text-white font-mono text-sm">
              {formatTime(gameTimer)}
            </span>
          </div>

          {/* Turn indicator */}
          <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
            currentPlayer === 'player' 
              ? 'bg-green-600 text-white' 
              : 'bg-red-600 text-white'
          }`}>
            {currentPlayer === 'player' ? 'Your Turn' : 'AI Turn'}
          </div>
        </div>

        {/* Right side - Currency and controls */}
        <div className="flex items-center gap-3">
          {/* Currency display */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-yellow-600 px-2 py-1 rounded">
              <Coins className="w-4 h-4 text-white" />
              <span className="text-white font-semibold text-sm">
                {profile.coins.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-1 bg-purple-600 px-2 py-1 rounded">
              <Gem className="w-4 h-4 text-white" />
              <span className="text-white font-semibold text-sm">
                {profile.gems.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Control buttons */}
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleMute}
              className="text-white hover:bg-white hover:bg-opacity-20 p-2"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={onPause}
              className="text-white hover:bg-white hover:bg-opacity-20 p-2"
            >
              <Settings className="w-4 h-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={onQuit}
              className="text-red-400 hover:bg-red-600 hover:text-white p-2"
            >
              <Home className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Secondary bar - AI info */}
      <div className="bg-black bg-opacity-30 px-3 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">AI</span>
            </div>
            <span className="text-white text-sm">AI Opponent</span>
            <div className="bg-red-600 px-2 py-1 rounded text-white text-xs font-semibold">
              {aiTiles} tiles
            </div>
          </div>

          {/* AI status */}
          <div className={`text-xs font-semibold ${
            currentPlayer === 'ai' ? 'text-red-300 animate-pulse' : 'text-gray-400'
          }`}>
            {currentPlayer === 'ai' ? 'AI thinking...' : 'AI waiting'}
          </div>
        </div>
      </div>

      {/* XP Progress bar (if in ranked mode) */}
      {currentGame?.gameMode === 'ranked' && (
        <div className="bg-black bg-opacity-20 px-3 py-1">
          <div className="flex items-center justify-between text-xs text-white">
            <div className="flex items-center gap-2">
              <Trophy className="w-3 h-3" />
              <span>{profile.rankPoints} RP</span>
            </div>
            <div className="flex-1 mx-4">
              <Progress 
                value={((profile.rankPoints % 100) / 100) * 100} 
                className="h-1" 
              />
            </div>
            <div>
              {profile.rank}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}