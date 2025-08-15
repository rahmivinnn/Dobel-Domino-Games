import React from 'react';
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import { Progress } from "./progress";
import { usePlayerData } from "../../lib/stores/usePlayerData";
// Simple XP calculation without complex XPSystem
import { Coins, Gem, Trophy, Star, Calendar, Target, X } from "lucide-react";

interface PlayerProfileProps {
  onClose: () => void;
}

export default function PlayerProfile({ onClose }: PlayerProfileProps) {
  const { profile } = usePlayerData();
  
  const currentLevel = Math.floor(profile.xp / 1000) + 1;
  const xpRequired = 1000;
  const xpStartOfLevel = (currentLevel - 1) * 1000;
  const xpForNext = currentLevel * 1000;
  const xpProgress = ((profile.xp - xpStartOfLevel) / xpRequired) * 100;
  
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
    <Card className="bg-transparent border-0 text-white">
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

      <CardContent className="space-y-2 p-2 pt-0 overflow-y-auto" style={{ maxHeight: '240px' }}>
        {/* XP Progress - Mini */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span>XP: {profile.xp}/{xpForNext}</span>
            <span>Lvl {currentLevel}</span>
          </div>
          <Progress value={xpProgress} className="h-1" />
        </div>

        {/* Currencies - Compact */}
        <div className="grid grid-cols-2 gap-1">
          <div className="bg-yellow-600 text-white p-1 rounded text-center">
            <div className="text-xs font-bold">{profile.coins.toLocaleString()}</div>
            <div className="text-xs opacity-80">Coins</div>
          </div>
          
          <div className="bg-purple-600 text-white p-1 rounded text-center">
            <div className="text-xs font-bold">{profile.gems.toLocaleString()}</div>
            <div className="text-xs opacity-80">Gems</div>
          </div>
        </div>

        {/* Stats Grid - Ultra Compact */}
        <div className="grid grid-cols-4 gap-1">
          <div className="bg-orange-600 text-white p-1 rounded text-center">
            <div className="text-xs font-bold">{profile.rankPoints}</div>
            <div className="text-xs opacity-80">RP</div>
          </div>
          
          <div className="bg-green-600 text-white p-1 rounded text-center">
            <div className="text-xs font-bold">{profile.totalWins}</div>
            <div className="text-xs opacity-80">Win</div>
          </div>
          
          <div className="bg-red-600 text-white p-1 rounded text-center">
            <div className="text-xs font-bold">{profile.totalLosses}</div>
            <div className="text-xs opacity-80">Loss</div>
          </div>
          
          <div className="bg-blue-600 text-white p-1 rounded text-center">
            <div className="text-xs font-bold">{winRate}%</div>
            <div className="text-xs opacity-80">Rate</div>
          </div>
        </div>
        
        {/* Login Streak - Mini */}
        <div className="bg-green-600 text-white p-1 rounded text-center">
          <div className="text-xs font-bold">{profile.dailyLoginStreak} hari berturut</div>
          <div className="text-xs opacity-80">Login Streak</div>
        </div>

        {/* Premium Status */}
        {profile.isPremiumMember && (
          <Card className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
            <CardContent className="p-4 text-center">
              <Star className="w-8 h-8 mx-auto mb-2" />
              <div className="font-bold">Premium Member</div>
              <div className="text-sm opacity-80">
                {profile.premiumExpiry && `Expires: ${new Date(profile.premiumExpiry).toLocaleDateString()}`}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Customization */}
        <div>
          <h3 className="text-lg font-semibold mb-3">Customization</h3>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white bg-opacity-10 rounded-lg p-3 text-center">
              <div className="text-sm">Avatar</div>
              <div className="font-semibold capitalize">{profile.avatar}</div>
            </div>
            <div className="bg-white bg-opacity-10 rounded-lg p-3 text-center">
              <div className="text-sm">Background</div>
              <div className="font-semibold capitalize">{profile.background}</div>
            </div>
            <div className="bg-white bg-opacity-10 rounded-lg p-3 text-center">
              <div className="text-sm">Card Skin</div>
              <div className="font-semibold capitalize">{profile.cardSkin}</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
      </div>
    </div>
  );
}