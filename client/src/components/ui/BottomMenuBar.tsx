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
    <div className="flex justify-center items-center gap-4 px-6 py-4 rounded-3xl border-3 shadow-xl" style={{
      background: 'linear-gradient(135deg, #ff6b35, #f7931e)',
      borderColor: '#ffed4e',
      boxShadow: '0 6px 20px rgba(255, 107, 53, 0.4)'
    }}>
      {menuItems.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            onClick={() => handleClick(item.id)}
            className="w-14 h-14 rounded-2xl flex items-center justify-center border-3 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 active:scale-95 group"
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
            title={item.label}
          >
            <Icon className="w-6 h-6 text-white group-hover:text-yellow-200 transition-colors duration-300" style={{
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))'
            }} />
          </button>
        );
      })}
    </div>
  );
}