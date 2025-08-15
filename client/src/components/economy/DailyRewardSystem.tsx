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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-4xl mx-auto bg-gradient-to-br from-amber-900 to-orange-900 rounded-2xl border-4 border-yellow-600 shadow-2xl overflow-hidden flex flex-col" style={{ height: '70vh' }}>
        {/* Header */}
        <div className="relative p-4 border-b-2 border-yellow-600/50">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <h2 className="text-yellow-300 text-2xl font-bold tracking-wide text-center" style={{
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
          }}>
            Daily Login
          </h2>
          
          <div className="flex items-center justify-center gap-2 mt-3">
            <Flame className="w-5 h-5 text-orange-400" />
            <span className="text-yellow-300 text-lg font-bold">Streak: {dailyLoginStreak}/7 hari</span>
          </div>
        </div>

        {/* Content - Grid Layout */}
        <div className="p-6 flex-1">
          <div className="grid grid-cols-7 gap-4 h-full">
            {[
              { day: 1, type: 'xp', reward: '50 XP', icon: Star },
              { day: 2, type: 'xp', reward: '100 XP', icon: Star },
              { day: 3, type: 'xp', reward: '150 XP', icon: Star },
              { day: 4, coins: 300, icon: Coins },
              { day: 5, coins: 350, icon: Coins },
              { day: 6, coins: 400, icon: Coins },
              { day: 7, coins: 1000, gems: 25, special: true, icon: Crown }
            ].map((reward, index) => {
              const isCompleted = index < dailyLoginStreak;
              const isToday = index === dailyLoginStreak && canClaim;

              return (
                <div
                  key={reward.day}
                  className={`bg-black/20 rounded-lg p-4 border-2 border-yellow-600/30 flex flex-col items-center justify-between ${
                    isToday ? 'ring-2 ring-yellow-400 animate-pulse bg-yellow-600/20' : ''
                  } ${isCompleted ? 'bg-green-600/20 border-green-500' : ''}`}
                >
                  {/* Day Number */}
                  <div className="text-center mb-2">
                    <div className="w-8 h-8 bg-yellow-600 rounded-full flex items-center justify-center mx-auto mb-2">
                      <span className="text-white font-bold text-sm">{reward.day}</span>
                    </div>
                    <h4 className="text-white font-bold text-sm">Hari {reward.day}</h4>
                  </div>
                  
                  {/* Reward Icon */}
                  <div className="text-center mb-3">
                    <div className="w-12 h-12 bg-amber-600/50 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <reward.icon className="w-6 h-6 text-yellow-400" />
                    </div>
                    
                    {/* Reward Text */}
                    <div className="text-center">
                      {reward.type === 'xp' ? (
                        <p className="text-yellow-300 text-xs font-bold">{reward.reward}</p>
                      ) : reward.coins ? (
                        <div>
                          <div className="flex items-center justify-center gap-1 mb-1">
                            <Coins className="w-3 h-3 text-yellow-400" />
                            <span className="text-white text-xs font-bold">{reward.coins}</span>
                          </div>
                          {reward.gems && (
                            <div className="flex items-center justify-center gap-1">
                              <Gem className="w-3 h-3 text-purple-400" />
                              <span className="text-purple-300 text-xs font-bold">{reward.gems}</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <p className="text-yellow-300 text-xs">Special</p>
                      )}
                    </div>
                  </div>
                  
                  {/* Status */}
                  <div className="text-center mt-auto">
                    {isCompleted && (
                      <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center mx-auto">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    )}
                    {isToday && canClaim && (
                      <button 
                        onClick={handleClaim}
                        className="px-3 py-1 bg-amber-700 hover:bg-amber-600 text-white text-xs rounded transition-colors"
                      >
                        Klaim
                      </button>
                    )}
                    {!isCompleted && !isToday && (
                      <div className="w-6 h-6 bg-gray-500/50 rounded-full mx-auto"></div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyRewardSystem;