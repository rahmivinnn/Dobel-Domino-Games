import React, { useState, useEffect } from 'react';
import { Trophy, Star, Crown, Medal, ChevronLeft, ChevronRight, Users, Award, Target } from 'lucide-react';
import { useEconomy } from '../../lib/stores/useEconomy';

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

const LeaderboardSystem: React.FC<LeaderboardSystemProps> = ({ isOpen, onClose }) => {
  const { rankPoints, currentRank, level, gamesPlayed, gamesWon } = useEconomy();
  const [activeTab, setActiveTab] = useState<'global' | 'seasonal' | 'tournament'>('global');
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardEntry[]>([]);

  // Rank tiers sesuai dokumen
  const RANK_TIERS = [
    { name: 'Bronze', min: 0, max: 499, color: '#CD7F32', icon: Medal },
    { name: 'Silver', min: 500, max: 999, color: '#C0C0C0', icon: Medal },
    { name: 'Gold', min: 1000, max: 1499, color: '#FFD700', icon: Star },
    { name: 'Platinum', min: 1500, max: 1999, color: '#E5E4E2', icon: Star },
    { name: 'Diamond', min: 2000, max: 2499, color: '#B9F2FF', icon: Award },
    { name: 'Master', min: 2500, max: 2999, color: '#9932CC', icon: Crown },
    { name: 'Legend', min: 3000, max: Infinity, color: '#FF6347', icon: Trophy }
  ];

  useEffect(() => {
    generateLeaderboardData();
  }, [activeTab, rankPoints]);

  const generateLeaderboardData = () => {
    // Generate mock leaderboard data for demo purposes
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
    for (let i = 1; i <= 100; i++) {
      let points = 3500 - (i * 30) + Math.floor(Math.random() * 50);
      points = Math.max(points, 0);

      const tier = RANK_TIERS.find(t => points >= t.min && points <= t.max)?.name || 'Bronze';
      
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
    if (userRank <= 100) {
      mockData.splice(userRank - 1, 0, currentUserEntry);
      // Adjust ranks after insertion
      for (let i = userRank; i < mockData.length; i++) {
        mockData[i].rank = i + 1;
      }
    }

    setLeaderboardData(mockData.slice(0, 100));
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

  const getTopRankStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white';
      case 2:
        return 'bg-gradient-to-r from-gray-300 to-gray-500 text-white';
      case 3:
        return 'bg-gradient-to-r from-orange-400 to-orange-600 text-white';
      default:
        return 'bg-white/10 text-white';
    }
  };

  const getSeasonRewards = () => {
    return [
      { tier: 'Legend', reward: '500 Permata + Badge Eksklusif + Avatar Legendary' },
      { tier: 'Master', reward: '300 Permata + Badge Premium + Frame Diamond' },
      { tier: 'Diamond', reward: '200 Permata + Frame Premium' },
      { tier: 'Platinum', reward: '150 Permata + Avatar Premium' },
      { tier: 'Gold', reward: '100 Permata + 5000 Koin' },
      { tier: 'Silver', reward: '50 Permata + 3000 Koin' },
      { tier: 'Bronze', reward: '25 Permata + 1000 Koin' }
    ];
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="rounded-3xl shadow-2xl border-4 border-amber-800/50 max-w-sm w-full h-fit relative"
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
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-700 via-yellow-700 to-orange-700 p-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/20 rounded-xl">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white mb-1">Leaderboard & Rankings</h2>
                <p className="text-white/80">Kompetisi global dan season rewards</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-white/80 text-sm">Your Rank</p>
                <div className="flex items-center gap-2">
                  <div 
                    className="w-6 h-6 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: getRankColor(currentRank) }}
                  >
                    {React.createElement(getRankIcon(currentRank), { className: 'w-4 h-4 text-white' })}
                  </div>
                  <span className="text-white font-bold">{currentRank}</span>
                  <span className="text-white/70">({rankPoints} pts)</span>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="text-white/80 hover:text-white text-2xl font-bold"
              >
                ×
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-amber-500/30">
          {[
            { id: 'global', label: 'Global Ranking', icon: Trophy },
            { id: 'seasonal', label: 'Season Rewards', icon: Award },
            { id: 'tournament', label: 'Tournament History', icon: Users }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center gap-2 py-4 px-6 transition-colors ${
                activeTab === tab.id
                  ? 'bg-amber-600/50 text-white border-b-2 border-amber-400'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span className="font-semibold">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-4">
          {activeTab === 'global' && (
            <div className="space-y-4">
              {/* Top 3 Highlight */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                {leaderboardData.slice(0, 3).map((player, index) => (
                  <div 
                    key={player.rank}
                    className={`${getTopRankStyle(player.rank)} rounded-xl p-4 text-center relative overflow-hidden`}
                  >
                    {player.rank === 1 && (
                      <div className="absolute top-0 right-0 p-2">
                        <Crown className="w-6 h-6 text-yellow-200" />
                      </div>
                    )}
                    <div className="mb-3">
                      <div className="text-3xl font-bold">#{player.rank}</div>
                      <div className="font-semibold">{player.username}</div>
                    </div>
                    <div className="space-y-1 text-sm opacity-90">
                      <div className="flex items-center justify-center gap-1">
                        {React.createElement(getRankIcon(player.tier), { className: 'w-4 h-4' })}
                        <span>{player.tier}</span>
                      </div>
                      <div>{player.rankPoints} pts</div>
                      <div>Level {player.level}</div>
                      <div>{player.winRate}% WR</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Full Leaderboard */}
              <div className="bg-white/10 rounded-xl overflow-hidden">
                <div className="bg-amber-600/50 p-4">
                  <h3 className="text-white font-bold text-lg">Global Rankings</h3>
                </div>
                <div className="space-y-1">
                  {leaderboardData.slice(3).map((player) => (
                    <div 
                      key={`${player.username}-${player.rank}`}
                      className={`flex items-center justify-between p-4 hover:bg-white/5 transition-colors ${
                        player.isCurrentUser ? 'bg-amber-600/30 border-l-4 border-amber-400' : ''
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className="text-white font-bold text-lg w-8">
                          #{player.rank}
                        </div>
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-8 h-8 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: getRankColor(player.tier) }}
                          >
                            {React.createElement(getRankIcon(player.tier), { className: 'w-5 h-5 text-white' })}
                          </div>
                          <div>
                            <div className="text-white font-semibold flex items-center gap-2">
                              {player.username}
                              {player.isCurrentUser && (
                                <span className="text-purple-300 text-sm">(You)</span>
                              )}
                              {player.badge && (
                                <Crown className="w-4 h-4 text-yellow-400" />
                              )}
                            </div>
                            <div className="text-white/70 text-sm">{player.tier} • Level {player.level}</div>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-white font-bold">{player.rankPoints} pts</div>
                        <div className="text-white/70 text-sm">
                          {player.winRate}% WR • {player.gamesPlayed} games
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'seasonal' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-purple-600/30 to-pink-600/30 rounded-xl p-6 border border-purple-500/50">
                <h3 className="text-white text-xl font-bold mb-4 flex items-center gap-2">
                  <Award className="w-6 h-6 text-purple-400" />
                  Season 1 Rewards (30 hari tersisa)
                </h3>
                <p className="text-white/80 mb-6">
                  Raih peringkat tertinggi untuk mendapatkan hadiah eksklusif di akhir season!
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {getSeasonRewards().map((reward) => (
                    <div 
                      key={reward.tier}
                      className={`bg-white/10 rounded-xl p-4 border-2 ${
                        currentRank === reward.tier ? 'border-purple-400 bg-purple-600/20' : 'border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div 
                          className="w-10 h-10 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: getRankColor(reward.tier) }}
                        >
                          {React.createElement(getRankIcon(reward.tier), { className: 'w-6 h-6 text-white' })}
                        </div>
                        <div>
                          <h4 className="text-white font-bold">{reward.tier}</h4>
                          {currentRank === reward.tier && (
                            <span className="text-purple-300 text-sm">Current Rank</span>
                          )}
                        </div>
                      </div>
                      <p className="text-white/80 text-sm">{reward.reward}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-blue-600/20 rounded-xl p-4 border border-blue-500/30">
                <p className="text-blue-200 text-sm">
                  <strong>Season Info:</strong> Season 1 berakhir dalam 30 hari. Semua pemain akan mendapat reward sesuai tier tertinggi yang dicapai selama season. Rank akan direset dan season baru dimulai dengan exclusive rewards baru.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'tournament' && (
            <div className="space-y-6">
              <div className="text-center py-12">
                <Trophy className="w-16 h-16 text-purple-400 mx-auto mb-4" />
                <h3 className="text-white text-xl font-bold mb-2">Tournament History</h3>
                <p className="text-white/70">
                  Riwayat turnamen dan achievements akan ditampilkan di sini.
                  Ikuti turnamen untuk mendapatkan riwayat kompetisi!
                </p>
                <div className="mt-6 bg-white/10 rounded-xl p-6">
                  <h4 className="text-white font-bold mb-2">Upcoming Tournaments</h4>
                  <div className="space-y-3 text-sm text-white/80">
                    <div className="flex justify-between">
                      <span>Weekly Bronze Cup</span>
                      <span>2 hari lagi</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Elite Championship (E-Member)</span>
                      <span>5 hari lagi</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Season Finals</span>
                      <span>28 hari lagi</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeaderboardSystem;