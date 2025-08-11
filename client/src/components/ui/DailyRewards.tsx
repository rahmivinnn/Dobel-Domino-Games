import { useState, useEffect } from "react";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import { Progress } from "./progress";
import { usePlayerData, DailyReward } from "../../lib/stores/usePlayerData";
import { CurrencySystem } from "../../lib/domino/currencySystem";
import { Gift, Coins, Gem, Star, X, Calendar, Check } from "lucide-react";

interface DailyRewardsProps {
  onClose: () => void;
}

export default function DailyRewards({ onClose }: DailyRewardsProps) {
  const { profile, dailyRewards, claimDailyReward, checkDailyLogin } = usePlayerData();
  const [claimingReward, setClaimingReward] = useState<number | null>(null);

  useEffect(() => {
    checkDailyLogin();
  }, [checkDailyLogin]);

  const handleClaimReward = async (day: number) => {
    setClaimingReward(day);
    
    // Add animation delay
    setTimeout(() => {
      claimDailyReward(day);
      setClaimingReward(null);
    }, 1000);
  };

  const canClaimReward = (day: number) => {
    return day <= profile.dailyLoginStreak && !dailyRewards[day - 1]?.claimed;
  };

  const getRewardIcon = (reward: DailyReward['reward']) => {
    switch (reward.type) {
      case 'coins':
        return <Coins className="h-8 w-8 text-yellow-400" />;
      case 'gems':
        return <Gem className="h-8 w-8 text-purple-400" />;
      case 'xp':
        return <Star className="h-8 w-8 text-blue-400" />;
      case 'item':
        return <Gift className="h-8 w-8 text-green-400" />;
      default:
        return <Gift className="h-8 w-8 text-gray-400" />;
    }
  };

  const getRewardText = (reward: DailyReward['reward']) => {
    switch (reward.type) {
      case 'coins':
        return `${reward.amount} Coins`;
      case 'gems':
        return `${reward.amount} Gems`;
      case 'xp':
        return `${reward.amount} XP`;
      case 'item':
        return reward.item || 'Special Item';
      default:
        return 'Mystery Reward';
    }
  };

  return (
    <Card className="w-full max-w-5xl bg-black bg-opacity-90 border-green-500 text-white">
      <CardHeader className="border-b border-gray-700">
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl flex items-center gap-2">
            <Gift className="h-6 w-6 text-green-400" />
            Daily Rewards
          </CardTitle>
          <Button variant="outline" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        
        {/* Current Streak Info */}
        <Card className="bg-gray-800 border-yellow-500 mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Calendar className="h-8 w-8 text-yellow-400" />
                <div>
                  <h3 className="text-xl font-bold">Login Streak</h3>
                  <p className="text-gray-400">Keep logging in daily to maintain your streak!</p>
                </div>
              </div>
              
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-400 mb-1">
                  {profile.dailyLoginStreak}
                </div>
                <p className="text-sm text-gray-400">Day{profile.dailyLoginStreak !== 1 ? 's' : ''}</p>
              </div>
            </div>
            
            <div className="mt-4">
              <Progress 
                value={(profile.dailyLoginStreak / 7) * 100} 
                className="h-3"
              />
              <p className="text-sm text-gray-400 mt-1">
                {7 - profile.dailyLoginStreak} day{7 - profile.dailyLoginStreak !== 1 ? 's' : ''} until weekly bonus reset
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Weekly Rewards Grid */}
        <div className="grid grid-cols-7 gap-3 mb-6">
          {dailyRewards.map((reward, index) => {
            const day = index + 1;
            const isClaimed = reward.claimed;
            const canClaim = canClaimReward(day);
            const isLocked = day > profile.dailyLoginStreak;
            const isClaiming = claimingReward === day;

            return (
              <Card
                key={day}
                className={`
                  relative transition-all duration-300 transform hover:scale-105
                  ${isClaimed ? 'bg-green-800 border-green-500' : 
                    canClaim ? 'bg-yellow-800 border-yellow-500 animate-pulse' :
                    isLocked ? 'bg-gray-800 border-gray-600' : 'bg-gray-800 border-gray-600'}
                  ${isClaiming ? 'animate-bounce' : ''}
                `}
              >
                <CardContent className="p-3 text-center">
                  <div className="text-sm font-bold mb-2">Day {day}</div>
                  
                  <div className="mb-3 flex justify-center">
                    {getRewardIcon(reward.reward)}
                  </div>
                  
                  <div className="text-xs mb-3">
                    {getRewardText(reward.reward)}
                  </div>

                  {/* Special day 7 indicator */}
                  {day === 7 && (
                    <Badge variant="outline" className="border-purple-400 text-purple-400 text-xs mb-2">
                      BONUS
                    </Badge>
                  )}

                  {/* Status indicators */}
                  {isClaimed && (
                    <div className="absolute -top-2 -right-2 bg-green-500 rounded-full p-1">
                      <Check className="h-3 w-3 text-white" />
                    </div>
                  )}
                  
                  {canClaim && !isClaimed && (
                    <Button
                      size="sm"
                      className="w-full bg-yellow-600 hover:bg-yellow-700"
                      onClick={() => handleClaimReward(day)}
                      disabled={isClaiming}
                    >
                      {isClaiming ? '...' : 'Claim'}
                    </Button>
                  )}
                  
                  {isLocked && (
                    <div className="text-xs text-gray-500">
                      🔒 Locked
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Bonus Information */}
        <Card className="bg-gray-800 border-blue-500">
          <CardContent className="p-4">
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <Star className="h-5 w-5 text-blue-400" />
              Streak Bonuses
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <h4 className="font-bold text-yellow-400 mb-2">Login Bonus</h4>
                <p className="text-sm text-gray-400 mb-1">
                  Daily: +{profile.dailyLoginStreak * 25} coins
                </p>
                <p className="text-xs text-gray-500">
                  Bonus increases with streak length
                </p>
              </div>
              
              <div className="text-center">
                <h4 className="font-bold text-purple-400 mb-2">Weekly Completion</h4>
                <p className="text-sm text-gray-400 mb-1">
                  Complete all 7 days for extra gems!
                </p>
                <p className="text-xs text-gray-500">
                  Resets every Sunday
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tips Section */}
        <Card className="mt-6 bg-gray-800 border-gray-600">
          <CardContent className="p-4">
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <Gift className="h-5 w-5 text-green-400" />
              Tips
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-400">
              <div>
                <p className="font-bold text-white mb-1">Daily Login</p>
                <p>Log in every day to maintain your streak and earn increasing bonuses.</p>
              </div>
              
              <div>
                <p className="font-bold text-white mb-1">Weekly Bonus</p>
                <p>Day 7 always contains premium gems - don't miss it!</p>
              </div>
              
              <div>
                <p className="font-bold text-white mb-1">Streak Recovery</p>
                <p>Missing a day will reset your streak, but rewards will be available again.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="mt-6 flex justify-center">
          <Button onClick={onClose} className="px-8">
            Close
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
