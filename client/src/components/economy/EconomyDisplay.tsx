import { useState } from "react";
import { Coins, Gem, Star, TrendingUp, Trophy, Target } from "lucide-react";

interface EconomyDisplayProps {
  coins: number;
  gems: number;
  xp: number;
  level: number;
  rankPoints: number;
  onOpenStore: () => void;
  onOpenDailyRewards: () => void;
}

export default function EconomyDisplay({ 
  coins, 
  gems, 
  xp, 
  level, 
  rankPoints,
  onOpenStore, 
  onOpenDailyRewards 
}: EconomyDisplayProps) {
  const [showDetails, setShowDetails] = useState(false);

  const getRankTier = (points: number) => {
    if (points >= 3000) return { name: 'Legend', color: 'text-red-400', icon: '👑' };
    if (points >= 2500) return { name: 'Master', color: 'text-purple-400', icon: '🏅' };
    if (points >= 2000) return { name: 'Diamond', color: 'text-blue-400', icon: '💎' };
    if (points >= 1500) return { name: 'Platinum', color: 'text-gray-300', icon: '🥈' };
    if (points >= 1000) return { name: 'Gold', color: 'text-yellow-400', icon: '🥇' };
    if (points >= 500) return { name: 'Silver', color: 'text-gray-400', icon: '🥉' };
    return { name: 'Bronze', color: 'text-orange-400', icon: '🔱' };
  };

  const currentRank = getRankTier(rankPoints);
  const xpToNextLevel = (level + 1) * 100 - (xp % 100);

  return (
    <div className="bg-black/20 backdrop-blur-sm rounded-xl p-4 border border-yellow-400/30">
      {/* Main Economy Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        {/* Koin */}
        <div 
          className="flex items-center gap-2 bg-yellow-600/30 px-3 py-2 rounded-full cursor-pointer hover:bg-yellow-600/40 transition-all"
          onClick={onOpenStore}
        >
          <Coins className="w-5 h-5 text-yellow-400" />
          <span className="text-yellow-100 font-bold">
            {coins.toLocaleString()}
          </span>
        </div>

        {/* Permata */}
        <div 
          className="flex items-center gap-2 bg-purple-600/30 px-3 py-2 rounded-full cursor-pointer hover:bg-purple-600/40 transition-all"
          onClick={onOpenStore}
        >
          <Gem className="w-5 h-5 text-purple-400" />
          <span className="text-purple-100 font-bold">
            {gems.toLocaleString()}
          </span>
        </div>

        {/* XP & Level */}
        <div className="flex items-center gap-2 bg-blue-600/30 px-3 py-2 rounded-full">
          <Star className="w-5 h-5 text-blue-400" />
          <span className="text-blue-100 font-bold">
            Lv.{level} ({xp.toLocaleString()} XP)
          </span>
        </div>

        {/* Rank */}
        <div className="flex items-center gap-2 bg-gray-600/30 px-3 py-2 rounded-full">
          <span className="text-lg">{currentRank.icon}</span>
          <span className={`font-bold ${currentRank.color}`}>
            {currentRank.name}
          </span>
          <span className="text-gray-300 text-sm">
            ({rankPoints} RP)
          </span>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={onOpenStore}
          className="flex items-center gap-2 bg-orange-600/30 hover:bg-orange-600/40 px-3 py-1.5 rounded-full text-orange-200 text-sm font-bold transition-all"
        >
          🏪 Toko
        </button>
        
        <button
          onClick={onOpenDailyRewards}
          className="flex items-center gap-2 bg-green-600/30 hover:bg-green-600/40 px-3 py-1.5 rounded-full text-green-200 text-sm font-bold transition-all"
        >
          📅 Daily
        </button>

        <button
          onClick={() => setShowDetails(!showDetails)}
          className="flex items-center gap-2 bg-gray-600/30 hover:bg-gray-600/40 px-3 py-1.5 rounded-full text-gray-200 text-sm font-bold transition-all"
        >
          📊 Stats
        </button>
      </div>

      {/* Detailed Stats */}
      {showDetails && (
        <div className="mt-4 bg-black/30 rounded-lg p-3 border border-yellow-400/20">
          <h4 className="text-yellow-200 font-bold mb-3 text-center">Detail Ekonomi</h4>
          
          <div className="grid grid-cols-2 gap-3 text-sm">
            {/* XP Progress */}
            <div className="col-span-2">
              <div className="flex justify-between text-blue-200 mb-1">
                <span>Progress ke Level {level + 1}</span>
                <span>{xpToNextLevel} XP lagi</span>
              </div>
              <div className="bg-black/40 rounded-full h-2">
                <div 
                  className="bg-blue-400 h-full rounded-full transition-all"
                  style={{ width: `${((xp % 100) / 100) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Sumber Koin */}
            <div>
              <h5 className="text-yellow-200 font-bold mb-2">💰 Sumber Koin:</h5>
              <ul className="text-yellow-100/80 text-xs space-y-1">
                <li>🎮 Login Harian</li>
                <li>🏆 Menang Game</li>
                <li>🎲 Mini Games</li>
                <li>📈 Referral Bonus</li>
              </ul>
            </div>

            {/* Sumber Permata */}
            <div>
              <h5 className="text-purple-200 font-bold mb-2">💎 Sumber Permata:</h5>
              <ul className="text-purple-100/80 text-xs space-y-1">
                <li>🛒 Top Up</li>
                <li>🎁 Event Khusus</li>
                <li>🧩 Misi Mingguan</li>
                <li>🏆 Top Rank</li>
              </ul>
            </div>

            {/* Penggunaan Koin */}
            <div>
              <h5 className="text-yellow-200 font-bold mb-2">🛍️ Pakai Koin:</h5>
              <ul className="text-yellow-100/80 text-xs space-y-1">
                <li>🎟️ Tiket Event</li>
                <li>👤 Avatar & Emoji</li>
                <li>✨ Efek Visual</li>
                <li>🎮 Item Biasa</li>
              </ul>
            </div>

            {/* Penggunaan Permata */}
            <div>
              <h5 className="text-purple-200 font-bold mb-2">💎 Pakai Permata:</h5>
              <ul className="text-purple-100/80 text-xs space-y-1">
                <li>🖼️ Frame Premium</li>
                <li>🏆 Turnamen Elite</li>
                <li>🚀 XP Booster</li>
                <li>🎴 E-Member Card</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}