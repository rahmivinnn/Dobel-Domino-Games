import React from 'react';
import { Globe, Calendar, Palette, Gift, Clock, Headphones } from 'lucide-react';

interface TopHeaderMenuProps {
  onMenuClick?: (menu: string) => void;
}

const TopHeaderMenu: React.FC<TopHeaderMenuProps> = ({ onMenuClick }) => {
  const menuItems = [
    {
      id: 'website',
      icon: Globe,
      label: 'Website',
      color: 'from-orange-500 to-red-600'
    },
    {
      id: 'event',
      icon: Calendar,
      label: 'Event',
      color: 'from-orange-500 to-red-600'
    },
    {
      id: 'dekorasi',
      icon: Palette,
      label: 'Dekorasi',
      color: 'from-yellow-500 to-orange-600'
    },
    {
      id: 'kirim',
      icon: Gift,
      label: 'Kirim',
      color: 'from-yellow-400 to-orange-500'
    },
    {
      id: 'timer',
      icon: Clock,
      label: '01:04:05',
      color: 'from-purple-500 to-pink-600',
      special: true
    },
    {
      id: 'service',
      icon: Headphones,
      label: 'Service',
      color: 'from-red-500 to-orange-600'
    }
  ];

  const handleClick = (menuId: string) => {
    console.log('TopHeaderMenu clicked:', menuId);
    if (onMenuClick) {
      onMenuClick(menuId);
    }
  };

  return (
    <div className="absolute top-4 right-4 z-40">
      <div className="bg-gradient-to-r from-amber-900/95 to-orange-900/95 rounded-full px-3 py-2 border-2 border-yellow-600 shadow-xl backdrop-blur-sm">
        <div className="flex items-center gap-2">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            
            return (
              <div key={item.id} className="flex flex-col items-center">
                {/* Icon Button */}
                <button
                  onClick={() => handleClick(item.id)}
                  className={`relative w-10 h-10 rounded-lg bg-gradient-to-br ${item.color} border-2 border-yellow-400/50 shadow-lg hover:scale-105 transition-all duration-200 flex items-center justify-center group`}
                  style={{
                    boxShadow: '0 4px 8px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.2)'
                  }}
                >
                  {/* Special timer display */}
                  {item.special ? (
                    <div className="text-white text-xs font-bold leading-none text-center">
                      <div style={{ fontSize: '8px', lineHeight: '1' }}>01:04</div>
                      <div style={{ fontSize: '8px', lineHeight: '1' }}>:05</div>
                    </div>
                  ) : (
                    <IconComponent className="w-5 h-5 text-white drop-shadow-sm" />
                  )}
                  
                  {/* Highlight effect */}
                  <div className="absolute top-1 left-1 w-2 h-2 bg-white/30 rounded-full"></div>
                  
                  {/* Hover glow */}
                  <div className="absolute inset-0 rounded-lg bg-yellow-400/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                </button>
                
                {/* Label */}
                <span className="text-white text-xs font-bold mt-1 text-center leading-tight" style={{
                  textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
                  fontSize: '10px'
                }}>
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TopHeaderMenu;