import React from 'react';
import { Trophy, Star, Target, Clock, Gem, Coins } from 'lucide-react';
import { useEconomy } from '../../lib/stores/useEconomy';
import { getGameEntryCost } from '../../lib/gameRewards';

interface GameModeStatsProps {
  mode: 'casual' | 'ranked' | 'tournament' | 'training';
}

const GameModeStats: React.FC<GameModeStatsProps> = ({ mode }) => {
  const { coins, gems, level, currentRank, rankPoints, gamesPlayed, gamesWon } = useEconomy();
  
  const getModeStats = () => {
    const entryCost = getGameEntryCost(mode);
    const winRate = gamesPlayed > 0 ? Math.round((gamesWon / gamesPlayed) * 100) : 0;
    
    switch (mode) {
      case 'casual':
        return {
          title: 'Casual / XP Mode',
          description: 'Mode santai untuk farming XP tanpa risiko rank turun',
          entryCost: 'Gratis',
          rewards: '+100 XP (Menang), +30 XP (Kalah), +50 XP (MVP)',
          specialFeatures: [
            'Tidak ada risiko rank turun',
            'Perfect untuk pemula',
            'XP farming optimal',
            'Matchmaking casual'
          ],
          winReward: '50 koin + 100 XP',
          loseReward: '10 koin + 30 XP',
          icon: Star,
          color: 'from-green-400 to-emerald-500'
        };
        
      case 'ranked':
        return {
          title: 'Ranked / Kompetitif',
          description: 'Pertandingan serius dengan MMR dan season ranking',
          entryCost: entryCost.coins ? `${entryCost.coins} koin` : 'Gratis',
          rewards: '±25 Rank Points + XP berdasarkan hasil',
          specialFeatures: [
            'Matchmaking berdasarkan MMR',
            'Season ranking system',
            'Tier-based rewards',
            'Skill-based progression'
          ],
          winReward: '75 koin + 80 XP + 25 RP',
          loseReward: '15 koin + 20 XP - 15 RP',
          icon: Trophy,
          color: 'from-red-400 to-pink-500'
        };
        
      case 'tournament':
        return {
          title: 'Tournament Mode',
          description: 'Kompetisi bracket dengan hadiah eksklusif',
          entryCost: entryCost.coins ? `${entryCost.coins} koin` : entryCost.gems ? `${entryCost.gems} permata` : 'Gratis',
          rewards: 'Permata + Badge eksklusif + Ranking global',
          specialFeatures: [
            'Format bracket 8-64 pemain',
            'Hadiah permata ekslusif',
            'Global tournament ranking',
            'Limited time events'
          ],
          winReward: '200 koin + 150 XP + 5 permata',
          loseReward: '50 koin + 50 XP + 1 permata',
          icon: Trophy,
          color: 'from-purple-400 to-violet-500'
        };
        
      case 'training':
        return {
          title: 'Training / Practice',
          description: 'Latihan melawan AI atau private room',
          entryCost: 'Gratis',
          rewards: '50% XP dari casual mode',
          specialFeatures: [
            '1 vs AI atau Private Room',
            'Perfect untuk belajar strategi',
            'Tidak ada pressure ranking',
            'Skill development focus'
          ],
          winReward: '25 koin + 50 XP',
          loseReward: '5 koin + 15 XP',
          icon: Target,
          color: 'from-blue-400 to-cyan-500'
        };
        
      default:
        return null;
    }
  };

  const stats = getModeStats();
  if (!stats) return null;

  const canAfford = () => {
    const entryCost = getGameEntryCost(mode);
    if (entryCost.coins && coins < entryCost.coins) return false;
    if (entryCost.gems && gems < entryCost.gems) return false;
    return true;
  };

  return (
    <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 max-w-md">
      <div className="flex items-center gap-3 mb-4">
        <div className={`p-3 rounded-xl bg-gradient-to-r ${stats.color}`}>
          <stats.icon className="w-8 h-8 text-white" />
        </div>
        <div>
          <h3 className="text-white font-bold text-lg">{stats.title}</h3>
          <p className="text-white/70 text-sm">{stats.description}</p>
        </div>
      </div>

      {/* Entry Cost */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-white/80 text-sm font-semibold">Entry Cost:</span>
          <span className={`text-sm font-bold ${canAfford() ? 'text-green-400' : 'text-red-400'}`}>
            {stats.entryCost}
          </span>
        </div>
        {!canAfford() && (
          <p className="text-red-400 text-xs">Insufficient currency!</p>
        )}
      </div>

      {/* Rewards */}
      <div className="mb-4">
        <h4 className="text-white font-semibold text-sm mb-2">Rewards:</h4>
        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-green-400">Win:</span>
            <span className="text-white">{stats.winReward}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-orange-400">Lose:</span>
            <span className="text-white">{stats.loseReward}</span>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="mb-4">
        <h4 className="text-white font-semibold text-sm mb-2">Features:</h4>
        <ul className="space-y-1">
          {stats.specialFeatures.map((feature, index) => (
            <li key={index} className="text-white/70 text-xs flex items-center gap-2">
              <div className="w-1 h-1 bg-white/50 rounded-full"></div>
              {feature}
            </li>
          ))}
        </ul>
      </div>

      {/* Player Stats for this mode */}
      {mode === 'ranked' && (
        <div className="border-t border-white/20 pt-4">
          <h4 className="text-white font-semibold text-sm mb-2">Your Stats:</h4>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="text-center">
              <div className="text-white font-bold">{currentRank}</div>
              <div className="text-white/70">Current Rank</div>
            </div>
            <div className="text-center">
              <div className="text-white font-bold">{rankPoints}</div>
              <div className="text-white/70">Rank Points</div>
            </div>
            <div className="text-center">
              <div className="text-white font-bold">{gamesWon}/{gamesPlayed}</div>
              <div className="text-white/70">Win/Total</div>
            </div>
            <div className="text-center">
              <div className="text-white font-bold">{gamesPlayed > 0 ? Math.round((gamesWon / gamesPlayed) * 100) : 0}%</div>
              <div className="text-white/70">Win Rate</div>
            </div>
          </div>
        </div>
      )}

      {/* Current Currency */}
      <div className="border-t border-white/20 pt-4 mt-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-yellow-400" />
            <span className="text-white text-sm">{coins.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <Gem className="w-4 h-4 text-purple-400" />
            <span className="text-white text-sm">{gems.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameModeStats;