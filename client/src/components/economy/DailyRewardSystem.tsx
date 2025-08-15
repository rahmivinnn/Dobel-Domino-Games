import React, { useState, useEffect } from 'react';
import { Gift, Coins, Gem, Star, Calendar, Flame, Crown, Trophy, X } from 'lucide-react';
import { useEconomy } from '../../lib/stores/useEconomy';
import { getDailyLoginReward } from '../../lib/gameRewards';
import { toast } from 'sonner';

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

  const [canClaim, setCanClaim] = useState(false);

  // Rewards sesuai gambar yang ditampilkan user
  const weeklyRewards = [
    { day: 1, claimed: dailyLoginStreak >= 1 },
    { day: 2, claimed: dailyLoginStreak >= 2 },
    { day: 3, claimed: dailyLoginStreak >= 3 },
    { day: 4, coins: 300, gems: 200, claimed: dailyLoginStreak >= 4 },
    { day: 5, coins: 350, gems: 200, claimed: dailyLoginStreak >= 5 },
    { day: 6, coins: 400, claimed: dailyLoginStreak >= 6 },
    { day: 7, coins: 1000, gems: 25, special: 500, claimed: dailyLoginStreak >= 7 }
  ];

  useEffect(() => {
    checkClaimEligibility();
  }, [dailyLoginStreak, lastLoginDate]);

  const checkClaimEligibility = () => {
    const today = new Date().toDateString();
    const lastLogin = lastLoginDate ? new Date(lastLoginDate).toDateString() : '';
    
    if (today !== lastLogin && dailyLoginStreak < 7) {
      setCanClaim(true);
    } else {
      setCanClaim(false);
    }
  };

  const handleClaim = () => {
    if (!canClaim) return;

    const nextDay = dailyLoginStreak + 1;
    const reward = weeklyRewards[nextDay - 1];
    
    if (reward) {
      if (reward.coins) {
        addCoins(reward.coins);
        toast.success(`+${reward.coins} Koin!`);
      }
      if (reward.gems) {
        addGems(reward.gems);
        toast.success(`+${reward.gems} Permata!`);
      }
      if (reward.special) {
        addCoins(reward.special);
        toast.success(`Bonus Special: +${reward.special} Koin!`);
      }
    }

    claimDailyReward();
    setCanClaim(false);
    
    toast.success(`Hari ${nextDay} berhasil diklaim!`);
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
              <Gift className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white">Daily Login</h2>
              <div className="flex items-center gap-1 text-amber-100">
                <Flame className="w-3 h-3" />
                <span className="text-xs">Streak: {dailyLoginStreak}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Streak Progress - Compact */}
        <div className="p-2" style={{
          background: `
            linear-gradient(135deg, rgba(180, 83, 15, 0.9), rgba(120, 53, 15, 0.9)),
            repeating-linear-gradient(45deg, 
              rgba(120, 53, 15, 0.3) 0px, 
              rgba(120, 53, 15, 0.3) 2px, 
              transparent 2px, 
              transparent 8px
            )
          `
        }}>
          <div className="text-center mb-1">
            <h3 className="text-white font-bold text-sm mb-1">Streak Mingguan</h3>
            <div className="bg-black/30 rounded-full h-1 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-yellow-400 to-orange-500 h-full transition-all duration-500"
                style={{ width: `${(dailyLoginStreak / 7) * 100}%` }}
              ></div>
            </div>
            <p className="text-white/80 text-xs mt-1">
              {dailyLoginStreak}/7 hari - Reset setiap minggu
            </p>
          </div>
        </div>

        {/* Rewards List - Leaderboard Style */}
        <div className="p-3 space-y-2 overflow-y-auto" style={{
          height: 'calc(100% - 100px)',
          background: `
            linear-gradient(135deg, rgba(180, 83, 15, 0.9), rgba(120, 53, 15, 0.9)),
            repeating-linear-gradient(45deg, 
              rgba(120, 53, 15, 0.3) 0px, 
              rgba(120, 53, 15, 0.3) 2px, 
              transparent 2px, 
              transparent 8px
            )
          `
        }}>
          {[
            { day: 1, type: 'basic' },
            { day: 2, type: 'basic' },
            { day: 3, type: 'basic' },
            { day: 4, coins: 300, gems: 200 },
            { day: 5, coins: 350, gems: 200 },
            { day: 6, coins: 400 },
            { day: 7, coins: 1000, gems: 25, special: 500 }
          ].map((reward, index) => {
            const isCompleted = index < dailyLoginStreak;
            const isToday = index === dailyLoginStreak && canClaim;

            return (
              <div
                key={reward.day}
                className={`
                  relative rounded-lg p-3 transition-all duration-300 cursor-pointer border flex items-center justify-between
                  ${isCompleted 
                    ? 'bg-green-600/90 border-green-400 shadow-lg' 
                    : isToday 
                    ? 'bg-yellow-600/80 border-yellow-400 animate-pulse shadow-lg' 
                    : reward.day <= 3
                    ? 'bg-green-600/40 border-green-500/50'
                    : reward.day === 4
                    ? 'bg-orange-700/60 border-orange-600/70'
                    : reward.day === 5
                    ? 'bg-blue-700/60 border-blue-600/70'
                    : reward.day === 6
                    ? 'bg-blue-700/60 border-blue-600/70'
                    : 'bg-purple-800/60 border-purple-700/70'
                  }
                `}
                onClick={isToday ? handleClaim : undefined}
              >
                {/* Day Info */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-black/20 flex items-center justify-center">
                    <span className="text-sm font-bold text-white">
                      {reward.day}
                    </span>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">
                      Hari {reward.day}
                    </div>
                    <div className="text-xs text-white/70">
                      Daily Login Reward
                    </div>
                  </div>
                </div>

                {/* Reward Display */}
                <div className="flex items-center gap-2">
                  {reward.type === 'basic' ? (
                    <div className="text-sm text-white/90 font-medium px-2 py-1 bg-black/20 rounded">
                      -
                    </div>
                  ) : (
                    <div className="flex flex-col items-end gap-1">
                      {reward.coins && (
                        <div className="flex items-center gap-1 bg-yellow-600/30 px-2 py-1 rounded text-xs">
                          <Coins className="w-3 h-3 text-yellow-300" />
                          <span className="font-bold text-yellow-200">{reward.coins}</span>
                        </div>
                      )}
                      {reward.gems && (
                        <div className="flex items-center gap-1 bg-purple-600/30 px-2 py-1 rounded text-xs">
                          <Gem className="w-3 h-3 text-purple-300" />
                          <span className="font-bold text-purple-200">{reward.gems}</span>
                        </div>
                      )}
                      {reward.special && (
                        <div className="flex items-center gap-1 bg-orange-600/30 px-2 py-1 rounded text-xs">
                          <Star className="w-3 h-3 text-orange-300" />
                          <span className="font-bold text-orange-200">{reward.special}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Status Indicator */}
                {isCompleted && (
                  <div className="absolute top-2 right-2">
                    <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center border border-white shadow-sm">
                      <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                )}

                {/* Special Badge untuk hari 7 */}
                {reward.day === 7 && (
                  <div className="absolute -top-1 -left-1 w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center border border-white shadow-md">
                    <span className="text-white text-xs font-bold">★</span>
                  </div>
                )}
              </div>
            );
          })}

          {/* Claim Button - At bottom */}
          <div className="mt-3 pt-2 border-t border-white/20">
            <button
              onClick={canClaim ? handleClaim : undefined}
              disabled={!canClaim}
              className={`w-full font-bold py-2.5 px-4 rounded-lg transition-all duration-300 text-sm shadow-lg ${
                canClaim 
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white border border-blue-400/50' 
                  : 'bg-gray-700 text-gray-400 cursor-not-allowed border border-gray-600'
              }`}
            >
              Kembali besok untuk
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyRewardSystem;