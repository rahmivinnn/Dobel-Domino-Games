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
      <div className="bg-gradient-to-r from-amber-900/95 to-orange-900/95 rounded-full px-4 py-2 border-2 border-yellow-600 shadow-xl backdrop-blur-sm">
        <div className="flex items-center gap-3">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            
            return (
              <div key={item.id} className="flex flex-col items-center">
                {/* Icon Button - Circular like bottom menu */}
                <button
                  onClick={() => handleClick(item.id)}
                  className="relative w-10 h-10 rounded-full bg-gradient-to-br from-amber-600/30 to-orange-600/30 hover:from-amber-500/50 hover:to-orange-500/50 border-2 border-yellow-400/50 shadow-lg hover:scale-110 transition-all duration-200 flex items-center justify-center group backdrop-blur-sm"
                  style={{
                    boxShadow: '0 2px 6px rgba(0,0,0,0.3)'
                  }}
                >
                  {/* Special timer display */}
                  {item.special ? (
                    <div className="text-yellow-300 text-xs font-bold leading-none text-center">
                      <div style={{ fontSize: '8px', lineHeight: '1' }}>01:04</div>
                      <div style={{ fontSize: '8px', lineHeight: '1' }}>:05</div>
                    </div>
                  ) : (
                    <IconComponent className="w-5 h-5 text-yellow-300 drop-shadow-sm" />
                  )}
                  
                  {/* Hover glow */}
                  <div className="absolute inset-0 rounded-full bg-yellow-400/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                </button>
                
                {/* Label */}
                <span className="text-yellow-300 text-xs font-bold mt-1 text-center leading-tight" style={{
                  textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
                  fontSize: '9px'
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