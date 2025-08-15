import React, { useState, useEffect } from 'react';
import { Trophy, Medal, Award, Crown, Users, X } from 'lucide-react';
import { usePlayerData } from '../../lib/stores/usePlayerData';

interface LeaderboardEntry {
  rank: number;
  username: string;
  rankPoints: number;
  tier: string;
  level: number;
  winRate: number;
  gamesPlayed: number;
  avatar?: string;
  badge?: string;
  isCurrentUser?: boolean;
}

interface LeaderboardSystemProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LeaderboardSystem({ isOpen, onClose }: LeaderboardSystemProps) {
  const { profile } = usePlayerData();
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);
  const [activeTab, setActiveTab] = useState<'global' | 'seasonal'>('global');

  const RANK_TIERS = [
    { name: 'Bronze', min: 0, max: 499, color: '#CD7F32', icon: Medal },
    { name: 'Silver', min: 500, max: 999, color: '#C0C0C0', icon: Medal },
    { name: 'Gold', min: 1000, max: 1499, color: '#FFD700', icon: Award },
    { name: 'Platinum', min: 1500, max: 1999, color: '#E5E4E2', icon: Award },
    { name: 'Diamond', min: 2000, max: 2499, color: '#B9F2FF', icon: Trophy },
    { name: 'Master', min: 2500, max: 2999, color: '#9932CC', icon: Crown },
    { name: 'Legend', min: 3000, max: Infinity, color: '#FF6347', icon: Trophy }
  ];

  function getRankFromPoints(points: number): string {
    const tier = RANK_TIERS.find(t => points >= t.min && points <= t.max);
    return tier?.name || 'Bronze';
  }

  const currentRank = getRankFromPoints(profile.rankPoints);
  const { rankPoints, level, totalWins: gamesWon, totalGamesPlayed: gamesPlayed } = profile;

  useEffect(() => {
    generateLeaderboardData();
  }, [activeTab, rankPoints]);

  const generateLeaderboardData = () => {
    const mockData: LeaderboardEntry[] = [];
    const currentUserEntry: LeaderboardEntry = {
      rank: 0,
      username: 'Player',
      rankPoints: rankPoints,
      tier: currentRank,
      level: level,
      winRate: gamesPlayed > 0 ? Math.round((gamesWon / gamesPlayed) * 100) : 0,
      gamesPlayed: gamesPlayed,
      isCurrentUser: true
    };

    // Generate top players
    for (let i = 1; i <= 10; i++) {
      let points = 3500 - (i * 200) + Math.floor(Math.random() * 100);
      points = Math.max(points, 0);
      const tier = getRankFromPoints(points);
      
      mockData.push({
        rank: i,
        username: `Player${1000 + i}`,
        rankPoints: points,
        tier: tier,
        level: Math.floor(points / 100) + Math.floor(Math.random() * 20),
        winRate: Math.floor(Math.random() * 40) + 60,
        gamesPlayed: Math.floor(Math.random() * 500) + 100,
        avatar: `avatar_${(i % 5) + 1}`,
        badge: tier === 'Legend' || tier === 'Master' ? 'premium' : undefined
      });
    }

    // Insert current user at appropriate position
    let userRank = 1;
    for (let i = 0; i < mockData.length; i++) {
      if (rankPoints >= mockData[i].rankPoints) {
        userRank = i + 1;
        break;
      }
      userRank = mockData.length + 1;
    }

    currentUserEntry.rank = userRank;
    if (userRank <= 10) {
      mockData.splice(userRank - 1, 0, currentUserEntry);
      for (let i = userRank; i < mockData.length; i++) {
        mockData[i].rank = i + 1;
      }
    }

    setLeaderboardData(mockData.slice(0, 10));
  };

  const getRankIcon = (tier: string) => {
    const rankTier = RANK_TIERS.find(t => t.name === tier);
    if (!rankTier) return Medal;
    return rankTier.icon;
  };

  const getRankColor = (tier: string) => {
    const rankTier = RANK_TIERS.find(t => t.name === tier);
    return rankTier?.color || '#CD7F32';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-xs mx-auto bg-gradient-to-br from-amber-900 to-orange-900 rounded-2xl border-4 border-yellow-600 shadow-2xl overflow-hidden h-80 flex flex-col">
        {/* Header */}
        <div className="relative p-3 border-b-2 border-yellow-600/50">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <h2 className="text-yellow-300 text-xl font-bold tracking-wide" style={{
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
          }}>
            Leaderboard
          </h2>
        </div>

        {/* Content */}
        <div className="p-2 flex-1 overflow-y-auto">
          <div className="space-y-2">
            {leaderboardData.slice(0, 5).map((entry) => {
              const RankIcon = getRankIcon(entry.tier);
              return (
                <div
                  key={entry.rank}
                  className={`bg-black/20 rounded-lg p-2 border border-yellow-600/30 ${
                    entry.isCurrentUser ? 'ring-2 ring-yellow-400' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-yellow-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-xs">#{entry.rank}</span>
                      </div>
                      <div>
                        <h4 className="text-white font-bold text-sm">{entry.username}</h4>
                        <div className="flex items-center gap-1">
                          <RankIcon className="w-3 h-3" style={{ color: getRankColor(entry.tier) }} />
                          <span className="text-yellow-300 text-xs">{entry.tier}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-white font-bold text-sm">{entry.rankPoints}</div>
                      <div className="text-yellow-300 text-xs">Lv.{entry.level}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}