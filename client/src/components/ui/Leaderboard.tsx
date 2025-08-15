import React, { useState, useEffect } from 'react';
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { Trophy, Medal, Crown, Star, X, Users, Target } from "lucide-react";

interface LeaderboardEntry {
  rank: number;
  username: string;
  level: number;
  rankPoints: number;
  tier: string;
  totalWins: number;
  winRate: number;
  avatar: string;
}

interface LeaderboardProps {
  onClose: () => void;
}

export default function Leaderboard({ onClose }: LeaderboardProps) {
  const { profile } = usePlayerData();
  const [selectedTab, setSelectedTab] = useState<'global' | 'seasonal' | 'friends'>('global');
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);

  // Mock leaderboard data (in real app, this would come from API)
  useEffect(() => {
    const mockData: LeaderboardEntry[] = [
      { rank: 1, username: "DominoMaster", level: 45, rankPoints: 2850, tier: "Legend", totalWins: 342, winRate: 87, avatar: "👑" },
      { rank: 2, username: "TileKing", level: 41, rankPoints: 2730, tier: "Diamond", totalWins: 298, winRate: 84, avatar: "🥷" },
      { rank: 3, username: "DoubleAgent", level: 38, rankPoints: 2650, tier: "Diamond", totalWins: 276, winRate: 82, avatar: "🤖" },
      { rank: 4, username: "QuickPlay", level: 36, rankPoints: 2480, tier: "Diamond", totalWins: 245, winRate: 79, avatar: "🧙" },
      { rank: 5, username: "SixSix", level: 34, rankPoints: 2350, tier: "Platinum", totalWins: 223, winRate: 77, avatar: "👑" },
      { rank: 6, username: "BlockChain", level: 32, rankPoints: 2200, tier: "Platinum", totalWins: 201, winRate: 75, avatar: "🥷" },
      { rank: 7, username: "DoubleTrouble", level: 30, rankPoints: 2100, tier: "Platinum", totalWins: 189, winRate: 73, avatar: "🤖" },
      { rank: 8, username: "PointCounter", level: 28, rankPoints: 1950, tier: "Gold", totalWins: 167, winRate: 71, avatar: "🧙" },
      { rank: 9, username: "FastFinish", level: 26, rankPoints: 1850, tier: "Gold", totalWins: 145, winRate: 69, avatar: "👑" },
      { rank: 10, username: "TileMaster", level: 25, rankPoints: 1750, tier: "Gold", totalWins: 134, winRate: 67, avatar: "🥷" },
      // Add current player if not in top 10
      ...(profile.rankPoints < 1750 ? [{
        rank: 47,
        username: profile.username || "You",
        level: profile.level,
        rankPoints: profile.rankPoints,
        tier: profile.rank,
        totalWins: profile.totalWins,
        winRate: profile.totalGamesPlayed > 0 ? Math.round((profile.totalWins / profile.totalGamesPlayed) * 100) : 0,
        avatar: "👤"
      }] : [])
    ];

    setLeaderboardData(mockData);
  }, [profile]);

  // Get rank icon based on position
  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Crown className="w-6 h-6 text-yellow-500" />;
      case 2:
        return <Medal className="w-6 h-6 text-gray-400" />;
      case 3:
        return <Medal className="w-6 h-6 text-orange-600" />;
      default:
        return <span className="w-6 h-6 flex items-center justify-center font-bold text-gray-600">#{rank}</span>;
    }
  };

  // Get tier color
  const getTierColor = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'legend':
        return 'bg-gradient-to-r from-red-500 to-pink-500';
      case 'diamond':
        return 'bg-gradient-to-r from-cyan-400 to-blue-500';
      case 'platinum':
        return 'bg-gradient-to-r from-gray-300 to-gray-500';
      case 'gold':
        return 'bg-gradient-to-r from-yellow-400 to-orange-500';
      case 'silver':
        return 'bg-gradient-to-r from-gray-200 to-gray-400';
      default:
        return 'bg-gradient-to-r from-orange-400 to-red-500';
    }
  };

  // Render leaderboard entry
  const renderLeaderboardEntry = (entry: LeaderboardEntry) => {
    const isCurrentPlayer = entry.username === profile.username || entry.username === "You";

    return (
      <Card 
        key={`${entry.rank}-${entry.username}`}
        className={`mb-3 transition-all duration-200 hover:scale-102 ${
          isCurrentPlayer ? 'border-2 border-blue-400 bg-blue-50' : 'bg-white'
        }`}
      >
        <CardContent className="flex flex-col items-center p-3">
          {/* Rank & Avatar */}
          <div className="flex items-center gap-2 mb-2">
            <div className="flex items-center justify-center w-8 h-8">
              {getRankIcon(entry.rank)}
            </div>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold">
              <span className="text-sm">{entry.avatar}</span>
            </div>
          </div>

          {/* Player Info */}
          <div className="text-center">
            <div className="flex flex-col items-center gap-1 mb-2">
              <h3 className={`font-semibold text-xs truncate ${isCurrentPlayer ? 'text-blue-600' : 'text-gray-800'}`}>
                {entry.username}
                {isCurrentPlayer && <span className="text-xs text-blue-500">(You)</span>}
              </h3>
              <Badge 
                variant="outline" 
                className={`text-white border-none text-xs ${getTierColor(entry.tier)}`}
              >
                {entry.tier}
              </Badge>
            </div>
            
            <div className="flex flex-col gap-1 text-xs text-gray-600">
              <span className="flex items-center justify-center gap-1">
                <Star className="w-3 h-3" />
                Lv.{entry.level}
              </span>
              <span className="flex items-center justify-center gap-1">
                <Trophy className="w-3 h-3" />
                {entry.rankPoints} RP
              </span>
              <span className="flex items-center justify-center gap-1">
                <Target className="w-3 h-3" />
                {entry.winRate}% WR
              </span>
            </div>
          </div>

          {/* Stats */}
          <div className="text-center mt-2">
            <div className="text-sm font-bold text-green-600">{entry.totalWins}</div>
            <div className="text-xs text-gray-500">Wins</div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden bg-gradient-to-b from-indigo-900 to-purple-900 text-white">
      <CardHeader className="relative">
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="absolute top-2 right-2 text-white hover:bg-white hover:bg-opacity-20"
        >
          <X className="w-4 h-4" />
        </Button>
        
        <div className="text-center">
          <CardTitle className="text-2xl flex items-center justify-center">
            <Trophy className="w-6 h-6 mr-2" />
            Leaderboard
          </CardTitle>
          
          {/* Current player rank preview */}
          <div className="mt-4 bg-white bg-opacity-10 rounded-lg p-3">
            <div className="text-sm opacity-80 mb-1">Your Current Rank</div>
            <div className="flex items-center justify-center gap-4">
              <div className="flex items-center gap-2">
                <Badge className={`${getTierColor(profile.rank)} text-white border-none`}>
                  {profile.rank}
                </Badge>
                <span className="font-semibold">{profile.rankPoints} RP</span>
              </div>
              <div className="text-sm opacity-80">
                Level {profile.level}
              </div>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="overflow-y-auto max-h-[70vh]">
        <Tabs value={selectedTab} onValueChange={(value) => setSelectedTab(value as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="global" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Global
            </TabsTrigger>
            <TabsTrigger value="seasonal" className="flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              Seasonal
            </TabsTrigger>
            <TabsTrigger value="friends" className="flex items-center gap-2">
              <Star className="w-4 h-4" />
              Friends
            </TabsTrigger>
          </TabsList>

          <TabsContent value="global" className="space-y-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Global Rankings</h3>
              <Badge variant="outline" className="text-gray-300 border-gray-300">
                {leaderboardData.length} Players
              </Badge>
            </div>
            
            <div className="grid grid-cols-3 gap-4">
              {leaderboardData.slice(0, 15).map(renderLeaderboardEntry)}
              
              {/* Show current player if not in top 10 */}
              {leaderboardData.length > 10 && leaderboardData[leaderboardData.length - 1].rank > 10 && (
                <>
                  <div className="text-center py-2">
                    <span className="text-sm text-gray-400">...</span>
                  </div>
                  {renderLeaderboardEntry(leaderboardData[leaderboardData.length - 1])}
                </>
              )}
            </div>
          </TabsContent>

          <TabsContent value="seasonal" className="space-y-4">
            <div className="text-center py-8">
              <Trophy className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Season 2025 - Winter</h3>
              <p className="text-gray-300 mb-4">
                Seasonal rankings reset every 3 months. Compete for exclusive rewards!
              </p>
              <Badge variant="outline" className="text-yellow-300 border-yellow-300">
                23 days remaining
              </Badge>
            </div>
            
            <div className="space-y-0">
              {leaderboardData.slice(0, 10).map((entry) => 
                renderLeaderboardEntry({
                  ...entry,
                  rankPoints: Math.floor(entry.rankPoints * 0.8) // Seasonal points slightly lower
                })
              )}
            </div>
          </TabsContent>

          <TabsContent value="friends" className="space-y-4">
            <div className="text-center py-8">
              <Users className="w-16 h-16 text-blue-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Friends Leaderboard</h3>
              <p className="text-gray-300 mb-4">
                Add friends to see how you rank against them!
              </p>
              <Button variant="outline" className="text-blue-300 border-blue-300 hover:bg-blue-300 hover:text-black">
                Add Friends
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        {/* Season rewards preview */}
        <div className="mt-6 p-4 bg-gradient-to-r from-yellow-600 to-orange-600 rounded-lg">
          <h4 className="font-semibold mb-2">Season Rewards</h4>
          <div className="text-sm">
            <div>🏆 Top 1%: 1000 gems + Legendary avatar</div>
            <div>🥇 Top 5%: 500 gems + Epic card skin</div>
            <div>🥈 Top 10%: 250 gems + Rare background</div>
            <div>🥉 Top 25%: 100 gems + Title badge</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}