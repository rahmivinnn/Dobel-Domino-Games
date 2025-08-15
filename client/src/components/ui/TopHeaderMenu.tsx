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
      <div className="bg-gray-900/95 rounded-lg px-3 py-2 border border-gray-600 shadow-lg backdrop-blur-sm">
        <div className="flex items-center gap-2">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            
            return (
              <div key={item.id} className="flex flex-col items-center">
                {/* Icon Button - Circular like bottom menu */}
                <button
                  onClick={() => handleClick(item.id)}
                  className="relative w-8 h-8 rounded bg-gray-800/50 hover:bg-gray-700/50 border border-gray-600 shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center group backdrop-blur-sm"
                  style={{
                    boxShadow: '0 2px 6px rgba(0,0,0,0.3)'
                  }}
                >
                  <IconComponent className="w-4 h-4 text-gray-300 drop-shadow-sm" />
                  
                  {/* Hover glow */}
                </button>
                
                {/* Label */}
                <span className="text-gray-300 text-xs font-normal mt-1 text-center leading-tight" style={{
                  fontSize: '8px',
                  fontFamily: 'Segoe UI, sans-serif'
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