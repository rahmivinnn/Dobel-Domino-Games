import React from 'react';
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { X } from "lucide-react";

interface PlayerProfileProps {
  onClose: () => void;
}

export default function PlayerProfile({ onClose }: PlayerProfileProps) {
  const { profile } = usePlayerData();

  const currentLevel = Math.floor(profile.xp / 1000) + 1;
  const xpForNext = currentLevel * 1000;
  const xpProgress = ((profile.xp % 1000) / 1000) * 100;
  const winRate = profile.totalGamesPlayed > 0 
    ? Math.round((profile.totalWins / profile.totalGamesPlayed) * 100)
    : 0;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-72 h-80 rounded-xl shadow-2xl border border-amber-800/50 relative overflow-hidden"
           style={{
             background: `
               linear-gradient(135deg, #78350f, #451a03),
               radial-gradient(circle at 30% 30%, rgba(180, 83, 15, 0.3) 0%, transparent 50%),
               repeating-linear-gradient(45deg, 
                 rgba(120, 53, 15, 0.3) 0px, 
                 rgba(120, 53, 15, 0.3) 2px, 
                 transparent 2px, 
                 transparent 8px
               ),
               repeating-linear-gradient(-45deg, 
                 rgba(69, 26, 3, 0.3) 0px, 
                 rgba(69, 26, 3, 0.3) 1px, 
                 transparent 1px, 
                 transparent 6px
               )
             `
           }}>
    <Card className="bg-transparent border-0 text-white h-full">
      <CardHeader className="relative p-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="absolute top-0 right-0 text-white hover:bg-white hover:bg-opacity-20 h-4 w-4 p-0"
        >
          <X className="w-2 h-2" />
        </Button>
        
        <div className="text-center space-y-1">
          <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-600 rounded-full mx-auto flex items-center justify-center">
            <span className="text-sm font-bold text-black">
              {(profile.username || 'Player').charAt(0).toUpperCase()}
            </span>
          </div>
          
          <div>
            <CardTitle className="text-sm font-black">{profile.username || 'Player'}</CardTitle>
            <Badge variant="secondary" className="bg-yellow-600 text-white font-bold text-xs px-1 py-0">
              Level {currentLevel}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-2 pt-0">
        {/* Currencies - Compact */}
        <div className="grid grid-cols-2 gap-1 mb-1">
          <div className="bg-yellow-600 text-white py-1 px-2 rounded text-center">
            <div className="text-xs font-bold">{profile.coins.toLocaleString()}</div>
            <div className="text-xs opacity-80">Coins</div>
          </div>
          
          <div className="bg-purple-600 text-white py-1 px-2 rounded text-center">
            <div className="text-xs font-bold">{profile.gems.toLocaleString()}</div>
            <div className="text-xs opacity-80">Gems</div>
          </div>
        </div>

        {/* Stats Grid - Ultra Compact */}
        <div className="grid grid-cols-4 gap-1 mb-1">
          <div className="bg-orange-600 text-white py-1 px-1 rounded text-center">
            <div className="text-xs font-bold">{profile.rankPoints}</div>
            <div className="text-xs opacity-80">RP</div>
          </div>
          
          <div className="bg-green-600 text-white py-1 px-1 rounded text-center">
            <div className="text-xs font-bold">{profile.totalWins}</div>
            <div className="text-xs opacity-80">Win</div>
          </div>
          
          <div className="bg-red-600 text-white py-1 px-1 rounded text-center">
            <div className="text-xs font-bold">{profile.totalLosses}</div>
            <div className="text-xs opacity-80">Loss</div>
          </div>
          
          <div className="bg-blue-600 text-white py-1 px-1 rounded text-center">
            <div className="text-xs font-bold">{winRate}%</div>
            <div className="text-xs opacity-80">Rate</div>
          </div>
        </div>

        {/* Login Streak - Compact */}
        <div className="bg-green-600 text-white py-2 px-3 rounded text-center mb-1">
          <div className="text-sm font-bold">{profile.dailyLoginStreak} hari berturut</div>
          <div className="text-xs opacity-80">Login Streak</div>
        </div>

        {/* Customization Section */}
        <div>
          <h3 className="text-xs font-bold mb-1 text-white">Customization</h3>
          <div className="grid grid-cols-3 gap-1">
            <div className="bg-amber-700 text-white py-1 px-1 rounded text-center">
              <div className="text-xs font-bold">Avatar</div>
              <div className="text-xs opacity-80">Default</div>
            </div>
            <div className="bg-amber-700 text-white py-1 px-1 rounded text-center">
              <div className="text-xs font-bold">Background</div>
              <div className="text-xs opacity-80">Default</div>
            </div>
            <div className="bg-amber-700 text-white py-1 px-1 rounded text-center">
              <div className="text-xs font-bold">Card Skin</div>
              <div className="text-xs opacity-80">Default</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
    </div>
    </div>
  );
}