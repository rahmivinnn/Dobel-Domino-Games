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

  const currentRank = getRankFromPoints(profile.rankPoints);
  const { rankPoints, level, totalWins: gamesWon, totalGamesPlayed: gamesPlayed } = profile;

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
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="rounded-xl shadow-2xl border border-amber-800/50 w-72 h-80 relative overflow-hidden"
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
        {/* Header - Compact */}
        <div className="bg-gradient-to-r from-amber-700 via-yellow-700 to-orange-700 p-2 relative">
          <button
            onClick={onClose}
            className="absolute top-1 right-1 bg-white/20 hover:bg-white/30 p-1 rounded-full transition-colors"
          >
            <X className="w-4 h-4 text-white" />
          </button>
          
          <div className="flex items-center gap-2 pr-8">
            <div className="p-1 bg-white/20 rounded">
              <Trophy className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white">Leaderboard</h2>
              <p className="text-white/80 text-xs">Season Rankings</p>
            </div>
          </div>
        </div>

        {/* Tabs - Compact */}
        <div className="flex border-b border-amber-500/30">
          {[
            { id: 'global', label: 'Global', icon: Trophy },
            { id: 'seasonal', label: 'Rewards', icon: Award }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center gap-1 py-2 px-3 transition-colors ${
                activeTab === tab.id
                  ? 'bg-amber-600/50 text-white border-b-2 border-amber-400'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="font-semibold text-xs">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content - Ultra Compact */}
        <div className="p-2 overflow-hidden" style={{ height: 'calc(100% - 100px)' }}>
          {activeTab === 'global' && (
            <div className="space-y-1">
              {leaderboardData.slice(0, 8).map((entry) => (
                <div
                  key={entry.rank}
                  className={`flex items-center justify-between p-1 rounded text-xs ${
                    entry.isCurrentUser 
                      ? 'bg-yellow-600/30 border border-yellow-500/50' 
                      : 'bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <span className="text-white font-bold w-4">{entry.rank}</span>
                      <div 
                        className="w-4 h-4 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: getRankColor(entry.tier) }}
                      >
                        {React.createElement(getRankIcon(entry.tier), { className: 'w-2 h-2 text-white' })}
                      </div>
                    </div>
                    <div>
                      <div className="text-white font-bold text-xs">{entry.username}</div>
                      <div className="text-white/70 text-xs">{entry.tier}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-white font-bold text-xs">{entry.rankPoints}</div>
                    <div className="text-white/70 text-xs">{entry.winRate}% WR</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'seasonal' && (
            <div className="space-y-1">
              <h3 className="text-white text-sm font-bold mb-2">Season Rewards</h3>
              {RANK_TIERS.slice(0, 6).map((tier, index) => (
                <div key={tier.name} className="bg-white/5 p-1 rounded">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <div 
                        className="w-4 h-4 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: tier.color }}
                      >
                        {React.createElement(tier.icon, { className: 'w-2 h-2 text-white' })}
                      </div>
                      <span className="text-white font-bold text-xs">{tier.name}</span>
                    </div>
                    <div className="text-white/70 text-xs">
                      {tier.name === 'Legend' ? '500 Gems' :
                       tier.name === 'Master' ? '300 Gems' :
                       tier.name === 'Diamond' ? '200 Gems' :
                       tier.name === 'Platinum' ? '150 Gems' :
                       tier.name === 'Gold' ? '100 Gems' : '50 Gems'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}