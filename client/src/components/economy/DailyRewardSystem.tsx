import React, { useState, useEffect } from 'react';
import { Gift, Coins, Gem, Star, Calendar, Flame, Crown, Trophy } from 'lucide-react';
import { useEconomy } from '../../lib/stores/useEconomy';
import { getDailyLoginReward } from '../../lib/gameRewards';
import { toast } from 'sonner';

interface DailyReward {
  day: number;
  coins: number;
  gems?: number;
  xp?: number;
  special?: string;
  claimed: boolean;
}

interface DailyRewardSystemProps {
  isOpen: boolean;
  onClose: () => void;
}

const DailyRewardSystem: React.FC<DailyRewardSystemProps> = ({ isOpen, onClose }) => {
  const { 
    dailyLoginStreak, 
    lastLoginDate, 
    dailyRewardsClaimed,
    claimDailyReward,
    addCoins,
    addGems,
    addXP
  } = useEconomy();

  const [rewards, setRewards] = useState<DailyReward[]>([]);
  const [canClaim, setCanClaim] = useState(false);

  useEffect(() => {
    generateDailyRewards();
    checkClaimEligibility();
  }, [dailyLoginStreak, lastLoginDate, dailyRewardsClaimed]);

  const generateDailyRewards = () => {
    const dailyRewards: DailyReward[] = [];
    
    for (let day = 1; day <= 7; day++) {
      let reward: DailyReward = {
        day,
        coins: 100 + (day * 50), // Base + progression
        claimed: day <= dailyLoginStreak
      };

      // Special bonuses
      switch (day) {
        case 3:
          reward.gems = 5;
          reward.special = "Bonus Gems!";
          break;
        case 5:
          reward.xp = 200;
          reward.special = "XP Boost!";
          break;
        case 7:
          reward.coins = 1000;
          reward.gems = 25;
          reward.xp = 500;
          reward.special = "Weekly Jackpot!";
          break;
      }

      dailyRewards.push(reward);
    }
    
    setRewards(dailyRewards);
  };

  const checkClaimEligibility = () => {
    const today = new Date().toDateString();
    const lastLogin = lastLoginDate;
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    
    // Can claim if:
    // 1. Never logged in before (first time)
    // 2. Last login was yesterday (consecutive)
    // 3. Haven't claimed today yet
    const isEligible = (
      !lastLogin || 
      lastLogin === yesterday || 
      (lastLogin !== today && !dailyRewardsClaimed)
    );
    
    setCanClaim(isEligible);
  };

  const handleClaimReward = () => {
    if (!canClaim) {
      toast.error('Reward sudah diklaim hari ini!');
      return;
    }

    const nextDay = dailyLoginStreak + 1;
    
    // Use the systematic reward calculation
    const loginReward = getDailyLoginReward(nextDay);
    
    // Add rewards using calculated amounts
    if (loginReward.type === 'coins') {
      addCoins(loginReward.amount);
    } else {
      addGems(loginReward.amount);
    }
    
    // Update daily login
    claimDailyReward();
    
    // Show success message
    const rewardMessage = loginReward.type === 'coins' 
      ? `+${loginReward.amount} koin dari daily login!`
      : `+${loginReward.amount} permata dari daily login!`;
    toast.success(rewardMessage);
    
    // Refresh rewards
    generateDailyRewards();
    setCanClaim(false);
  };

  const getCurrentStreak = () => {
    const today = new Date().toDateString();
    if (lastLoginDate === today && dailyRewardsClaimed) {
      return dailyLoginStreak;
    }
    return dailyLoginStreak;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-2">
      <div className="rounded-3xl shadow-2xl border-4 border-amber-600 max-w-lg w-full max-h-[95vh] overflow-y-auto relative overflow-hidden"
           style={{
             background: `
               linear-gradient(135deg, #92400e, #78350f),
               radial-gradient(circle at 30% 30%, rgba(252, 211, 77, 0.2) 0%, transparent 50%),
               repeating-linear-gradient(45deg, 
                 rgba(120, 53, 15, 0.1) 0px, 
                 rgba(120, 53, 15, 0.1) 2px, 
                 transparent 2px, 
                 transparent 8px
               ),
               repeating-linear-gradient(-45deg, 
                 rgba(146, 64, 14, 0.1) 0px, 
                 rgba(146, 64, 14, 0.1) 1px, 
                 transparent 1px, 
                 transparent 6px
               )
             `
           }}>
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-700 via-yellow-700 to-orange-700 p-6 rounded-t-3xl">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/20 rounded-full">
                <Gift className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">Daily Login Rewards</h2>
                <div className="flex items-center gap-2 text-amber-100">
                  <Flame className="w-4 h-4" />
                  <span>Streak: {getCurrentStreak()} hari</span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="bg-white/20 hover:bg-white/30 p-2 rounded-full transition-colors"
            >
              <span className="text-white text-xl">×</span>
            </button>
          </div>
        </div>

        {/* Streak Progress */}
        <div className="p-6 bg-white/95 backdrop-blur-sm">
          <div className="text-center mb-4">
            <h3 className="text-gray-800 font-bold mb-2">Streak Mingguan</h3>
            <div className="bg-black/30 rounded-full h-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-yellow-400 to-orange-500 h-full transition-all duration-500"
                style={{ width: `${(getCurrentStreak() / 7) * 100}%` }}
              ></div>
            </div>
            <p className="text-gray-600 text-sm mt-2">
              {getCurrentStreak()}/7 hari - Reset setiap minggu
            </p>
          </div>
        </div>

        {/* Rewards Grid */}
        <div className="p-6 bg-white/95 backdrop-blur-sm">
          <div className="grid grid-cols-7 gap-2 mb-6">
            {rewards.map((reward) => (
              <div
                key={reward.day}
                className={`
                  relative bg-gradient-to-br p-4 rounded-3xl border-2 text-center transition-all duration-300
                  ${reward.claimed 
                    ? 'from-green-600 to-emerald-700 border-green-400/50 shadow-green-400/20' 
                    : reward.day === getCurrentStreak() + 1 && canClaim
                    ? 'from-yellow-500 to-orange-600 border-yellow-400/70 shadow-yellow-400/30 animate-pulse'
                    : 'from-gray-700 to-gray-800 border-gray-600/30'
                  }
                  hover:scale-105 shadow-xl
                `}
              >
                {/* Day Number */}
                <div className="text-white font-bold text-lg mb-2">
                  Hari {reward.day}
                </div>

                {/* Rewards */}
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-center gap-1 text-yellow-200">
                    <Coins className="w-3 h-3" />
                    <span>{reward.coins}</span>
                  </div>
                  
                  {reward.gems && (
                    <div className="flex items-center justify-center gap-1 text-purple-200">
                      <Gem className="w-3 h-3" />
                      <span>{reward.gems}</span>
                    </div>
                  )}
                  
                  {reward.xp && (
                    <div className="flex items-center justify-center gap-1 text-blue-200">
                      <Star className="w-3 h-3" />
                      <span>{reward.xp}</span>
                    </div>
                  )}
                </div>

                {/* Special Badge */}
                {reward.special && (
                  <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1 rounded-full">
                    ✨
                  </div>
                )}

                {/* Status */}
                {reward.claimed && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-3xl">
                    <div className="bg-green-500 rounded-full p-1">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Claim Button */}
          <div className="text-center">
            {canClaim ? (
              <button
                onClick={handleClaimReward}
                className="bg-gradient-to-r from-yellow-500 to-orange-600 hover:from-yellow-600 hover:to-orange-700 text-white font-bold px-8 py-4 rounded-2xl shadow-xl transform transition-all duration-300 hover:scale-105 border-2 border-yellow-400/50"
              >
                <Gift className="w-5 h-5 inline mr-2" />
                Claim Reward Hari {getCurrentStreak() + 1}
              </button>
            ) : (
              <div className="bg-gray-700/50 text-gray-400 font-bold px-8 py-4 rounded-2xl border border-gray-600/50">
                <Calendar className="w-5 h-5 inline mr-2" />
                Kembali besok untuk reward selanjutnya!
              </div>
            )}
          </div>

          {/* Tips */}
          <div className="mt-6 bg-gray-100 rounded-3xl p-4">
            <h4 className="text-gray-800 font-bold mb-2 text-center">💡 Tips Streak</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-gray-600">
              <div className="text-center">
                <Flame className="w-4 h-4 text-orange-400 mx-auto mb-1" />
                <p>Login setiap hari untuk mempertahankan streak</p>
              </div>
              <div className="text-center">
                <Trophy className="w-4 h-4 text-yellow-400 mx-auto mb-1" />
                <p>Hari ke-7 memberikan jackpot mingguan!</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyRewardSystem;