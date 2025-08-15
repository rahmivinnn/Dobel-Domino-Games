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
      <div className="rounded-3xl border-3 shadow-xl backdrop-blur-sm" style={{
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        borderColor: '#ffffff',
        boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)'
      }}>
        <div className="flex items-center gap-2 p-2">
          {/* Character Avatar - Half Body */}
          <div className="relative">
            <div className="w-12 h-16 rounded-2xl overflow-hidden border-2" style={{
              background: 'linear-gradient(135deg, #ff9a9e, #fecfef)',
              borderColor: '#ffffff',
              boxShadow: '0 2px 8px rgba(255, 154, 158, 0.3)'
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
              background: 'linear-gradient(135deg, #ff6b6b, #ee5a24)',
              borderColor: '#ffffff',
              boxShadow: '0 2px 8px rgba(255, 107, 107, 0.4)'
            }}>
              <span className="text-white text-xs font-bold" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>{level}</span>
            </div>
          </div>
          
          {/* Player Info */}
          <div className="flex-1 min-w-0">
            {/* Player Name */}
            <div className="flex items-center gap-1 mb-1">
              <h3 className="text-white font-bold text-xs truncate" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>{playerName}</h3>
              <Star className="w-3 h-3 text-yellow-300 fill-current" style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))' }} />
            </div>
            
            {/* XP Progress Bar */}
            <div className="mb-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-white text-xs font-bold" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>Lv {level}</span>
                <span className="text-white text-xs font-bold" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>{xp}/{maxXp}</span>
              </div>
              <div className="rounded-full h-2 overflow-hidden border border-white/30" style={{
                background: 'rgba(255, 255, 255, 0.2)',
                boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.2)'
              }}>
                <div 
                  className="h-full transition-all duration-500 rounded-full"
                  style={{ 
                    width: `${xpPercentage}%`,
                    background: 'linear-gradient(90deg, #00f2fe, #4facfe)',
                    boxShadow: '0 0 6px rgba(79, 172, 254, 0.6)'
                  }}
                />
              </div>
            </div>
            
            {/* Currency Display */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 px-3 py-1 rounded-full border-2" style={{
                background: 'linear-gradient(135deg, #feca57, #ff9ff3)',
                borderColor: '#ffffff',
                boxShadow: '0 2px 8px rgba(254, 202, 87, 0.3)'
              }}>
                <Coins className="w-3 h-3 text-white" style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))' }} />
                <span className="text-white text-xs font-bold" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
                  {(coins / 1000).toFixed(0)}k
                </span>
              </div>
              
              <div className="flex items-center gap-1 px-3 py-1 rounded-full border-2" style={{
                background: 'linear-gradient(135deg, #a8edea, #fed6e3)',
                borderColor: '#ffffff',
                boxShadow: '0 2px 8px rgba(168, 237, 234, 0.3)'
              }}>
                <Gem className="w-3 h-3 text-white" style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))' }} />
                <span className="text-white text-xs font-bold" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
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