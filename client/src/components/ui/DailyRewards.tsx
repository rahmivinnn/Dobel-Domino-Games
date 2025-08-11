import React, { useState, useEffect } from 'react';
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import { Progress } from "./progress";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { Coins, Gem, Gift, Calendar, Check, X, Star, Trophy } from "lucide-react";

interface DailyReward {
  day: number;
  type: 'coins' | 'gems' | 'booster' | 'special';
  amount: number;
  item?: string;
  claimed: boolean;
  special?: boolean;
}

interface DailyRewardsProps {
  onClose: () => void;
}

export default function DailyRewards({ onClose }: DailyRewardsProps) {
  const { profile, updateProfile } = usePlayerData();
  const [rewards, setRewards] = useState<DailyReward[]>([]);
  const [claimAnimation, setClaimAnimation] = useState<number | null>(null);

  // Initialize weekly rewards
  useEffect(() => {
    const weeklyRewards: DailyReward[] = [
      { day: 1, type: 'coins', amount: 100, claimed: false },
      { day: 2, type: 'coins', amount: 150, claimed: false },
      { day: 3, type: 'gems', amount: 10, claimed: false },
      { day: 4, type: 'coins', amount: 200, claimed: false },
      { day: 5, type: 'booster', amount: 1, item: '2x XP Booster', claimed: false },
      { day: 6, type: 'gems', amount: 20, claimed: false },
      { day: 7, type: 'special', amount: 500, item: 'Weekly Bonus', claimed: false, special: true },
    ];

    // Mark rewards as claimed based on login streak
    const updatedRewards = weeklyRewards.map((reward) => ({
      ...reward,
      claimed: reward.day <= profile.dailyLoginStreak
    }));

    setRewards(updatedRewards);
  }, [profile.dailyLoginStreak]);

  // Handle reward claim
  const handleClaimReward = async (reward: DailyReward) => {
    if (reward.claimed || reward.day !== profile.dailyLoginStreak + 1) return;

    setClaimAnimation(reward.day);

    // Update player profile based on reward type
    const updates: any = {
      dailyLoginStreak: profile.dailyLoginStreak + 1,
      lastLoginDate: new Date().toISOString()
    };

    switch (reward.type) {
      case 'coins':
        updates.coins = profile.coins + reward.amount;
        break;
      case 'gems':
        updates.gems = profile.gems + reward.amount;
        break;
      case 'booster':
        // In a real implementation, this would add a booster to inventory
        updates.coins = profile.coins + 50; // Placeholder reward
        break;
      case 'special':
        updates.coins = profile.coins + reward.amount;
        updates.gems = profile.gems + 25; // Bonus gems for special reward
        break;
    }

    await updateProfile(updates);

    // Update local state
    setRewards(prev => prev.map(r => 
      r.day === reward.day ? { ...r, claimed: true } : r
    ));

    // Clear animation after delay
    setTimeout(() => {
      setClaimAnimation(null);
    }, 1500);
  };

  // Get reward icon
  const getRewardIcon = (reward: DailyReward) => {
    switch (reward.type) {
      case 'coins':
        return <Coins className="w-6 h-6 text-yellow-500" />;
      case 'gems':
        return <Gem className="w-6 h-6 text-purple-500" />;
      case 'booster':
        return <Star className="w-6 h-6 text-blue-500" />;
      case 'special':
        return <Trophy className="w-6 h-6 text-orange-500" />;
      default:
        return <Gift className="w-6 h-6 text-gray-500" />;
    }
  };

  // Get reward display text
  const getRewardText = (reward: DailyReward) => {
    switch (reward.type) {
      case 'coins':
        return `${reward.amount} Coins`;
      case 'gems':
        return `${reward.amount} Gems`;
      case 'booster':
        return reward.item || 'Booster';
      case 'special':
        return reward.item || 'Special Reward';
      default:
        return 'Mystery Reward';
    }
  };

  // Calculate progress for next week
  const progressToNextWeek = (profile.dailyLoginStreak % 7) * (100 / 7);
  const nextRewardDay = (profile.dailyLoginStreak % 7) + 1;

  return (
    <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-gradient-to-b from-orange-900 to-red-900 text-white">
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
            <Calendar className="w-6 h-6 mr-2" />
            Daily Rewards
          </CardTitle>
          
          {/* Current streak display */}
          <div className="mt-4 bg-white bg-opacity-10 rounded-lg p-4">
            <div className="text-sm opacity-80 mb-2">Current Login Streak</div>
            <div className="text-3xl font-bold text-yellow-300 mb-2">
              {profile.dailyLoginStreak} Days
            </div>
            <Progress value={progressToNextWeek} className="h-2 mb-2" />
            <div className="text-xs opacity-80">
              {nextRewardDay <= 7 ? `Next reward: Day ${nextRewardDay}` : 'Week completed!'}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Weekly rewards grid */}
        <div>
          <h3 className="text-lg font-semibold mb-4 text-center">Weekly Rewards Calendar</h3>
          
          <div className="grid grid-cols-7 gap-2 mb-6">
            {rewards.map((reward) => {
              const canClaim = reward.day === profile.dailyLoginStreak + 1 && !reward.claimed;
              const isActive = reward.day <= profile.dailyLoginStreak + 1;
              const isClaimed = reward.claimed;
              const isAnimating = claimAnimation === reward.day;

              return (
                <div
                  key={reward.day}
                  className={`relative aspect-square rounded-lg border-2 transition-all duration-300 ${
                    reward.special 
                      ? 'bg-gradient-to-br from-yellow-500 to-orange-500 border-yellow-300' 
                      : isClaimed
                      ? 'bg-green-600 border-green-400'
                      : canClaim
                      ? 'bg-blue-600 border-blue-300 animate-pulse cursor-pointer hover:scale-105'
                      : isActive
                      ? 'bg-gray-600 border-gray-400'
                      : 'bg-gray-800 border-gray-600'
                  } ${isAnimating ? 'animate-bounce scale-110' : ''}`}
                  onClick={() => canClaim && handleClaimReward(reward)}
                >
                  {/* Day number */}
                  <div className="absolute top-1 left-1 text-xs font-bold">
                    {reward.day}
                  </div>

                  {/* Reward icon and amount */}
                  <div className="flex flex-col items-center justify-center h-full p-1">
                    <div className="mb-1">
                      {getRewardIcon(reward)}
                    </div>
                    <div className="text-xs text-center font-semibold">
                      {reward.amount}
                    </div>
                  </div>

                  {/* Claimed checkmark */}
                  {isClaimed && (
                    <div className="absolute top-0 right-0 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center transform translate-x-1 -translate-y-1">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}

                  {/* Special reward indicator */}
                  {reward.special && (
                    <div className="absolute -top-1 -right-1">
                      <Star className="w-4 h-4 text-yellow-300 animate-spin" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Reward details */}
          <div className="space-y-3">
            {rewards.map((reward) => (
              <div
                key={reward.day}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  reward.claimed
                    ? 'bg-green-600 bg-opacity-30 border border-green-400'
                    : reward.day === profile.dailyLoginStreak + 1
                    ? 'bg-blue-600 bg-opacity-30 border border-blue-400'
                    : 'bg-white bg-opacity-10'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    reward.special ? 'bg-yellow-500' : 'bg-gray-600'
                  }`}>
                    <span className="text-sm font-bold">
                      {reward.day}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {getRewardIcon(reward)}
                    <span className="font-medium">{getRewardText(reward)}</span>
                    {reward.special && (
                      <Badge className="bg-yellow-600 text-white">
                        Special!
                      </Badge>
                    )}
                  </div>
                </div>

                <div>
                  {reward.claimed ? (
                    <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300">
                      <Check className="w-3 h-3 mr-1" />
                      Claimed
                    </Badge>
                  ) : reward.day === profile.dailyLoginStreak + 1 ? (
                    <Button
                      onClick={() => handleClaimReward(reward)}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                      size="sm"
                    >
                      Claim
                    </Button>
                  ) : reward.day <= profile.dailyLoginStreak ? (
                    <Badge variant="outline" className="bg-gray-100 text-gray-700 border-gray-300">
                      Missed
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-gray-400 border-gray-400">
                      Locked
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bonus information */}
        <div className="bg-white bg-opacity-10 rounded-lg p-4">
          <h4 className="font-semibold mb-2 text-yellow-300">💡 Streak Bonus Tips</h4>
          <ul className="text-sm space-y-1 text-gray-200">
            <li>• Log in daily to maintain your streak</li>
            <li>• Day 7 rewards are always special bonuses</li>
            <li>• Missed days will reset your streak</li>
            <li>• Complete a full week for maximum rewards</li>
          </ul>
        </div>

        {/* Monthly calendar preview */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg p-4">
          <h4 className="font-semibold mb-2 text-center">🎁 Coming Soon: Monthly Rewards</h4>
          <p className="text-sm text-center opacity-90">
            Complete daily streaks to unlock exclusive monthly rewards and achievements!
          </p>
        </div>
      </CardContent>
    </Card>
  );
}