import { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import { Badge } from "../ui/badge";
import { useDominoGame } from "../../lib/stores/useDominoGame";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import PlayerProfile from "./PlayerProfile";
import Store from "./Store";
import Leaderboard from "./Leaderboard";
import DailyRewards from "./DailyRewards";
import { Coins, Gem, Trophy, Gift, Store as StoreIcon, Users } from "lucide-react";

export default function MainMenu() {
  const { setGameState, startNewGame } = useDominoGame();
  const { profile, checkDailyLogin } = usePlayerData();
  const [currentView, setCurrentView] = useState<'main' | 'profile' | 'store' | 'leaderboard' | 'rewards'>('main');

  // Check daily login on menu load
  useEffect(() => {
    checkDailyLogin();
  }, [checkDailyLogin]);

  const handlePlayCasual = () => {
    startNewGame('casual');
  };

  const handlePlayRanked = () => {
    startNewGame('ranked');
  };

  if (currentView === 'profile') {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <PlayerProfile onClose={() => setCurrentView('main')} />
      </div>
    );
  }

  if (currentView === 'store') {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <Store onClose={() => setCurrentView('main')} />
      </div>
    );
  }

  if (currentView === 'leaderboard') {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <Leaderboard onClose={() => setCurrentView('main')} />
      </div>
    );
  }

  if (currentView === 'rewards') {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <DailyRewards onClose={() => setCurrentView('main')} />
      </div>
    );
  }

  return (
    <div 
      className="fixed inset-0 flex items-center justify-center"
      style={{
        backgroundImage: 'url(/images/village-background.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <div className="absolute inset-0 bg-black/50"></div>
      <div className="relative w-full max-w-6xl mx-4 grid grid-cols-3 gap-8 h-screen p-8">
        
        {/* Left Column - Player Info & Currency */}
        <div className="flex flex-col gap-4">
          <Card className="bg-gradient-to-br from-amber-600/80 to-orange-600/80 backdrop-blur-md border-4 border-yellow-400/80 shadow-2xl">
            <CardContent className="p-6">
              <div className="text-center mb-6">
                <div 
                  className="w-20 h-20 mx-auto mb-4 rounded-full bg-cover bg-center border-4 border-white/80 shadow-lg"
                  style={{
                    backgroundImage: 'url(/images/character-avatar.png)'
                  }}
                ></div>
                <h2 className="text-2xl font-bold text-white drop-shadow-lg">{profile.username}</h2>
                <Badge className="mt-2 bg-yellow-400 text-black font-bold px-4 py-1 text-lg">
                  Level {profile.level}
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between text-white">
                  <div className="flex items-center gap-2">
                    <Coins className="h-5 w-5 text-yellow-400" />
                    <span>Coins</span>
                  </div>
                  <span className="font-bold">{profile.coins.toLocaleString()}</span>
                </div>
                
                <div className="flex items-center justify-between text-white">
                  <div className="flex items-center gap-2">
                    <Gem className="h-5 w-5 text-purple-400" />
                    <span>Gems</span>
                  </div>
                  <span className="font-bold">{profile.gems.toLocaleString()}</span>
                </div>
                
                <div className="flex items-center justify-between text-white">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-orange-400" />
                    <span>Rank</span>
                  </div>
                  <Badge variant="secondary">{profile.rank}</Badge>
                </div>
              </div>
              
              <Button 
                variant="outline" 
                className="w-full mt-4 border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black"
                onClick={() => setCurrentView('profile')}
              >
                View Profile
              </Button>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="space-y-2">
            <Button 
              variant="outline" 
              className="w-full border-green-400 text-green-400 hover:bg-green-400 hover:text-black"
              onClick={() => setCurrentView('rewards')}
            >
              <Gift className="h-4 w-4 mr-2" />
              Daily Rewards
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-black"
              onClick={() => setCurrentView('store')}
            >
              <StoreIcon className="h-4 w-4 mr-2" />
              Store
            </Button>
            
            <Button 
              variant="outline" 
              className="w-full border-purple-400 text-purple-400 hover:bg-purple-400 hover:text-black"
              onClick={() => setCurrentView('leaderboard')}
            >
              <Users className="h-4 w-4 mr-2" />
              Leaderboard
            </Button>
          </div>
        </div>

        {/* Center Column - Main Menu */}
        <div className="flex flex-col items-center justify-center">
          <div className="text-center mb-8">
            <h1 className="text-6xl font-bold text-white mb-4 bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
              DOMINO
            </h1>
            <h2 className="text-3xl font-bold text-white mb-2">CHAMPION</h2>
            <p className="text-xl text-gray-300">Interactive Domino Experience</p>
          </div>

          <div className="space-y-4 w-full max-w-md">
            <Button 
              size="lg" 
              className="w-full h-16 text-xl bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
              onClick={handlePlayCasual}
            >
              🎮 Play Casual
              <span className="block text-sm opacity-80">Earn XP & Level Up</span>
            </Button>
            
            <Button 
              size="lg" 
              className="w-full h-16 text-xl bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700"
              onClick={handlePlayRanked}
            >
              🏆 Play Ranked
              <span className="block text-sm opacity-80">Competitive Mode</span>
            </Button>
          </div>
        </div>

        {/* Right Column - Game Stats */}
        <div className="flex flex-col gap-4">
          <Card className="bg-black bg-opacity-30 border-blue-500">
            <CardContent className="p-4">
              <h3 className="text-lg font-bold text-white mb-4">Game Statistics</h3>
              
              <div className="space-y-3 text-white">
                <div className="flex justify-between">
                  <span>Games Played</span>
                  <span className="font-bold">{profile.totalGamesPlayed}</span>
                </div>
                
                <div className="flex justify-between">
                  <span>Wins</span>
                  <span className="font-bold text-green-400">{profile.totalWins}</span>
                </div>
                
                <div className="flex justify-between">
                  <span>Win Rate</span>
                  <span className="font-bold">
                    {profile.totalGamesPlayed > 0 
                      ? `${Math.round((profile.totalWins / profile.totalGamesPlayed) * 100)}%`
                      : '0%'
                    }
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span>Login Streak</span>
                  <span className="font-bold text-yellow-400">{profile.dailyLoginStreak} days</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-black bg-opacity-30 border-purple-500">
            <CardContent className="p-4">
              <h3 className="text-lg font-bold text-white mb-4">Progress</h3>
              
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-white mb-1">
                    <span>Level Progress</span>
                    <span>{profile.level}</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ 
                        width: `${Math.max(0, 100 - (profile.xpToNextLevel / 1000) * 100)}%` 
                      }}
                    />
                  </div>
                  <p className="text-sm text-gray-400 mt-1">
                    {Math.max(0, 1000 - profile.xpToNextLevel)} / 1000 XP
                  </p>
                </div>
                
                <div>
                  <div className="flex justify-between text-white mb-1">
                    <span>Rank Points</span>
                    <span>{profile.rankPoints}</span>
                  </div>
                  <Badge variant="outline" className="border-orange-400 text-orange-400">
                    {profile.rank}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
