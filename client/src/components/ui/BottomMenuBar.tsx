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
    <div className="flex justify-center items-center gap-4 px-6 py-3 bg-gradient-to-r from-amber-900 via-orange-800 to-amber-900 rounded-full border-2 border-yellow-600 shadow-lg">
      {menuItems.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            onClick={() => handleClick(item.id)}
            className="w-12 h-12 bg-gradient-to-br from-amber-700 to-orange-800 hover:from-amber-600 hover:to-orange-700 rounded-full flex items-center justify-center border-2 border-yellow-500 shadow-md transition-all duration-300 hover:scale-110 active:scale-95 group"
            title={item.label}
          >
            <Icon 
              className="w-6 h-6 text-yellow-200 group-hover:text-white transition-colors duration-300" 
              style={{
                filter: 'drop-shadow(1px 1px 2px rgba(0,0,0,0.5))'
              }}
            />
          </button>
        );
      })}
    </div>
  );
}