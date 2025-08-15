import React from 'react';
import { Users, Gift, ShoppingBag, Trophy, Settings } from 'lucide-react';

interface BottomMenuBarProps {
  onMenuClick?: (menu: string) => void;
}

export default function BottomMenuBar({ onMenuClick }: BottomMenuBarProps) {
  const menuItems = [
    { id: 'friends', icon: Users, label: 'Teman' },
    { id: 'gifts', icon: Gift, label: 'Hadiah' },
    { id: 'shop', icon: ShoppingBag, label: 'Toko' },
    { id: 'trophy', icon: Trophy, label: 'Trofi' },
    { id: 'settings', icon: Settings, label: 'Pengaturan' }
  ];

  const handleClick = (menuId: string) => {
    console.log('BottomMenuBar: Button clicked -', menuId);
    onMenuClick?.(menuId);
  };

  return (
    <div className="flex justify-center items-center gap-3 px-4 py-3 rounded-2xl border-2 shadow-2xl" style={{
      background: 'linear-gradient(145deg, #8b4513, #a0522d)',
      borderColor: '#cd853f',
      boxShadow: '0 8px 24px rgba(139, 69, 19, 0.4), inset 0 1px 3px rgba(255, 255, 255, 0.2)'
    }}>
      {menuItems.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            onClick={() => handleClick(item.id)}
            className="w-12 h-12 rounded-xl flex items-center justify-center border-2 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 active:scale-95 group"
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
            title={item.label}
          >
            <Icon className="w-5 h-5 text-amber-900 group-hover:text-amber-800 transition-colors duration-300" style={{
              filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))'
            }} />
          </button>
        );
      })}
    </div>
  );
}