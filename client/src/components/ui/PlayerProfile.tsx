import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import { Progress } from "./progress";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { Coins, Gem, Trophy, Star, Calendar, Target, Award, X } from "lucide-react";

interface PlayerProfileProps {
  onClose: () => void;
}

export default function PlayerProfile({ onClose }: PlayerProfileProps) {
  const { profile } = usePlayerData();

  const winRate = profile.totalGamesPlayed > 0 
    ? Math.round((profile.totalWins / profile.totalGamesPlayed) * 100) 
    : 0;

  return (
    <Card className="w-full max-w-4xl bg-black bg-opacity-90 border-yellow-500 text-white">
      <CardHeader className="border-b border-gray-700">
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl">Player Profile</CardTitle>
          <Button variant="outline" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        <div className="grid grid-cols-2 gap-8">
          
          {/* Left Column - Basic Info */}
          <div className="space-y-6">
            <div className="text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full mx-auto mb-4 flex items-center justify-center">
                <span className="text-3xl">👤</span>
              </div>
              <h2 className="text-2xl font-bold">{profile.username}</h2>
              <Badge variant="outline" className="mt-2 border-yellow-400 text-yellow-400">
                Level {profile.level}
              </Badge>
            </div>

            {/* Level Progress */}
            <Card className="bg-gray-800 border-gray-600">
              <CardContent className="p-4">
                <div className="flex justify-between items-center mb-2">
                  <span>Level Progress</span>
                  <span className="text-sm text-gray-400">
                    {Math.max(0, 1000 - profile.xpToNextLevel)} / 1000 XP
                  </span>
                </div>
                <Progress 
                  value={Math.max(0, 100 - (profile.xpToNextLevel / 1000) * 100)} 
                  className="h-3"
                />
              </CardContent>
            </Card>

            {/* Currency */}
            <Card className="bg-gray-800 border-gray-600">
              <CardContent className="p-4">
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Coins className="h-5 w-5 text-yellow-400" />
                  Currency
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="flex items-center gap-2">
                      <Coins className="h-4 w-4 text-yellow-400" />
                      Coins
                    </span>
                    <span className="font-bold">{profile.coins.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-2">
                      <Gem className="h-4 w-4 text-purple-400" />
                      Gems
                    </span>
                    <span className="font-bold">{profile.gems.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Login Info */}
            <Card className="bg-gray-800 border-gray-600">
              <CardContent className="p-4">
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-green-400" />
                  Login Status
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Daily Streak</span>
                    <span className="font-bold text-yellow-400">{profile.dailyLoginStreak} days</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Login</span>
                    <span className="text-sm text-gray-400">
                      {profile.lastLoginDate || 'Never'}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Stats & Achievements */}
          <div className="space-y-6">
            
            {/* Rank Info */}
            <Card className="bg-gray-800 border-gray-600">
              <CardContent className="p-4">
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-orange-400" />
                  Ranking
                </h3>
                <div className="space-y-3">
                  <div className="text-center">
                    <Badge 
                      variant="outline" 
                      className="text-lg px-4 py-2 border-orange-400 text-orange-400"
                    >
                      {profile.rank}
                    </Badge>
                    <p className="text-sm text-gray-400 mt-1">
                      {profile.rankPoints} Rank Points
                    </p>
                  </div>
                  <div className="flex justify-between">
                    <span>Seasonal Rank</span>
                    <Badge variant="secondary">{profile.seasonalRank}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Game Statistics */}
            <Card className="bg-gray-800 border-gray-600">
              <CardContent className="p-4">
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Target className="h-5 w-5 text-blue-400" />
                  Game Statistics
                </h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Games Played</span>
                    <span className="font-bold">{profile.totalGamesPlayed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Wins</span>
                    <span className="font-bold text-green-400">{profile.totalWins}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Losses</span>
                    <span className="font-bold text-red-400">{profile.totalLosses}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Win Rate</span>
                    <span className="font-bold">{winRate}%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Premium Status */}
            <Card className="bg-gray-800 border-gray-600">
              <CardContent className="p-4">
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Star className="h-5 w-5 text-purple-400" />
                  Premium Status
                </h3>
                <div className="text-center">
                  {profile.isPremiumMember ? (
                    <div>
                      <Badge variant="outline" className="border-purple-400 text-purple-400 mb-2">
                        Premium Member
                      </Badge>
                      <p className="text-sm text-gray-400">
                        Expires: {profile.premiumExpiry}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <Badge variant="outline" className="border-gray-500 text-gray-400 mb-2">
                        Free Member
                      </Badge>
                      <Button variant="outline" size="sm" className="border-purple-400 text-purple-400">
                        Upgrade to Premium
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Achievements */}
            <Card className="bg-gray-800 border-gray-600">
              <CardContent className="p-4">
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Award className="h-5 w-5 text-yellow-400" />
                  Achievements
                </h3>
                <div className="space-y-2">
                  {profile.achievements.length > 0 ? (
                    profile.achievements.map((achievement, index) => (
                      <Badge key={index} variant="outline" className="mr-2 mb-2">
                        {achievement}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-gray-400 text-sm">No achievements yet. Keep playing!</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <Button onClick={onClose} className="px-8">
            Close Profile
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
