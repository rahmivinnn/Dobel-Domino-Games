import React from 'react';
import { Coins, Gem, Star, Crown, Trophy, TrendingUp } from 'lucide-react';
import { useEconomy } from '../../lib/stores/useEconomy';

interface EconomyDisplayProps {
  showDetailed?: boolean;
  className?: string;
}

const EconomyDisplay: React.FC<EconomyDisplayProps> = ({ showDetailed = false, className = '' }) => {
  const { 
    coins, 
    gems, 
    xp, 
    level, 
    currentRank, 
    rankPoints,
    dailyLoginStreak 
  } = useEconomy();

  const getXPProgress = () => {
    const currentLevelXP = (level - 1) * 1000;
    const nextLevelXP = level * 1000;
    const progress = ((xp - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100;
    return Math.min(progress, 100);
  };

  const getRankProgress = () => {
    const rankTiers = [
      { name: 'Bronze', min: 0, max: 499 },
      { name: 'Silver', min: 500, max: 999 },
      { name: 'Gold', min: 1000, max: 1499 },
      { name: 'Platinum', min: 1500, max: 1999 },
      { name: 'Diamond', min: 2000, max: 2499 },
      { name: 'Master', min: 2500, max: 2999 },
      { name: 'Legend', min: 3000, max: Infinity }
    ];
    
    const currentTier = rankTiers.find(tier => 
      rankPoints >= tier.min && rankPoints <= tier.max
    );
    
    if (!currentTier || currentTier.name === 'Legend') return 100;
    
    const progress = ((rankPoints - currentTier.min) / (currentTier.max - currentTier.min)) * 100;
    return Math.min(progress, 100);
  };

  if (!showDetailed) {
    return (
      <div className={`flex items-center gap-4 ${className}`}>
        <div className="flex items-center gap-2 bg-yellow-500/20 px-3 py-1.5 rounded-full">
          <Coins className="w-4 h-4 text-yellow-400" />
          <span className="text-white font-bold text-sm">{coins.toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-2 bg-purple-500/20 px-3 py-1.5 rounded-full">
          <Gem className="w-4 h-4 text-purple-400" />
          <span className="text-white font-bold text-sm">{gems.toLocaleString()}</span>
        </div>
        <div className="flex items-center gap-2 bg-blue-500/20 px-3 py-1.5 rounded-full">
          <Crown className="w-4 h-4 text-blue-400" />
          <span className="text-white font-bold text-sm">{currentRank}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-gradient-to-br from-gray-900/90 via-gray-800/90 to-gray-900/90 rounded-3xl p-6 backdrop-blur-sm border border-gray-700/50 shadow-2xl ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-white">Player Economy</h3>
        <div className="flex items-center gap-2 text-orange-400">
          <Trophy className="w-5 h-5" />
          <span className="text-sm font-bold">Streak: {dailyLoginStreak} hari</span>
        </div>
      </div>

      {/* Currency Display */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gradient-to-br from-yellow-600/20 to-orange-600/20 rounded-3xl p-4 border border-yellow-500/30">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-yellow-500/30 rounded-full">
              <Coins className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-yellow-200 text-sm">Koin</p>
              <p className="text-white font-bold text-lg">{coins.toLocaleString()}</p>
            </div>
          </div>
          <p className="text-yellow-300/70 text-xs">Mata uang dasar untuk item & entry fee</p>
        </div>

        <div className="bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-3xl p-4 border border-purple-500/30">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-500/30 rounded-full">
              <Gem className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <p className="text-purple-200 text-sm">Permata</p>
              <p className="text-white font-bold text-lg">{gems.toLocaleString()}</p>
            </div>
          </div>
          <p className="text-purple-300/70 text-xs">Mata uang premium untuk item eksklusif</p>
        </div>
      </div>

      {/* Level Progress */}
      <div className="bg-gradient-to-r from-blue-900/30 to-indigo-900/30 rounded-3xl p-4 border border-blue-500/30 mb-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-blue-400" />
            <span className="text-blue-200 font-bold">Level {level}</span>
          </div>
          <span className="text-blue-300 text-sm">{xp.toLocaleString()} XP</span>
        </div>
        <div className="bg-black/30 rounded-full h-2 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-blue-400 to-cyan-400 h-full transition-all duration-500"
            style={{ width: `${getXPProgress()}%` }}
          ></div>
        </div>
        <p className="text-blue-300/70 text-xs mt-1">
          {Math.max(0, (level * 1000) - xp)} XP ke level berikutnya
        </p>
      </div>

      {/* Rank Progress */}
      <div className="bg-gradient-to-r from-orange-900/30 to-red-900/30 rounded-xl p-4 border border-orange-500/30">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-orange-400" />
            <span className="text-orange-200 font-bold">{currentRank}</span>
          </div>
          <span className="text-orange-300 text-sm">{rankPoints} RP</span>
        </div>
        {currentRank !== 'Legend' && (
          <>
            <div className="bg-black/30 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-orange-400 to-red-400 h-full transition-all duration-500"
                style={{ width: `${getRankProgress()}%` }}
              ></div>
            </div>
            <p className="text-orange-300/70 text-xs mt-1">Progress ke rank selanjutnya</p>
          </>
        )}
        {currentRank === 'Legend' && (
          <p className="text-gold-300 text-xs font-bold">🏆 Rank Tertinggi Tercapai!</p>
        )}
      </div>
    </div>
  );
};

export default EconomyDisplay;