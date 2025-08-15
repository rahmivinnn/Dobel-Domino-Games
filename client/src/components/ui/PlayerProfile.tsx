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
      <div className="w-full max-w-xs h-fit rounded-2xl shadow-2xl border-2 border-amber-800/50 relative"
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
      <CardHeader className="relative p-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="absolute top-1 right-1 text-white hover:bg-white hover:bg-opacity-20 h-6 w-6 p-0"
        >
          <X className="w-3 h-3" />
        </Button>
        
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-600 rounded-full mx-auto flex items-center justify-center">
            <span className="text-lg font-bold text-black">
              {(profile.username || 'Player').charAt(0).toUpperCase()}
            </span>
          </div>
          
          <div>
            <CardTitle className="text-lg font-black">{profile.username || 'Player'}</CardTitle>
            <Badge variant="secondary" className="mt-1 bg-yellow-600 text-white font-bold text-xs">
              {profile.rank} - Level {currentLevel}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3 p-4 pt-0">
        {/* XP Progress */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Experience Points</span>
            <span className="text-sm">{profile.xp} / {xpForNext} XP</span>
          </div>
          <Progress value={xpProgress} className="h-3" />
          <div className="text-center text-sm text-gray-300">
            {xpForNext - profile.xp} XP to Level {currentLevel + 1}
          </div>
        </div>

        {/* Currencies */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-yellow-600 text-white">
            <CardContent className="flex items-center p-4">
              <Coins className="w-8 h-8 mr-3" />
              <div>
                <div className="text-2xl font-bold">{profile.coins.toLocaleString()}</div>
                <div className="text-sm opacity-80">Coins</div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-purple-600 text-white">
            <CardContent className="flex items-center p-4">
              <Gem className="w-8 h-8 mr-3" />
              <div>
                <div className="text-2xl font-bold">{profile.gems.toLocaleString()}</div>
                <div className="text-sm opacity-80">Gems</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Ranking Info */}
        <Card className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Trophy className="w-8 h-8 mr-3" />
                <div>
                  <div className="text-xl font-bold">{profile.rankPoints} RP</div>
                  <div className="text-sm opacity-80">{profile.rank} Rank</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm opacity-80">Seasonal Rank</div>
                <div className="font-semibold">{profile.seasonalRank}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Game Statistics */}
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center">
            <Target className="w-5 h-5 mr-2" />
            Game Statistics
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white bg-opacity-10 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-green-400">{profile.totalWins}</div>
              <div className="text-sm">Wins</div>
            </div>
            <div className="bg-white bg-opacity-10 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-red-400">{profile.totalLosses}</div>
              <div className="text-sm">Losses</div>
            </div>
            <div className="bg-white bg-opacity-10 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold">{profile.totalGamesPlayed}</div>
              <div className="text-sm">Total Games</div>
            </div>
            <div className="bg-white bg-opacity-10 rounded-lg p-3 text-center">
              <div className="text-2xl font-bold text-yellow-400">{winRate}%</div>
              <div className="text-sm">Win Rate</div>
            </div>
          </div>
        </div>

        {/* Daily Login Streak */}
        <div>
          <h3 className="text-lg font-semibold mb-3 flex items-center">
            <Calendar className="w-5 h-5 mr-2" />
            Login Streak
          </h3>
          
          <Card className="bg-gradient-to-r from-green-500 to-blue-500 text-white">
            <CardContent className="p-4 text-center">
              <div className="text-3xl font-bold">{profile.dailyLoginStreak}</div>
              <div className="text-sm opacity-80">Days in a row</div>
              <div className="text-xs mt-1">
                Last login: {profile.lastLoginDate ? new Date(profile.lastLoginDate).toLocaleDateString() : 'Never'}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Achievements */}
        {profile.achievements && profile.achievements.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center">
              <Star className="w-5 h-5 mr-2" />
              Achievements
            </h3>
            
            <div className="grid grid-cols-2 gap-2">
              {profile.achievements.slice(0, 6).map((achievement, index) => (
                <Badge key={index} variant="outline" className="text-yellow-400 border-yellow-400">
                  {achievement}
                </Badge>
              ))}
              {profile.achievements.length > 6 && (
                <Badge variant="outline" className="text-gray-400 border-gray-400">
                  +{profile.achievements.length - 6} more
                </Badge>
              )}
            </div>
          </div>
        )}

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