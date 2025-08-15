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
    <div className="flex justify-center items-center gap-2 px-3 py-2 bg-gray-900/95 rounded-lg border border-gray-600 shadow-lg backdrop-blur-sm">
      {menuItems.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            onClick={() => handleClick(item.id)}
            className="w-8 h-8 bg-gray-800/50 hover:bg-gray-700/50 rounded flex items-center justify-center border border-gray-600 shadow-sm hover:shadow-md transition-all duration-200 group"
            title={item.label}
          >
            <Icon className="w-4 h-4 text-gray-300 group-hover:text-white transition-colors duration-200" />
          </button>
        );
      })}
    </div>
  );
}