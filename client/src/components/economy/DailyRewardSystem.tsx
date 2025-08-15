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

        {/* Rewards List - Compact */}
        <div className="p-2 space-y-1 overflow-hidden" style={{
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
                  relative rounded p-1.5 transition-all duration-300 cursor-pointer border flex items-center justify-between h-8
                  ${isCompleted 
                    ? 'bg-green-600/90 border-green-400' 
                    : isToday 
                    ? 'bg-yellow-600/80 border-yellow-400 animate-pulse' 
                    : 'bg-amber-900/70 border-amber-800/50'
                  }
                `}
                onClick={isToday ? handleClaim : undefined}
              >
                {/* Day Info */}
                <div className="flex items-center gap-1">
                  <div className="w-5 h-5 rounded bg-black/20 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">
                      {reward.day}
                    </span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white">
                      Hari {reward.day}
                    </div>
                  </div>
                </div>

                {/* Reward Display */}
                <div className="flex items-center gap-1">
                  {reward.type === 'basic' ? (
                    <div className="text-xs text-white/90 font-medium px-1 py-0.5 bg-black/20 rounded">
                      -
                    </div>
                  ) : (
                    <div className="flex items-center gap-0.5">
                      {reward.coins && (
                        <div className="flex items-center gap-0.5 bg-yellow-600/30 px-1 py-0.5 rounded text-xs">
                          <Coins className="w-2 h-2 text-yellow-300" />
                          <span className="font-bold text-yellow-200 text-xs">{reward.coins}</span>
                        </div>
                      )}
                      {reward.gems && (
                        <div className="flex items-center gap-0.5 bg-purple-600/30 px-1 py-0.5 rounded text-xs">
                          <Gem className="w-2 h-2 text-purple-300" />
                          <span className="font-bold text-purple-200 text-xs">{reward.gems}</span>
                        </div>
                      )}
                      {reward.special && (
                        <div className="flex items-center gap-0.5 bg-orange-600/30 px-1 py-0.5 rounded text-xs">
                          <Star className="w-2 h-2 text-orange-300" />
                          <span className="font-bold text-orange-200 text-xs">{reward.special}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Status Indicator */}
                {isCompleted && (
                  <div className="absolute top-0.5 right-0.5">
                    <div className="w-3 h-3 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">✓</span>
                    </div>
                  </div>
                )}

                {/* Special Badge untuk hari 7 */}
                {reward.day === 7 && (
                  <div className="absolute -top-0.5 -left-0.5 w-3 h-3 bg-orange-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">★</span>
                  </div>
                )}
              </div>
            );
          })}

          {/* Claim Button - Compact */}
          <div className="mt-1 pt-1 border-t border-white/20">
            <button
              onClick={canClaim ? handleClaim : undefined}
              disabled={!canClaim}
              className={`w-full font-bold py-1.5 px-3 rounded transition-all duration-300 text-xs ${
                canClaim 
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white' 
                  : 'bg-gray-700 text-gray-400 cursor-not-allowed'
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