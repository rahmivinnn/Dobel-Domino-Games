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
            Daily Login
          </h2>
          
          <div className="flex items-center gap-2 mt-2">
            <Flame className="w-4 h-4 text-orange-400" />
            <span className="text-yellow-300 text-sm">Streak: {dailyLoginStreak}/7 hari</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-2 flex-1 overflow-y-auto">
          <div className="space-y-2">
            {[
              { day: 1, type: 'basic', reward: '50 XP' },
              { day: 2, type: 'basic', reward: '100 XP' },
              { day: 3, type: 'basic', reward: '150 XP' },
              { day: 4, coins: 300, gems: 200 },
              { day: 5, coins: 350, gems: 200 },
              { day: 6, coins: 400 },
              { day: 7, coins: 1000, gems: 25, special: true }
            ].slice(0, 7).map((reward, index) => {
              const isCompleted = index < dailyLoginStreak;
              const isToday = index === dailyLoginStreak && canClaim;

              return (
                <div
                  key={reward.day}
                  className={`bg-black/20 rounded-lg p-2 border border-yellow-600/30 ${
                    isToday ? 'ring-2 ring-yellow-400 animate-pulse' : ''
                  } ${isCompleted ? 'bg-green-600/20' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-yellow-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-xs">{reward.day}</span>
                      </div>
                      <div>
                        <h4 className="text-white font-bold text-sm">Hari {reward.day}</h4>
                        <p className="text-yellow-300 text-xs">
                          {reward.type === 'basic' ? reward.reward : 
                           reward.coins ? `${reward.coins} Koin` : 'Hadiah Spesial'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {isCompleted && (
                        <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs">✓</span>
                        </div>
                      )}
                      {isToday && canClaim && (
                        <button 
                          onClick={handleClaim}
                          className="px-2 py-1 bg-amber-700 hover:bg-amber-600 text-white text-xs rounded transition-colors border border-yellow-600"
                        >
                          Klaim
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Progress bar */}
            <div className="bg-black/20 rounded-lg p-2 border border-yellow-600/30">
              <div className="flex items-center justify-between mb-1">
                <span className="text-yellow-300 text-xs">Progress Mingguan</span>
                <span className="text-white text-xs">{dailyLoginStreak}/7</span>
              </div>
              <div className="bg-black/40 rounded-full h-1.5 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-yellow-400 to-orange-500 h-full transition-all duration-500"
                  style={{ width: `${(dailyLoginStreak / 7) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyRewardSystem;