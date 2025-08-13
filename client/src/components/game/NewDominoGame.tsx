import React, { useState, useEffect } from 'react';
import { ArrowLeft, Trophy, Star, Coins, Gem, Settings, Gift, Users, Crown, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { useEconomy } from '../../lib/stores/useEconomy';
import GameModeSelector from '../economy/GameModeSelector';
// Placeholder - GameBoard will be implemented inline
import PlayerProfile from '../ui/PlayerProfile';
import EconomyDisplay from '../economy/EconomyDisplay';

// Game Modes
type GameMode = 'casual' | 'xp' | 'ranked' | 'competitive';

// Player Data
interface PlayerData {
  id: string;
  username: string;
  level: number;
  xp: number;
  rank: string;
  rankPoints: number;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond' | 'Master' | 'Legend';
  coins: number;
  gems: number;
  dailyStreak: number;
  totalWins: number;
  totalLosses: number;
  winRate: number;
}

// Component Props
interface NewDominoGameProps {
  onBack: () => void;
}

const NewDominoGame: React.FC<NewDominoGameProps> = ({ onBack }) => {
  const { coins, gems, addCoins, addGems, addXP } = useEconomy();
  
  // Game States
  const [currentMode, setCurrentMode] = useState<GameMode | null>(null);
  const [showModeSelector, setShowModeSelector] = useState(true);
  const [gameInProgress, setGameInProgress] = useState(false);
  
  // Player Data
  const [playerData] = useState<PlayerData>({
    id: 'player_' + Date.now(),
    username: 'ANDA',
    level: 15,
    xp: 2450,
    rank: 'Gold III',
    rankPoints: 1247,
    tier: 'Gold',
    coins: coins,
    gems: gems,
    dailyStreak: 3,
    totalWins: 87,
    totalLosses: 43,
    winRate: 66.9
  });

  // Mode Configuration
  const modeConfig = {
    casual: {
      title: 'CASUAL',
      subtitle: 'Mode Santai',
      icon: '🎮',
      cost: 0,
      currency: 'free',
      description: 'Main santai tanpa tekanan',
      rewards: 'Koin dasar',
      color: 'from-blue-500 to-indigo-600'
    },
    xp: {
      title: 'XP MODE',
      subtitle: 'Farming XP',
      icon: '⭐',
      cost: 100,
      currency: 'coins',
      description: 'Kumpulkan XP untuk naik level',
      rewards: 'XP Besar + Koin',
      color: 'from-purple-500 to-violet-600'
    },
    ranked: {
      title: 'RANKED',
      subtitle: 'Kompetisi Rank',
      icon: '🏆',
      cost: 250,
      currency: 'coins',
      description: 'Naik rank & masuk leaderboard',
      rewards: 'Rank Points + XP + Koin',
      color: 'from-amber-500 to-orange-600'
    },
    competitive: {
      title: 'COMPETITIVE',
      subtitle: 'Turnamen Elite',
      icon: '👑',
      cost: 50,
      currency: 'gems',
      description: 'Event premium dengan hadiah besar',
      rewards: 'Permata + E-Member Card',
      color: 'from-red-500 to-pink-600'
    }
  };

  // Handle Mode Selection
  const handleModeSelect = (mode: GameMode) => {
    const config = modeConfig[mode];
    
    // Check if player has enough currency
    if (config.currency === 'coins' && coins < config.cost) {
      toast.error(`Koin tidak cukup! Butuh ${config.cost} koin`);
      return;
    }
    
    if (config.currency === 'gems' && gems < config.cost) {
      toast.error(`Permata tidak cukup! Butuh ${config.cost} permata`);
      return;
    }
    
    // Deduct currency if not free
    if (config.cost > 0) {
      if (config.currency === 'coins') {
        // addCoins(-config.cost); // Will implement proper deduction
      } else if (config.currency === 'gems') {
        // addGems(-config.cost); // Will implement proper deduction
      }
    }
    
    setCurrentMode(mode);
    setShowModeSelector(false);
    setGameInProgress(true);
    
    toast.success(`Memulai ${config.title}!`);
    console.log(`Starting ${mode} mode...`);
  };

  // Handle Game End
  const handleGameEnd = (result: 'win' | 'lose' | 'draw') => {
    if (!currentMode) return;
    
    const config = modeConfig[currentMode];
    let rewards = { coins: 0, xp: 0, rankPoints: 0, gems: 0 };
    
    // Calculate rewards based on mode and result
    switch (currentMode) {
      case 'casual':
        rewards = result === 'win' ? { coins: 50, xp: 25, rankPoints: 0, gems: 0 } :
                  result === 'lose' ? { coins: 20, xp: 10, rankPoints: 0, gems: 0 } :
                  { coins: 30, xp: 15, rankPoints: 0, gems: 0 };
        break;
        
      case 'xp':
        rewards = result === 'win' ? { coins: 100, xp: 150, rankPoints: 0, gems: 0 } :
                  result === 'lose' ? { coins: 30, xp: 50, rankPoints: 0, gems: 0 } :
                  { coins: 60, xp: 80, rankPoints: 0, gems: 0 };
        break;
        
      case 'ranked':
        rewards = result === 'win' ? { coins: 80, xp: 100, rankPoints: 25, gems: 0 } :
                  result === 'lose' ? { coins: 20, xp: 30, rankPoints: -15, gems: 0 } :
                  { coins: 40, xp: 50, rankPoints: 5, gems: 0 };
        break;
        
      case 'competitive':
        rewards = result === 'win' ? { coins: 200, xp: 200, rankPoints: 50, gems: 25 } :
                  result === 'lose' ? { coins: 50, xp: 50, rankPoints: 0, gems: 5 } :
                  { coins: 100, xp: 100, rankPoints: 10, gems: 10 };
        break;
    }
    
    // Apply rewards
    addCoins(rewards.coins);
    addXP(rewards.xp);
    if (rewards.gems > 0) {
      addGems(rewards.gems);
    }
    
    // Show rewards message
    const resultText = result === 'win' ? 'MENANG!' : result === 'lose' ? 'KALAH!' : 'SERI!';
    const rewardText = `+${rewards.coins} koin, +${rewards.xp} XP` + 
                      (rewards.rankPoints !== 0 ? `, ${rewards.rankPoints > 0 ? '+' : ''}${rewards.rankPoints} RP` : '') +
                      (rewards.gems > 0 ? `, +${rewards.gems} permata` : '');
    
    toast.success(`${resultText}\nHadiah: ${rewardText}`);
    
    // Reset game state
    setGameInProgress(false);
    setCurrentMode(null);
    setShowModeSelector(true);
  };

  return (
    <div className="w-full h-screen bg-gradient-to-br from-emerald-600 via-green-600 to-emerald-700 overflow-hidden relative">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-transparent via-emerald-800/30 to-green-900/40"></div>
      <div className="absolute inset-0" style={{
        backgroundImage: `radial-gradient(circle at 25% 25%, rgba(255,255,255,0.1) 1px, transparent 1px),
                         radial-gradient(circle at 75% 75%, rgba(255,255,255,0.1) 1px, transparent 1px)`,
        backgroundSize: '40px 40px'
      }}></div>
      
      {/* Top Header */}
      <div className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-r from-amber-600 via-orange-500 to-red-600 p-4 shadow-xl border-b-4 border-yellow-700">
        <div className="flex justify-between items-center">
          {/* Left - Back Button & Title */}
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="bg-white/20 hover:bg-white/30 p-3 rounded-xl transition-colors border border-white/30 backdrop-blur-sm"
            >
              <ArrowLeft className="w-6 h-6 text-white" />
            </button>
            <div className="text-white">
              <div className="text-lg font-black">DOMINO ESPORTS</div>
              <div className="text-sm opacity-90">
                {currentMode ? modeConfig[currentMode].title : 'Pilih Mode Permainan'}
              </div>
            </div>
          </div>

          {/* Center - Economy Display */}
          <div className="flex items-center gap-6">
            <EconomyDisplay />
          </div>

          {/* Right - Action Buttons */}
          <div className="flex items-center gap-3">
            <button className="bg-purple-500/80 hover:bg-purple-600/80 p-3 rounded-xl transition-colors border border-white/30 backdrop-blur-sm">
              <Gift className="w-5 h-5 text-white" />
            </button>
            <button className="bg-green-500/80 hover:bg-green-600/80 p-3 rounded-xl transition-colors border border-white/30 backdrop-blur-sm">
              <Settings className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="absolute inset-0 pt-20">
        {showModeSelector && (
          <div className="w-full h-full flex items-center justify-center p-8">
            <div className="max-w-6xl w-full">
              {/* Player Profile Section */}
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-4 bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-2xl">
                  <div className="relative">
                    <img
                      src="/images/karakterr.png"
                      alt={playerData.username}
                      className="w-16 h-16 rounded-full border-4 border-white shadow-xl"
                    />
                    <div className="absolute -bottom-1 -right-1 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-sm font-black rounded-full w-8 h-8 flex items-center justify-center border-2 border-white">
                      {playerData.level}
                    </div>
                  </div>
                  <div className="text-left">
                    <div className="text-2xl font-black text-white">{playerData.username}</div>
                    <div className="text-lg text-yellow-300 font-bold">{playerData.rank}</div>
                    <div className="text-sm text-green-200">Win Rate: {playerData.winRate}%</div>
                  </div>
                  <div className="text-right ml-8">
                    <div className="text-sm text-white/80">XP: {playerData.xp}</div>
                    <div className="text-sm text-white/80">RP: {playerData.rankPoints}</div>
                    <div className="text-sm text-white/80">Streak: {playerData.dailyStreak} hari</div>
                  </div>
                </div>
              </div>

              {/* Mode Selection Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {Object.entries(modeConfig).map(([key, config]) => (
                  <div
                    key={key}
                    onClick={() => handleModeSelect(key as GameMode)}
                    className={`relative group cursor-pointer transform transition-all duration-300 hover:scale-105 hover:rotate-1`}
                  >
                    <div className={`bg-gradient-to-br ${config.color} rounded-2xl p-6 border-2 border-white/30 shadow-2xl backdrop-blur-sm overflow-hidden`}>
                      {/* Background Pattern */}
                      <div className="absolute inset-0 opacity-20" style={{
                        backgroundImage: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.3) 1px, transparent 1px)`,
                        backgroundSize: '20px 20px'
                      }}></div>
                      
                      {/* Content */}
                      <div className="relative z-10">
                        <div className="text-center mb-4">
                          <div className="text-4xl mb-2">{config.icon}</div>
                          <div className="text-xl font-black text-white">{config.title}</div>
                          <div className="text-sm text-white/90">{config.subtitle}</div>
                        </div>
                        
                        <div className="space-y-2 text-sm text-white/90">
                          <div>{config.description}</div>
                          <div className="font-bold text-yellow-200">{config.rewards}</div>
                        </div>
                        
                        {/* Cost */}
                        <div className="mt-4 pt-4 border-t border-white/30">
                          {config.cost === 0 ? (
                            <div className="text-center text-green-200 font-bold">GRATIS</div>
                          ) : (
                            <div className="flex items-center justify-center gap-2">
                              {config.currency === 'coins' ? (
                                <Coins className="w-4 h-4 text-yellow-400" />
                              ) : (
                                <Gem className="w-4 h-4 text-purple-400" />
                              )}
                              <span className="text-white font-bold">{config.cost}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Hover Effect */}
                      <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Additional Info */}
              <div className="mt-8 text-center">
                <div className="inline-flex items-center gap-4 bg-black/20 backdrop-blur-md rounded-xl p-4 border border-white/20">
                  <div className="text-white/80 text-sm">
                    💡 Tip: Mode Competitive memberikan E-Member Card untuk kualifikasi turnamen offline!
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {gameInProgress && currentMode && (
          <div className="w-full h-full flex items-center justify-center">
            <div className="bg-black/20 backdrop-blur-md rounded-2xl p-8 border border-white/20 text-center">
              <div className="text-3xl mb-4">{modeConfig[currentMode].icon}</div>
              <div className="text-2xl font-bold text-white mb-4">{modeConfig[currentMode].title}</div>
              <div className="text-white/80 mb-6">Game akan dimulai...</div>
              <div className="flex gap-4 justify-center">
                <button
                  onClick={() => handleGameEnd('win')}
                  className="bg-green-500 hover:bg-green-600 text-white font-bold px-6 py-3 rounded-xl"
                >
                  Simulasi Menang
                </button>
                <button
                  onClick={() => handleGameEnd('lose')}
                  className="bg-red-500 hover:bg-red-600 text-white font-bold px-6 py-3 rounded-xl"
                >
                  Simulasi Kalah
                </button>
                <button
                  onClick={() => {
                    setGameInProgress(false);
                    setCurrentMode(null);
                    setShowModeSelector(true);
                  }}
                  className="bg-gray-500 hover:bg-gray-600 text-white font-bold px-6 py-3 rounded-xl"
                >
                  Kembali
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NewDominoGame;