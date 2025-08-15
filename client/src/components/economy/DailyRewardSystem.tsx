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

        {/* Rewards Grid - Ultra Compact */}
        <div className="p-2 overflow-hidden" style={{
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
          <div className="grid grid-cols-7 gap-1">
            {weeklyRewards.map((reward, index) => {
              const isCompleted = reward.claimed;
              const isToday = index === dailyLoginStreak && canClaim;
              const isUpcoming = index > dailyLoginStreak;

              return (
                <div
                  key={reward.day}
                  className={`
                    relative p-1 rounded text-center transition-all duration-300 cursor-pointer border
                    ${isCompleted ? 'bg-green-600 border-green-400' : ''}
                    ${isToday ? 'bg-gray-700 border-gray-500 animate-pulse' : ''}
                    ${isUpcoming ? 'bg-gray-700 border-gray-500' : ''}
                  `}
                  onClick={isToday ? handleClaim : undefined}
                >
                  {/* Day Number */}
                  <div className="text-xs font-bold text-white mb-1">
                    Hari{reward.day}
                  </div>

                  {/* Reward Content */}
                  {reward.day <= 3 ? (
                    <div className="text-xs text-white/70">-</div>
                  ) : reward.day === 7 ? (
                    <div className="space-y-0">
                      <div className="text-xs font-bold text-yellow-300">{reward.coins}</div>
                      <div className="text-xs text-purple-300">{reward.gems}</div>
                      <div className="text-xs text-orange-300">{reward.special}</div>
                    </div>
                  ) : (
                    <div className="space-y-0">
                      <div className="text-xs font-bold text-yellow-300">{reward.coins}</div>
                      {reward.gems && <div className="text-xs text-purple-300">{reward.gems}</div>}
                    </div>
                  )}

                  {/* Completion Check */}
                  {isCompleted && (
                    <div className="absolute top-0 right-0">
                      <div className="w-3 h-3 bg-green-500 rounded-full flex items-center justify-center">
                        <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                  )}

                  {/* Special Badge untuk hari 7 */}
                  {reward.day === 7 && (
                    <div className="absolute -top-1 -right-1 w-2 h-2 bg-orange-500 rounded-full"></div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Claim Button */}
          {canClaim && (
            <div className="mt-3">
              <button
                onClick={handleClaim}
                className="w-full bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold py-2 px-4 rounded-lg transition-all duration-300"
              >
                Kembali besok untuk
              </button>
            </div>
          )}

          {!canClaim && dailyLoginStreak < 7 && (
            <div className="mt-3">
              <button
                disabled
                className="w-full bg-gray-500 text-gray-300 font-bold py-2 px-4 rounded-lg cursor-not-allowed"
              >
                Kembali besok untuk
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DailyRewardSystem;