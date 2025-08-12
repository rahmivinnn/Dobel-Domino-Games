import { useState, useEffect } from "react";
import { X, Calendar, Coins, Gem, Star, Gift } from "lucide-react";
import UnityButton from "../ui/UnityButton";

interface DailyReward {
  day: number;
  type: 'coins' | 'gems' | 'xp' | 'special';
  amount: number;
  description: string;
  claimed: boolean;
  special?: boolean;
}

interface DailyRewardSystemProps {
  onClose: () => void;
  loginStreak: number;
  onClaimReward: (reward: DailyReward) => void;
}

export default function DailyRewardSystem({ onClose, loginStreak, onClaimReward }: DailyRewardSystemProps) {
  const [rewards, setRewards] = useState<DailyReward[]>([]);
  const [claimAnimation, setClaimAnimation] = useState<number | null>(null);

  useEffect(() => {
    // Weekly rewards sesuai workflow koin & permata
    const weeklyRewards: DailyReward[] = [
      { 
        day: 1, 
        type: 'coins', 
        amount: 50, 
        description: '🎮 Login Bonus Hari 1',
        claimed: false 
      },
      { 
        day: 2, 
        type: 'coins', 
        amount: 75, 
        description: '🎮 Login Bonus Hari 2',
        claimed: false 
      },
      { 
        day: 3, 
        type: 'xp', 
        amount: 100, 
        description: '⭐ XP Bonus Hari 3',
        claimed: false 
      },
      { 
        day: 4, 
        type: 'coins', 
        amount: 100, 
        description: '🎮 Login Bonus Hari 4',
        claimed: false 
      },
      { 
        day: 5, 
        type: 'gems', 
        amount: 5, 
        description: '💎 Permata Bonus Hari 5',
        claimed: false 
      },
      { 
        day: 6, 
        type: 'coins', 
        amount: 150, 
        description: '🎮 Login Bonus Hari 6',
        claimed: false 
      },
      { 
        day: 7, 
        type: 'special', 
        amount: 300, 
        description: '🎁 Weekly Mega Bonus!',
        claimed: false,
        special: true 
      }
    ];

    // Mark rewards as claimed based on login streak
    const updatedRewards = weeklyRewards.map((reward) => ({
      ...reward,
      claimed: reward.day <= loginStreak
    }));

    setRewards(updatedRewards);
  }, [loginStreak]);

  const handleClaimReward = (reward: DailyReward) => {
    if (reward.claimed || reward.day !== loginStreak + 1) return;

    setClaimAnimation(reward.day);
    onClaimReward(reward);

    // Update local state
    setRewards(prev => prev.map(r => 
      r.day === reward.day ? { ...r, claimed: true } : r
    ));

    // Clear animation after delay
    setTimeout(() => {
      setClaimAnimation(null);
    }, 2000);
  };

  const getRewardIcon = (reward: DailyReward) => {
    switch (reward.type) {
      case 'coins':
        return <Coins className="w-8 h-8 text-yellow-400" />;
      case 'gems':
        return <Gem className="w-8 h-8 text-purple-400" />;
      case 'xp':
        return <Star className="w-8 h-8 text-blue-400" />;
      case 'special':
        return <Gift className="w-8 h-8 text-orange-400" />;
      default:
        return <Gift className="w-8 h-8 text-gray-400" />;
    }
  };

  const getRewardColor = (reward: DailyReward) => {
    if (reward.special) return 'border-orange-500 bg-orange-500/20';
    if (reward.claimed) return 'border-green-500 bg-green-500/20';
    if (reward.day === loginStreak + 1) return 'border-yellow-500 bg-yellow-500/20';
    return 'border-gray-500 bg-gray-500/20';
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-b from-amber-900 via-orange-900 to-red-900 rounded-xl p-6 border-2 border-yellow-400 shadow-2xl relative overflow-hidden max-w-2xl w-full">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-black text-yellow-200 mb-2">
            📅 HADIAH HARIAN
          </h1>
          <p className="text-yellow-100/80">
            Login setiap hari untuk koin gratis!
          </p>
          <div className="mt-3 bg-black/30 rounded-lg p-3">
            <div className="flex items-center justify-center gap-2">
              <Calendar className="w-5 h-5 text-yellow-400" />
              <span className="text-yellow-200 font-bold">
                Streak Saat Ini: {loginStreak} hari
              </span>
            </div>
          </div>
        </div>

        {/* Rewards Grid */}
        <div className="grid grid-cols-7 gap-3 mb-6">
          {rewards.map((reward) => (
            <div
              key={reward.day}
              className={`
                relative border-2 rounded-lg p-3 text-center transition-all
                ${getRewardColor(reward)}
                ${claimAnimation === reward.day ? 'animate-pulse scale-110' : ''}
              `}
            >
              {/* Day Number */}
              <div className="text-xs font-bold text-yellow-200 mb-2">
                Hari {reward.day}
              </div>

              {/* Reward Icon */}
              <div className="flex justify-center mb-2">
                {getRewardIcon(reward)}
              </div>

              {/* Reward Amount */}
              <div className="text-sm font-bold text-white">
                {reward.amount}
                {reward.type === 'coins' && ' K'}
                {reward.type === 'gems' && ' G'}
                {reward.type === 'xp' && ' XP'}
                {reward.type === 'special' && ' K+'}
              </div>

              {/* Status */}
              {reward.claimed && (
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">✓</span>
                </div>
              )}

              {/* Claim Button */}
              {reward.day === loginStreak + 1 && !reward.claimed && (
                <UnityButton
                  onClick={() => handleClaimReward(reward)}
                  size="sm"
                  className="mt-2 w-full bg-green-600 hover:bg-green-700 text-xs"
                >
                  Klaim
                </UnityButton>
              )}
            </div>
          ))}
        </div>

        {/* Reward Details */}
        <div className="bg-black/30 rounded-lg p-4 mb-4">
          <h3 className="text-yellow-200 font-bold mb-3 text-center">
            Detail Hadiah Minggu Ini
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            {rewards.map((reward) => (
              <div
                key={reward.day}
                className={`flex items-center gap-2 p-2 rounded ${
                  reward.claimed ? 'text-green-300' : 'text-yellow-100/80'
                }`}
              >
                <span className="w-6 text-center">
                  {reward.claimed ? '✅' : reward.day === loginStreak + 1 ? '👉' : '📅'}
                </span>
                <span>{reward.description}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="text-center text-yellow-100/60 text-sm">
          <p>💡 Jangan lewatkan login harian untuk memaksimalkan reward!</p>
          <p>🔥 Streak yang lebih panjang = hadiah yang lebih besar!</p>
        </div>
      </div>
    </div>
  );
}