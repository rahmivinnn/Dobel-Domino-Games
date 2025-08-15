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
  avatar = "/images/w2.png",
  xp = 750,
  maxXp = 1000
}) => {
  const xpPercentage = (xp / maxXp) * 100;

  return (
    <div className="absolute top-6 left-6 z-30">
      <div className="rounded-2xl border-2 shadow-2xl backdrop-blur-sm" style={{
        background: 'linear-gradient(145deg, #654321, #8b4513)',
        borderColor: '#cd853f',
        boxShadow: '0 8px 24px rgba(101, 67, 33, 0.4), inset 0 1px 3px rgba(255, 255, 255, 0.1)'
      }}>
        <div className="flex items-center gap-2 p-2">
          {/* Character Avatar - Half Body */}
          <div className="relative">
            <div className="w-12 h-16 rounded-lg overflow-hidden border-2" style={{
              background: 'linear-gradient(145deg, #daa520, #b8860b)',
              borderColor: '#ffd700',
              boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)'
            }}>
              <img 
                src={avatar}
                alt={playerName}
                className="w-full h-full object-cover object-top scale-105"
                onError={(e) => {
                  console.log('Character image failed to load:', avatar);
                  e.currentTarget.src = "/images/w2.png"; // fallback
                }}
                onLoad={() => console.log('Character image loaded:', avatar)}
              />
            </div>
            
            {/* Level Badge */}
            <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full border-2 flex items-center justify-center" style={{
              background: 'linear-gradient(145deg, #dc2626, #991b1b)',
              borderColor: '#fcd34d',
              boxShadow: '0 2px 8px rgba(220, 38, 38, 0.4)'
            }}>
              <span className="text-yellow-100 text-xs font-bold" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}>{level}</span>
            </div>
          </div>
          
          {/* Player Info */}
          <div className="flex-1 min-w-0">
            {/* Player Name */}
            <div className="flex items-center gap-1 mb-1">
              <h3 className="text-yellow-100 font-bold text-xs truncate" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}>{playerName}</h3>
              <Star className="w-3 h-3 text-yellow-400 fill-current" style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.5))' }} />
            </div>
            
            {/* XP Progress Bar */}
            <div className="mb-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-yellow-200 text-xs font-semibold" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}>Lv {level}</span>
                <span className="text-yellow-200 text-xs font-semibold" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}>{xp}/{maxXp}</span>
              </div>
              <div className="rounded-full h-2 overflow-hidden border border-yellow-600" style={{
                background: 'linear-gradient(90deg, #422006, #654321)',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.4)'
              }}>
                <div 
                  className="h-full transition-all duration-500 rounded-full"
                  style={{ 
                    width: `${xpPercentage}%`,
                    background: 'linear-gradient(90deg, #ffd700, #daa520)',
                    boxShadow: '0 0 4px rgba(255, 215, 0, 0.6)'
                  }}
                />
              </div>
            </div>
            
            {/* Currency Display */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 px-2 py-1 rounded-lg border" style={{
                background: 'linear-gradient(145deg, #b8860b, #9a7209)',
                borderColor: '#ffd700',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.2)'
              }}>
                <Coins className="w-3 h-3 text-yellow-300" style={{ filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.5))' }} />
                <span className="text-yellow-100 text-xs font-bold" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}>
                  {(coins / 1000).toFixed(0)}k
                </span>
              </div>
              
              <div className="flex items-center gap-1 px-2 py-1 rounded-lg border" style={{
                background: 'linear-gradient(145deg, #7c3aed, #6d28d9)',
                borderColor: '#a855f7',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.2)'
              }}>
                <Gem className="w-3 h-3 text-purple-300" style={{ filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.5))' }} />
                <span className="text-purple-100 text-xs font-bold" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}>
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