import React, { useState } from 'react';
import { Crown, Users, Trophy, Zap, Coins, Gem, Star, Target, Clock, Gift } from 'lucide-react';
import { useEconomy } from '../../lib/stores/useEconomy';
import { toast } from 'sonner';

interface GameMode {
  id: 'casual' | 'ranked' | 'tournament' | 'competitive';
  name: string;
  description: string;
  icon: React.ReactNode;
  entryFee: { coins?: number; gems?: number };
  rewards: {
    win: { coins: number; xp: number; special?: string };
    participate: { coins: number; xp: number; special?: string };
  };
  requirements?: string;
  color: string;
  bgGradient: string;
}

const GAME_MODES: GameMode[] = [
  {
    id: 'casual',
    name: 'Casual/XP Mode',
    description: 'Mode santai untuk farming XP tanpa risiko rank! Matchmaking acak 2-4 pemain.',
    icon: <Users className="w-8 h-8" />,
    entryFee: {},
    rewards: {
      win: { coins: 0, xp: 100 },
      participate: { coins: 0, xp: 30 }
    },
    color: 'text-green-600',
    bgGradient: 'from-green-400 to-emerald-500'
  },
  {
    id: 'ranked',
    name: 'Ranked/Kompetitif', 
    description: 'Mode serius dengan tier Bronze-Legend! Matchmaking berdasarkan rank, reset season 30 hari.',
    icon: <Crown className="w-8 h-8" />,
    entryFee: {},
    rewards: {
      win: { coins: 0, xp: 80, special: '+25 Rank Points' },
      participate: { coins: 0, xp: 20, special: '-15 Rank Points (kalah)' }
    },
    color: 'text-yellow-600',
    bgGradient: 'from-yellow-400 to-orange-500'
  },
  {
    id: 'tournament',
    name: 'Tournament Mode',
    description: 'Turnamen elite dengan hadiah besar! Butuh E-Member Card untuk akses penuh.',
    icon: <Trophy className="w-8 h-8" />,
    entryFee: { gems: 20 },
    rewards: {
      win: { coins: 500, xp: 200, special: 'Elite Badge + Qualification' },
      participate: { coins: 100, xp: 50 }
    },
    requirements: 'E-Member Card untuk hadiah penuh',
    color: 'text-purple-600',
    bgGradient: 'from-purple-400 to-pink-500'
  },
  {
    id: 'competitive',
    name: 'Competitive Mode',
    description: 'Mode pro dengan lawan kuat! Latihan untuk turnamen offline seperti MPL style.',
    icon: <Zap className="w-8 h-8" />,
    entryFee: { coins: 200 },
    rewards: {
      win: { coins: 300, xp: 150, special: '+35 Rank Points' },
      participate: { coins: 100, xp: 40 }
    },
    color: 'text-red-600',
    bgGradient: 'from-red-400 to-rose-500'
  }
];

interface GameModeSelectorProps {
  onModeSelect: (mode: string) => void;
  onClose: () => void;
}

const GameModeSelector: React.FC<GameModeSelectorProps> = ({ onModeSelect, onClose }) => {
  const { coins, gems, spendCoins, spendGems, currentRank, level } = useEconomy();
  const [selectedMode, setSelectedMode] = useState<string | null>(null);

  const handleModeSelect = (mode: GameMode) => {
    // Check entry fees
    if (mode.entryFee.coins && coins < mode.entryFee.coins) {
      toast.error(`Koin tidak cukup! Butuh ${mode.entryFee.coins} koin.`);
      return;
    }
    
    if (mode.entryFee.gems && gems < mode.entryFee.gems) {
      toast.error(`Permata tidak cukup! Butuh ${mode.entryFee.gems} permata.`);
      return;
    }

    // Special requirements check
    if (mode.id === 'tournament' && !hasEMemberCard()) {
      toast.warning('Untuk hadiah penuh turnamen, diperlukan E-Member Card!');
    }

    // Deduct entry fees
    if (mode.entryFee.coins) {
      spendCoins(mode.entryFee.coins);
    }
    if (mode.entryFee.gems) {
      spendGems(mode.entryFee.gems);
    }

    toast.success(`Memasuki ${mode.name}!`);
    onModeSelect(mode.id);
  };

  const hasEMemberCard = () => {
    // Check if player has E-Member Card (premium membership)
    return level >= 10 && currentRank !== 'Bronze'; // Simple requirement
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border-4 border-orange-300 max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* HGI Style Header */}
        <div className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 p-6 rounded-t-3xl border-b-4 border-white/20">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-black text-white drop-shadow-lg">Mode Offline</h2>
              <p className="text-white/90 font-medium">Tidak perlu internet</p>
            </div>
            <button
              onClick={onClose}
              className="bg-white/20 hover:bg-white/30 p-2 rounded-full transition-colors border border-white/30"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>

        {/* Economy Display */}
        <div className="p-4 bg-gray-800/50 border-b border-gray-700">
          <div className="flex justify-center gap-6">
            <div className="flex items-center gap-2 bg-yellow-500/20 px-4 py-2 rounded-full">
              <Coins className="w-5 h-5 text-yellow-400" />
              <span className="text-white font-bold">{coins.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2 bg-purple-500/20 px-4 py-2 rounded-full">
              <Gem className="w-5 h-5 text-purple-400" />
              <span className="text-white font-bold">{gems.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2 bg-blue-500/20 px-4 py-2 rounded-full">
              <Crown className="w-5 h-5 text-blue-400" />
              <span className="text-white font-bold">{currentRank}</span>
            </div>
          </div>
        </div>

        {/* Game Modes Grid */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {GAME_MODES.map((mode) => (
            <div
              key={mode.id}
              className={`
                relative bg-gradient-to-br ${mode.bgGradient} p-6 rounded-3xl shadow-xl cursor-pointer
                transform transition-all duration-300 hover:scale-105 hover:shadow-2xl
                border-2 border-white/20 hover:border-white/40
                ${selectedMode === mode.id ? 'ring-4 ring-yellow-400/50' : ''}
              `}
              onClick={() => setSelectedMode(mode.id)}
            >
              {/* Mode Icon & Title */}
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-white/20 rounded-full">
                  {mode.icon}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{mode.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    {mode.entryFee.coins && (
                      <span className="flex items-center gap-1 bg-black/30 px-2 py-1 rounded-full text-xs text-white">
                        <Coins className="w-3 h-3" />
                        {mode.entryFee.coins}
                      </span>
                    )}
                    {mode.entryFee.gems && (
                      <span className="flex items-center gap-1 bg-black/30 px-2 py-1 rounded-full text-xs text-white">
                        <Gem className="w-3 h-3" />
                        {mode.entryFee.gems}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Description */}
              <p className="text-white/90 text-sm mb-4 leading-relaxed">
                {mode.description}
              </p>

              {/* Requirements */}
              {mode.requirements && (
                <div className="bg-black/30 rounded-2xl p-3 mb-4">
                  <p className="text-yellow-200 text-xs">
                    <Target className="w-3 h-3 inline mr-1" />
                    {mode.requirements}
                  </p>
                </div>
              )}

              {/* Rewards */}
              <div className="space-y-2">
                <div className="bg-black/30 rounded-2xl p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Trophy className="w-4 h-4 text-yellow-300" />
                    <span className="text-white font-semibold text-sm">Menang:</span>
                  </div>
                  <div className="flex gap-3 text-xs">
                    <span className="flex items-center gap-1 text-yellow-200">
                      <Coins className="w-3 h-3" />
                      {mode.rewards.win.coins}
                    </span>
                    <span className="flex items-center gap-1 text-blue-200">
                      <Star className="w-3 h-3" />
                      {mode.rewards.win.xp} XP
                    </span>
                    {mode.rewards.win.special && (
                      <span className="text-green-200">
                        +{mode.rewards.win.special}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Select Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleModeSelect(mode);
                }}
                className="w-full mt-4 bg-white/20 hover:bg-white/30 border border-white/30 text-white font-bold py-3 rounded-2xl transition-all duration-300 hover:scale-105"
              >
                Pilih Mode
              </button>
            </div>
          ))}
        </div>

        {/* Tips */}
        <div className="p-6 bg-gray-800/30 rounded-b-3xl border-t border-gray-700">
          <div className="text-center">
            <h4 className="text-white font-bold mb-2">💡 Tips Ekonomi Game</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-300">
              <div className="bg-blue-900/30 p-3 rounded-2xl">
                <Gift className="w-5 h-5 text-blue-400 mx-auto mb-1" />
                <p>Login harian untuk bonus koin & streak</p>
              </div>
              <div className="bg-green-900/30 p-3 rounded-2xl">
                <Clock className="w-5 h-5 text-green-400 mx-auto mb-1" />
                <p>Mode Casual gratis & cocok untuk latihan</p>
              </div>
              <div className="bg-purple-900/30 p-3 rounded-2xl">
                <Crown className="w-5 h-5 text-purple-400 mx-auto mb-1" />
                <p>Ranked & Tournament berikan hadiah terbesar</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameModeSelector;