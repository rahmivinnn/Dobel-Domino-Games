import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { Button } from "./button";
import { Trophy, Star, Target, Crown, X, Award, Flame, Zap } from "lucide-react";
import { usePlayerData } from "../../lib/stores/usePlayerData";

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  category: 'game' | 'social' | 'milestone';
  progress: number;
  maxProgress: number;
  isCompleted: boolean;
  reward: {
    xp?: number;
    coins?: number;
    gems?: number;
  };
}

interface AchievementsProps {
  onClose: () => void;
}

export default function Achievements({ onClose }: AchievementsProps) {
  const { profile, updateProfile } = usePlayerData();
  const [selectedTab, setSelectedTab] = useState<'game' | 'social' | 'milestone'>('game');
  const [claimedRewards, setClaimedRewards] = useState<string[]>([]);

  // Mock achievements data
  const achievements: Achievement[] = [
    // Game Achievements
    { 
      id: 'first_win', 
      name: 'First Victory', 
      description: 'Win your first domino game',
      icon: <Trophy className="w-6 h-6 text-yellow-500" />,
      category: 'game',
      progress: profile.totalWins > 0 ? 1 : 0,
      maxProgress: 1,
      isCompleted: profile.totalWins > 0,
      reward: { xp: 100, coins: 50 }
    },
    {
      id: 'win_streak_5',
      name: 'Hot Streak',
      description: 'Win 5 games in a row',
      icon: <Flame className="w-6 h-6 text-orange-500" />,
      category: 'game',
      progress: Math.min(profile.totalWins >= 5 ? 5 : 0, 5),
      maxProgress: 5,
      isCompleted: profile.totalWins >= 5,
      reward: { xp: 250, coins: 150 }
    },
    {
      id: 'total_wins_10',
      name: 'Domino Warrior',
      description: 'Win 10 total games',
      icon: <Star className="w-6 h-6 text-blue-500" />,
      category: 'game',
      progress: Math.min(profile.totalWins, 10),
      maxProgress: 10,
      isCompleted: profile.totalWins >= 10,
      reward: { xp: 300, coins: 200 }
    },
    {
      id: 'total_wins_50',
      name: 'Domino Master',
      description: 'Win 50 total games',
      icon: <Crown className="w-6 h-6 text-purple-500" />,
      category: 'game',
      progress: Math.min(profile.totalWins, 50),
      maxProgress: 50,
      isCompleted: profile.totalWins >= 50,
      reward: { xp: 500, gems: 25 }
    },
    {
      id: 'ranked_bronze',
      name: 'Bronze Tier',
      description: 'Reach Bronze rank in competitive play',
      icon: <Award className="w-6 h-6 text-orange-600" />,
      category: 'game',
      progress: profile.rank !== 'Unranked' ? 1 : 0,
      maxProgress: 1,
      isCompleted: profile.rank !== 'Unranked',
      reward: { xp: 200, coins: 100 }
    },
    {
      id: 'perfect_game',
      name: 'Perfect Play',
      description: 'Win a game without your opponent scoring',
      icon: <Zap className="w-6 h-6 text-yellow-400" />,
      category: 'game',
      progress: 0, // This would need specific game tracking
      maxProgress: 1,
      isCompleted: false,
      reward: { xp: 400, gems: 15 }
    },

    // Social Achievements
    {
      id: 'add_first_friend',
      name: 'Social Butterfly',
      description: 'Add your first friend',
      icon: <Star className="w-6 h-6 text-green-500" />,
      category: 'social',
      progress: 0, // This would come from friends system
      maxProgress: 1,
      isCompleted: false,
      reward: { xp: 100, coins: 75 }
    },
    {
      id: 'play_with_friend',
      name: 'Team Player',
      description: 'Play 5 games with friends',
      icon: <Trophy className="w-6 h-6 text-blue-500" />,
      category: 'social',
      progress: 0,
      maxProgress: 5,
      isCompleted: false,
      reward: { xp: 200, coins: 150 }
    },
    {
      id: 'invite_friends',
      name: 'Recruiter',
      description: 'Invite 3 friends to join the game',
      icon: <Crown className="w-6 h-6 text-pink-500" />,
      category: 'social',
      progress: 0,
      maxProgress: 3,
      isCompleted: false,
      reward: { xp: 300, gems: 20 }
    },

    // Milestone Achievements
    {
      id: 'level_10',
      name: 'Rising Star',
      description: 'Reach level 10',
      icon: <Star className="w-6 h-6 text-yellow-500" />,
      category: 'milestone',
      progress: Math.min(profile.level, 10),
      maxProgress: 10,
      isCompleted: profile.level >= 10,
      reward: { xp: 500, coins: 250 }
    },
    {
      id: 'level_25',
      name: 'Veteran Player',
      description: 'Reach level 25',
      icon: <Crown className="w-6 h-6 text-purple-600" />,
      category: 'milestone',
      progress: Math.min(profile.level, 25),
      maxProgress: 25,
      isCompleted: profile.level >= 25,
      reward: { xp: 1000, gems: 50 }
    },
    {
      id: 'total_xp_5000',
      name: 'Experience Master',
      description: 'Earn 5000 total XP',
      icon: <Zap className="w-6 h-6 text-blue-400" />,
      category: 'milestone',
      progress: Math.min(profile.xp, 5000),
      maxProgress: 5000,
      isCompleted: profile.xp >= 5000,
      reward: { coins: 500, gems: 30 }
    }
  ];

  const getAchievementsByCategory = (category: 'game' | 'social' | 'milestone') => {
    return achievements.filter(achievement => achievement.category === category);
  };

  const handleClaimReward = (achievement: Achievement) => {
    if (!achievement.isCompleted || claimedRewards.includes(achievement.id)) return;

    // Add rewards to player profile
    const updates: any = {};
    if (achievement.reward.xp) {
      updates.xp = profile.xp + achievement.reward.xp;
    }
    if (achievement.reward.coins) {
      updates.coins = profile.coins + achievement.reward.coins;
    }
    if (achievement.reward.gems) {
      updates.gems = profile.gems + achievement.reward.gems;
    }
    
    if (Object.keys(updates).length > 0) {
      updateProfile(updates);
    }

    // Mark as claimed
    setClaimedRewards(prev => [...prev, achievement.id]);
    
    console.log(`Achievement "${achievement.name}" reward claimed!`);
  };

  const renderAchievement = (achievement: Achievement) => {
    const isRewardClaimed = claimedRewards.includes(achievement.id);
    const progressPercentage = (achievement.progress / achievement.maxProgress) * 100;

    return (
      <Card 
        key={achievement.id}
        className={`relative transition-all duration-200 hover:shadow-lg ${
          achievement.isCompleted ? 'border-green-400 bg-green-50' : 'bg-white'
        }`}
      >
        <CardContent className="p-4 flex flex-col items-center text-center">
          {/* Icon */}
          <div className={`mb-2 p-2 rounded-full ${
            achievement.isCompleted ? 'bg-green-100' : 'bg-gray-100'
          }`}>
            {achievement.icon}
          </div>

          {/* Title & Description */}
          <h4 className="font-bold text-sm text-gray-800 mb-1">
            {achievement.name}
          </h4>
          <p className="text-xs text-gray-600 mb-2">
            {achievement.description}
          </p>

          {/* Progress */}
          {achievement.maxProgress > 1 && (
            <div className="w-full mb-2">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>{achievement.progress}</span>
                <span>{achievement.maxProgress}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full transition-all duration-300 ${
                    achievement.isCompleted ? 'bg-green-500' : 'bg-blue-500'
                  }`}
                  style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                />
              </div>
            </div>
          )}

          {/* Reward */}
          <div className="text-xs text-gray-600 mb-2">
            Reward: {achievement.reward.xp && `${achievement.reward.xp} XP `}
            {achievement.reward.coins && `${achievement.reward.coins} Coins `}
            {achievement.reward.gems && `${achievement.reward.gems} Gems`}
          </div>

          {/* Status/Claim Button */}
          {achievement.isCompleted ? (
            isRewardClaimed ? (
              <Badge className="bg-gray-500 text-white text-xs">
                Claimed
              </Badge>
            ) : (
              <Button
                size="sm"
                onClick={() => handleClaimReward(achievement)}
                className="bg-green-600 hover:bg-green-700 text-white text-xs"
              >
                Claim Reward
              </Button>
            )
          ) : (
            <Badge variant="outline" className="text-gray-500 text-xs">
              In Progress
            </Badge>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden bg-gradient-to-b from-purple-900 to-indigo-900 text-white">
      <CardHeader className="relative">
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="absolute top-2 right-2 text-white hover:bg-white hover:bg-opacity-20"
        >
          <X className="w-4 h-4" />
        </Button>
        
        <CardTitle className="text-2xl flex items-center justify-center">
          <Trophy className="w-6 h-6 mr-2" />
          Achievements
        </CardTitle>
        
        {/* Stats Summary */}
        <div className="flex justify-center gap-4 mt-4 text-sm">
          {['game', 'social', 'milestone'].map(category => {
            const categoryAchievements = getAchievementsByCategory(category as any);
            const completed = categoryAchievements.filter(a => a.isCompleted).length;
            const total = categoryAchievements.length;
            
            return (
              <div key={category} className="text-center">
                <div className="font-bold text-yellow-300">{completed}/{total}</div>
                <div className="text-xs opacity-80 capitalize">{category}</div>
              </div>
            );
          })}
        </div>
      </CardHeader>

      <CardContent className="overflow-y-auto max-h-[70vh]">
        <Tabs value={selectedTab} onValueChange={(value) => setSelectedTab(value as any)} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="game" className="flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              Game
            </TabsTrigger>
            <TabsTrigger value="social" className="flex items-center gap-2">
              <Star className="w-4 h-4" />
              Social
            </TabsTrigger>
            <TabsTrigger value="milestone" className="flex items-center gap-2">
              <Crown className="w-4 h-4" />
              Milestones
            </TabsTrigger>
          </TabsList>

          <TabsContent value="game" className="space-y-4">
            <h3 className="text-lg font-semibold">Game Achievements</h3>
            <div className="grid grid-cols-3 gap-4">
              {getAchievementsByCategory('game').map(renderAchievement)}
            </div>
          </TabsContent>

          <TabsContent value="social" className="space-y-4">
            <h3 className="text-lg font-semibold">Social Achievements</h3>
            <div className="grid grid-cols-3 gap-4">
              {getAchievementsByCategory('social').map(renderAchievement)}
            </div>
          </TabsContent>

          <TabsContent value="milestone" className="space-y-4">
            <h3 className="text-lg font-semibold">Milestone Achievements</h3>
            <div className="grid grid-cols-3 gap-4">
              {getAchievementsByCategory('milestone').map(renderAchievement)}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}