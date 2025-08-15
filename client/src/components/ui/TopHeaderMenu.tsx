import React from 'react';
import { Globe, Calendar, Palette, Gift, RotateCcw, Headphones } from 'lucide-react';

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
      id: 'spin',
      icon: RotateCcw,
      label: 'Spin',
      color: 'from-purple-500 to-pink-600'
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
      <div className="rounded-2xl px-4 py-3 border-2 shadow-2xl backdrop-blur-sm" style={{
        background: 'linear-gradient(145deg, #8b4513, #a0522d)',
        borderColor: '#cd853f',
        boxShadow: '0 8px 24px rgba(139, 69, 19, 0.4), inset 0 1px 3px rgba(255, 255, 255, 0.1)'
      }}>
        <div className="flex items-center gap-2">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            
            return (
              <div key={item.id} className="flex flex-col items-center">
                {/* Icon Button - Circular like bottom menu */}
                <button
                  onClick={() => handleClick(item.id)}
                  className="relative w-10 h-10 rounded-xl border-2 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 active:scale-95 flex items-center justify-center group"
                  style={{
                    background: 'linear-gradient(145deg, #daa520, #b8860b)',
                    borderColor: '#ffd700',
                    boxShadow: '0 4px 12px rgba(218, 165, 32, 0.3), inset 0 1px 2px rgba(255, 255, 255, 0.3)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(145deg, #ffd700, #daa520)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(145deg, #daa520, #b8860b)';
                  }}
                >
                  <IconComponent className="w-5 h-5 text-amber-900 group-hover:text-amber-800 transition-colors duration-300" style={{
                    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))'
                  }} />
                  
                  {/* Hover glow */}
                </button>
                
                {/* Label */}
                <span className="text-yellow-200 text-xs font-bold mt-1 text-center leading-tight" style={{
                  fontSize: '9px',
                  fontFamily: 'system-ui, sans-serif',
                  textShadow: '0 1px 2px rgba(0,0,0,0.8)'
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