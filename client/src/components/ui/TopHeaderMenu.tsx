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
      <div className="rounded-3xl px-6 py-4 border-3 shadow-xl backdrop-blur-sm" style={{
        background: 'linear-gradient(135deg, #ff9a9e, #fecfef)',
        borderColor: '#ffffff',
        boxShadow: '0 6px 20px rgba(255, 154, 158, 0.4)'
      }}>
        <div className="flex items-center gap-2">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            
            return (
              <div key={item.id} className="flex flex-col items-center">
                {/* Icon Button - Circular like bottom menu */}
                <button
                  onClick={() => handleClick(item.id)}
                  className="relative w-12 h-12 rounded-2xl border-3 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 active:scale-95 flex items-center justify-center group"
                  style={{
                    background: 'linear-gradient(135deg, #4facfe, #00f2fe)',
                    borderColor: '#ffffff',
                    boxShadow: '0 4px 15px rgba(79, 172, 254, 0.4)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(135deg, #00f2fe, #4facfe)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'linear-gradient(135deg, #4facfe, #00f2fe)';
                  }}
                >
                  <IconComponent className="w-5 h-5 text-white group-hover:text-yellow-200 transition-colors duration-300" style={{
                    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))'
                  }} />
                  
                  {/* Hover glow */}
                </button>
                
                {/* Label */}
                <span className="text-white text-xs font-bold mt-1 text-center leading-tight" style={{
                  fontSize: '10px',
                  fontFamily: 'system-ui, sans-serif',
                  textShadow: '0 1px 2px rgba(0,0,0,0.5)'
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