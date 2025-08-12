import { useState } from "react";
import { X, Coins, Gem, Star, Trophy, Crown, Zap } from "lucide-react";
import UnityButton from "../ui/UnityButton";

interface StoreItem {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: 'coins' | 'gems';
  category: 'avatar' | 'frame' | 'ticket' | 'booster' | 'premium';
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

interface GameStoreProps {
  onClose: () => void;
  playerCoins: number;
  playerGems: number;
  onPurchase: (item: StoreItem) => void;
}

export default function GameStore({ onClose, playerCoins, playerGems, onPurchase }: GameStoreProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const storeItems: StoreItem[] = [
    // Koin Items (Beli Item Biasa)
    {
      id: 'avatar1',
      name: 'Avatar Batik',
      description: 'Avatar dengan motif batik Indonesia',
      price: 150,
      currency: 'coins',
      category: 'avatar',
      icon: '👤',
      rarity: 'common'
    },
    {
      id: 'ticket_tournament',
      name: 'Tiket Turnamen',
      description: 'Entry fee untuk kompetisi berhadiah',
      price: 100,
      currency: 'coins',
      category: 'ticket',
      icon: '🎟️',
      rarity: 'common'
    },
    {
      id: 'emoji_pack',
      name: 'Pack Emoji',
      description: 'Koleksi emoji untuk chat game',
      price: 75,
      currency: 'coins',
      category: 'avatar',
      icon: '😊',
      rarity: 'common'
    },
    {
      id: 'card_effect',
      name: 'Efek Kartu Visual',
      description: 'Animasi khusus saat main kartu',
      price: 200,
      currency: 'coins',
      category: 'avatar',
      icon: '✨',
      rarity: 'rare'
    },
    
    // Permata Items (Pembelian Eksklusif)
    {
      id: 'frame_gold',
      name: 'Frame Emas',
      description: 'Frame bergengsi untuk profil',
      price: 25,
      currency: 'gems',
      category: 'frame',
      icon: '🖼️',
      rarity: 'epic'
    },
    {
      id: 'premium_ticket',
      name: 'Tiket Turnamen Elite',
      description: 'Akses ke event elite dengan hadiah besar',
      price: 50,
      currency: 'gems',
      category: 'ticket',
      icon: '🏆',
      rarity: 'legendary'
    },
    {
      id: 'xp_booster',
      name: 'XP Booster 2x',
      description: 'Gandakan XP selama 24 jam',
      price: 15,
      currency: 'gems',
      category: 'booster',
      icon: '🚀',
      rarity: 'rare'
    },
    {
      id: 'member_card',
      name: 'Kartu E-Member',
      description: 'Akses turnamen offline & kualifikasi',
      price: 100,
      currency: 'gems',
      category: 'premium',
      icon: '🎴',
      rarity: 'legendary'
    },
    {
      id: 'gelang_premium',
      name: 'Gelang Premium',
      description: 'Aksesoris eksklusif untuk avatar',
      price: 30,
      currency: 'gems',
      category: 'premium',
      icon: '💍',
      rarity: 'epic'
    }
  ];

  const categories = [
    { id: 'all', name: 'Semua', icon: '🏪' },
    { id: 'avatar', name: 'Avatar', icon: '👤' },
    { id: 'frame', name: 'Frame', icon: '🖼️' },
    { id: 'ticket', name: 'Tiket', icon: '🎟️' },
    { id: 'booster', name: 'Booster', icon: '🚀' },
    { id: 'premium', name: 'Premium', icon: '👑' }
  ];

  const filteredItems = selectedCategory === 'all' 
    ? storeItems 
    : storeItems.filter(item => item.category === selectedCategory);

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-400';
      case 'rare': return 'text-blue-400';
      case 'epic': return 'text-purple-400';
      case 'legendary': return 'text-yellow-400';
      default: return 'text-gray-400';
    }
  };

  const canAfford = (item: StoreItem) => {
    return item.currency === 'coins' ? playerCoins >= item.price : playerGems >= item.price;
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-b from-amber-900 via-orange-900 to-red-900 rounded-xl p-6 border-2 border-yellow-400 shadow-2xl relative overflow-hidden max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-3xl font-black text-yellow-200 mb-2">🏪 TOKO GAME</h1>
          <div className="flex justify-center gap-6 text-lg">
            <div className="flex items-center gap-2 bg-yellow-600/30 px-4 py-2 rounded-full">
              <Coins className="w-5 h-5 text-yellow-400" />
              <span className="text-yellow-100 font-bold">{playerCoins.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2 bg-purple-600/30 px-4 py-2 rounded-full">
              <Gem className="w-5 h-5 text-purple-400" />
              <span className="text-purple-100 font-bold">{playerGems.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-full font-bold text-sm transition-all ${
                selectedCategory === category.id
                  ? 'bg-yellow-500 text-black'
                  : 'bg-black/30 text-yellow-200 hover:bg-yellow-600/30'
              }`}
            >
              {category.icon} {category.name}
            </button>
          ))}
        </div>

        {/* Store Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map(item => (
            <div
              key={item.id}
              className="bg-black/30 backdrop-blur-sm rounded-lg p-4 border border-yellow-400/30 hover:border-yellow-400/60 transition-all"
            >
              {/* Item Header */}
              <div className="text-center mb-3">
                <div className="text-4xl mb-2">{item.icon}</div>
                <h3 className="text-lg font-bold text-yellow-200">{item.name}</h3>
                <p className={`text-sm ${getRarityColor(item.rarity)} font-bold uppercase`}>
                  {item.rarity}
                </p>
              </div>

              {/* Description */}
              <p className="text-yellow-100/80 text-sm mb-4 text-center">
                {item.description}
              </p>

              {/* Price & Purchase */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {item.currency === 'coins' ? (
                    <Coins className="w-4 h-4 text-yellow-400" />
                  ) : (
                    <Gem className="w-4 h-4 text-purple-400" />
                  )}
                  <span className={`font-bold ${
                    item.currency === 'coins' ? 'text-yellow-400' : 'text-purple-400'
                  }`}>
                    {item.price.toLocaleString()}
                  </span>
                </div>

                <UnityButton
                  onClick={() => onPurchase(item)}
                  size="sm"
                  disabled={!canAfford(item)}
                  className={`${
                    canAfford(item)
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-gray-600 cursor-not-allowed opacity-50'
                  }`}
                >
                  {canAfford(item) ? 'Beli' : 'Tidak Cukup'}
                </UnityButton>
              </div>
            </div>
          ))}
        </div>

        {/* Footer Info */}
        <div className="mt-6 text-center text-yellow-100/60 text-sm">
          <p>💡 Tip: Kumpulkan koin dari daily login & menang game untuk membeli item!</p>
          <p>💎 Permata bisa didapat dari event khusus & top rank leaderboard</p>
        </div>
      </div>
    </div>
  );
}