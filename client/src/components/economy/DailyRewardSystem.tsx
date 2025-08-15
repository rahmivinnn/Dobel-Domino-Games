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
      <div className="relative w-full max-w-5xl mx-auto bg-gradient-to-br from-amber-900 to-orange-900 rounded-2xl border-4 border-yellow-600 shadow-2xl overflow-hidden flex flex-col" style={{ height: '60vh' }}>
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
        <div className="p-4 flex-1">
          <div className="grid grid-cols-7 gap-3 h-full">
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
                  className={`bg-gradient-to-br from-amber-800/60 to-orange-900/60 rounded-lg p-2 border-2 border-yellow-600/50 flex flex-col items-center justify-between relative overflow-hidden ${
                    isToday ? 'ring-4 ring-yellow-400 animate-pulse bg-gradient-to-br from-yellow-600/40 to-orange-600/40 shadow-lg shadow-yellow-400/50' : ''
                  } ${isCompleted ? 'bg-gradient-to-br from-green-600/40 to-emerald-700/40 border-green-400' : ''}`}
                >
                  {/* Shiny 3D Background Effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent"></div>
                  <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/5 to-transparent"></div>
                  
                  {/* Ultra 3D Day Number */}
                  <div className="relative z-10 mb-2">
                    <div className="relative w-8 h-8 flex items-center justify-center">
                      {/* Multi-layer shadow for 3D depth */}
                      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-yellow-300 to-orange-600 transform translate-x-0.5 translate-y-0.5 blur-sm opacity-60"></div>
                      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-yellow-400 to-orange-700 transform translate-x-0.5 translate-y-0.5 opacity-80"></div>
                      
                      {/* Main 3D circle */}
                      <div className="relative w-full h-full rounded-full bg-gradient-to-br from-yellow-200 via-yellow-400 to-orange-600 border-2 border-yellow-100/50 shadow-lg flex items-center justify-center overflow-hidden">
                        {/* Inner highlight */}
                        <div className="absolute top-1 left-1 w-3 h-3 bg-gradient-to-br from-white/80 to-white/20 rounded-full blur-sm"></div>
                        
                        {/* Shiny top edge */}
                        <div className="absolute top-0 left-0 right-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent rounded-t-full"></div>
                        
                        {/* Number text */}
                        <span className="relative z-10 text-amber-900 font-black text-sm drop-shadow-sm" style={{
                          textShadow: '0px 1px 2px rgba(255,255,255,0.5), 0px -1px 1px rgba(0,0,0,0.3)'
                        }}>
                          {reward.day}
                        </span>
                      </div>
                    </div>
                    
                    {/* Day label */}
                    <div className="text-center mt-1">
                      <span className="text-yellow-200 text-xs font-bold drop-shadow-md">
                        Day {reward.day}
                      </span>
                    </div>
                  </div>

                  {/* Ultra 3D Star Icon */}
                  <div className="relative z-10 mb-2">
                    {reward.type === 'xp' ? (
                      <div className="relative">
                        {/* Multi-layer shadow for star */}
                        <div className="absolute inset-0 transform translate-x-1 translate-y-1 opacity-40">
                          <Star className="w-8 h-8 text-orange-800" fill="currentColor" />
                        </div>
                        <div className="absolute inset-0 transform translate-x-0.5 translate-y-0.5 opacity-60">
                          <Star className="w-8 h-8 text-yellow-600" fill="currentColor" />
                        </div>
                        
                        {/* Main 3D star */}
                        <div className="relative">
                          <Star className="w-8 h-8 text-yellow-300 filter drop-shadow-lg" fill="url(#starGradient)" />
                          
                          {/* Sparkle effect */}
                          <div className="absolute top-0 left-2 w-1 h-1 bg-white rounded-full animate-ping opacity-60"></div>
                          <div className="absolute top-2 right-0 w-0.5 h-0.5 bg-yellow-100 rounded-full animate-pulse"></div>
                        </div>
                        
                        {/* SVG Gradients for star */}
                        <svg width="0" height="0">
                          <defs>
                            <linearGradient id="starGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#fef3c7" />
                              <stop offset="30%" stopColor="#fbbf24" />
                              <stop offset="70%" stopColor="#f59e0b" />
                              <stop offset="100%" stopColor="#d97706" />
                            </linearGradient>
                          </defs>
                        </svg>
                      </div>
                    ) : reward.day === 7 ? (
                      <div className="relative">
                        {/* Special crown for day 7 */}
                        <div className="absolute inset-0 transform translate-x-1 translate-y-1 opacity-40">
                          <Crown className="w-8 h-8 text-purple-800" fill="currentColor" />
                        </div>
                        <div className="absolute inset-0 transform translate-x-0.5 translate-y-0.5 opacity-60">
                          <Crown className="w-8 h-8 text-purple-600" fill="currentColor" />
                        </div>
                        <Crown className="w-8 h-8 text-purple-300 relative filter drop-shadow-lg" fill="url(#crownGradient)" />
                        
                        <svg width="0" height="0">
                          <defs>
                            <linearGradient id="crownGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#e879f9" />
                              <stop offset="50%" stopColor="#a855f7" />
                              <stop offset="100%" stopColor="#7c3aed" />
                            </linearGradient>
                          </defs>
                        </svg>
                      </div>
                    ) : (
                      <div className="relative">
                        {/* Coins shadow effect */}
                        <div className="absolute inset-0 transform translate-x-1 translate-y-1 opacity-40">
                          <Coins className="w-8 h-8 text-yellow-800" />
                        </div>
                        <div className="absolute inset-0 transform translate-x-0.5 translate-y-0.5 opacity-60">
                          <Coins className="w-8 h-8 text-yellow-600" />
                        </div>
                        <Coins className="w-8 h-8 text-yellow-300 relative filter drop-shadow-lg" />
                      </div>
                    )}
                  </div>

                  {/* Reward text */}
                  <div className="text-center">
                    {reward.type === 'xp' ? (
                      <span className="text-yellow-300 text-xs font-bold drop-shadow-md">
                        {reward.reward}
                      </span>
                    ) : (
                      <div className="space-y-1">
                        {reward.coins && (
                          <div className="flex items-center justify-center gap-1">
                            <Coins className="w-3 h-3 text-yellow-400" />
                            <span className="text-yellow-300 text-xs font-bold">
                              {reward.coins}
                            </span>
                          </div>
                        )}
                        {reward.gems && (
                          <div className="flex items-center justify-center gap-1">
                            <Gem className="w-3 h-3 text-purple-400" />
                            <span className="text-purple-300 text-xs font-bold">
                              {reward.gems}
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Completion checkmark */}
                  {isCompleted && (
                    <div className="absolute top-1 right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-white shadow-lg">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  )}
                
                  {/* Glow effect for today */}
                  {isToday && (
                    <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-yellow-400/20 to-orange-500/20 animate-pulse"></div>
                  )}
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