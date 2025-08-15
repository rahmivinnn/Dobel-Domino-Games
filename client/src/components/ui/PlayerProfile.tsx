import React from 'react';
import { Coins, Gem, Star } from 'lucide-react';

interface PlayerProfileProps {
  playerName?: string;
  level?: number;
  coins?: number;
  gems?: number;
  avatar?: string;
  xp?: number;
  maxXp?: number;
}

const PlayerProfile: React.FC<PlayerProfileProps> = ({
  playerName = "Vina 1984",
  level = 15,
  coins = 470228,
  gems = 2335,
  avatar = "/images/karakterr1.png",
  xp = 750,
  maxXp = 1000
}) => {
  const xpPercentage = (xp / maxXp) * 100;

  return (
    <div className="absolute top-6 left-6 z-30">
      <div className="bg-gradient-to-r from-amber-900/95 to-orange-900/95 rounded-xl border-2 border-yellow-600 shadow-xl backdrop-blur-sm">
        <div className="flex items-center gap-2 p-2">
          {/* Character Avatar - Half Body */}
          <div className="relative">
            <div className="w-12 h-16 rounded-lg overflow-hidden bg-gradient-to-b from-amber-600/30 to-transparent border-2 border-yellow-500/50">
              <img 
                src={avatar}
                alt={playerName}
                className="w-full h-full object-cover object-top scale-105"
                onError={(e) => {
                  console.log('Character image failed to load:', avatar);
                  e.currentTarget.src = "/images/w1_1755234922892.png"; // fallback
                }}
                onLoad={() => console.log('Character image loaded:', avatar)}
              />
            </div>
            
            {/* Level Badge */}
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full border-2 border-white flex items-center justify-center">
              <span className="text-white text-xs font-bold">{level}</span>
            </div>
          </div>
          
          {/* Player Info */}
          <div className="flex-1 min-w-0">
            {/* Player Name */}
            <div className="flex items-center gap-1 mb-1">
              <h3 className="text-white font-bold text-xs truncate">{playerName}</h3>
              <Star className="w-2 h-2 text-yellow-400 fill-current" />
            </div>
            
            {/* XP Progress Bar */}
            <div className="mb-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-yellow-300 text-xs">Lv {level}</span>
                <span className="text-yellow-300 text-xs">{xp}/{maxXp}</span>
              </div>
              <div className="bg-black/40 rounded-full h-1 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-yellow-400 to-orange-500 h-full transition-all duration-500"
                  style={{ width: `${xpPercentage}%` }}
                />
              </div>
            </div>
            
            {/* Currency Display */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-black/30 px-1 py-0.5 rounded">
                <Coins className="w-2 h-2 text-yellow-400" />
                <span className="text-yellow-300 text-xs font-bold">
                  {(coins / 1000).toFixed(0)}k
                </span>
              </div>
              
              <div className="flex items-center gap-1 bg-black/30 px-1 py-0.5 rounded">
                <Gem className="w-2 h-2 text-purple-400" />
                <span className="text-purple-300 text-xs font-bold">
                  {gems.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayerProfile;