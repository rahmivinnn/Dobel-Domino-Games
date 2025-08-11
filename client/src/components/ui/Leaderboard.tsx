import { useState, useEffect } from "react";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { RankingSystem } from "../../lib/domino/rankingSystem";
import { Trophy, Crown, Medal, Star, X, Users } from "lucide-react";

interface LeaderboardProps {
  onClose: () => void;
}

interface LeaderboardPlayer {
  id: string;
  username: string;
  rank: string;
  rankPoints: number;
  level: number;
  totalWins: number;
  totalGamesPlayed: number;
  avatar: string;
}

export default function Leaderboard({ onClose }: LeaderboardProps) {
  const { profile } = usePlayerData();
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardPlayer[]>([]);
  const [selectedTab, setSelectedTab] = useState<'all' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond' | 'master' | 'legend'>('all');

  // Generate mock leaderboard data
  useEffect(() => {
    const generateMockData = (): LeaderboardPlayer[] => {
      const mockPlayers: LeaderboardPlayer[] = [];
      
      // Generate top players with realistic data
      const names = [
        'DominoMaster', 'TileKing', 'DoubleSix', 'ChainReaction', 'PipCounter',
        'BlockBuster', 'EndGame', 'TileStorm', 'DominoWiz', 'MatchPoint',
        'TileTitan', 'PipPro', 'ChainLord', 'BlockMaster', 'TileForce',
        'DominoAce', 'SixSpot', 'TileRush', 'PipStorm', 'ChainBreaker'
      ];

      for (let i = 0; i < 100; i++) {
        const rankPoints = Math.max(0, 3500 - (i * 35) + Math.random() * 50);
        const rank = RankingSystem.getRankFromPoints(rankPoints);
        const totalGames = Math.floor(50 + Math.random() * 200);
        const winRate = Math.max(0.3, 0.9 - (i * 0.005) + Math.random() * 0.1);
        const totalWins = Math.floor(totalGames * winRate);

        mockPlayers.push({
          id: `player_${i}`,
          username: i === 0 ? profile.username : `${names[i % names.length]}${Math.floor(Math.random() * 999)}`,
          rank: rank.name,
          rankPoints: Math.floor(rankPoints),
          level: Math.floor(1 + rankPoints / 100),
          totalWins,
          totalGamesPlayed: totalGames,
          avatar: 'default'
        });
      }

      // Ensure current player is in the list with their actual data
      const playerIndex = mockPlayers.findIndex(p => p.username === profile.username);
      if (playerIndex !== -1) {
        mockPlayers[playerIndex] = {
          id: profile.id,
          username: profile.username,
          rank: profile.rank,
          rankPoints: profile.rankPoints,
          level: profile.level,
          totalWins: profile.totalWins,
          totalGamesPlayed: profile.totalGamesPlayed,
          avatar: profile.avatar
        };
      }

      return mockPlayers.sort((a, b) => b.rankPoints - a.rankPoints);
    };

    setLeaderboardData(generateMockData());
  }, [profile]);

  const filteredData = selectedTab === 'all' 
    ? leaderboardData 
    : leaderboardData.filter(player => player.rank.toLowerCase() === selectedTab);

  const getPositionIcon = (position: number) => {
    switch (position) {
      case 1: return <Crown className="h-5 w-5 text-yellow-400" />;
      case 2: return <Medal className="h-5 w-5 text-gray-300" />;
      case 3: return <Medal className="h-5 w-5 text-orange-400" />;
      default: return <span className="text-gray-400">#{position}</span>;
    }
  };

  const getRankIcon = (rank: string) => {
    const tier = RankingSystem.RANK_TIERS.find(t => t.name === rank);
    return tier ? tier.icon : '🥉';
  };

  const playerPosition = leaderboardData.findIndex(p => p.username === profile.username) + 1;

  return (
    <Card className="w-full max-w-6xl bg-black bg-opacity-90 border-orange-500 text-white max-h-[90vh] overflow-hidden">
      <CardHeader className="border-b border-gray-700">
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl flex items-center gap-2">
            <Trophy className="h-6 w-6 text-orange-400" />
            Leaderboard
          </CardTitle>
          <Button variant="outline" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Player's Current Position */}
        <Card className="bg-gray-800 border-yellow-500 mt-4">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                  <span className="text-xl">👤</span>
                </div>
                <div>
                  <h3 className="font-bold">{profile.username}</h3>
                  <p className="text-sm text-gray-400">Your Position: #{playerPosition}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <p className="text-sm text-gray-400">Rank Points</p>
                  <p className="font-bold">{profile.rankPoints}</p>
                </div>
                <Badge variant="outline" className="border-orange-400 text-orange-400">
                  {getRankIcon(profile.rank)} {profile.rank}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </CardHeader>

      <CardContent className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
        
        {/* Rank Filter Tabs */}
        <Tabs value={selectedTab} onValueChange={(value) => setSelectedTab(value as any)}>
          <TabsList className="grid grid-cols-8 gap-1 bg-gray-800 p-1 mb-6">
            <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
            {RankingSystem.RANK_TIERS.map((tier) => (
              <TabsTrigger 
                key={tier.name.toLowerCase()}
                value={tier.name.toLowerCase()}
                className="text-xs flex items-center gap-1"
              >
                <span>{tier.icon}</span>
                <span className="hidden md:inline">{tier.name}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Leaderboard Table */}
          <div className="space-y-2">
            {filteredData.slice(0, 50).map((player, index) => {
              const globalPosition = selectedTab === 'all' 
                ? index + 1 
                : leaderboardData.findIndex(p => p.id === player.id) + 1;
              
              const isCurrentPlayer = player.username === profile.username;
              const winRate = player.totalGamesPlayed > 0 
                ? Math.round((player.totalWins / player.totalGamesPlayed) * 100) 
                : 0;

              return (
                <Card 
                  key={player.id} 
                  className={`bg-gray-800 border-gray-600 transition-colors ${
                    isCurrentPlayer ? 'border-yellow-500 bg-yellow-900 bg-opacity-20' : 'hover:border-gray-500'
                  }`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      
                      {/* Position & Player Info */}
                      <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-12">
                          {getPositionIcon(globalPosition)}
                        </div>
                        
                        <div className="w-10 h-10 bg-gradient-to-br from-gray-600 to-gray-700 rounded-full flex items-center justify-center">
                          <span>👤</span>
                        </div>
                        
                        <div>
                          <h3 className={`font-bold ${isCurrentPlayer ? 'text-yellow-400' : ''}`}>
                            {player.username}
                            {isCurrentPlayer && <span className="ml-2 text-sm">(You)</span>}
                          </h3>
                          <p className="text-sm text-gray-400">Level {player.level}</p>
                        </div>
                      </div>

                      {/* Stats */}
                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <p className="text-sm text-gray-400">Rank Points</p>
                          <p className="font-bold">{player.rankPoints.toLocaleString()}</p>
                        </div>
                        
                        <div className="text-center">
                          <p className="text-sm text-gray-400">Win Rate</p>
                          <p className="font-bold text-green-400">{winRate}%</p>
                        </div>
                        
                        <div className="text-center">
                          <p className="text-sm text-gray-400">Games</p>
                          <p className="font-bold">{player.totalGamesPlayed}</p>
                        </div>
                        
                        <Badge 
                          variant="outline" 
                          className={`${
                            RankingSystem.RANK_TIERS.find(t => t.name === player.rank)?.name === 'Legend' 
                              ? 'border-red-400 text-red-400'
                              : RankingSystem.RANK_TIERS.find(t => t.name === player.rank)?.name === 'Master'
                              ? 'border-purple-400 text-purple-400'
                              : 'border-orange-400 text-orange-400'
                          }`}
                        >
                          {getRankIcon(player.rank)} {player.rank}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {filteredData.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <Users className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p>No players found in this rank.</p>
              <p className="text-sm">Play ranked games to see more players!</p>
            </div>
          )}
        </Tabs>

        {/* Season Info */}
        <Card className="mt-6 bg-gray-800 border-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg">Current Season</h3>
                <p className="text-sm text-gray-400">Season resets in 15 days</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-400">Season Rewards</p>
                <p className="font-bold text-blue-400">Based on final rank</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}
