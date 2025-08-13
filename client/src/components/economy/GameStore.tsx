import React, { useState } from 'react';
import { ShoppingCart, Coins, Gem, Crown, Star, Sparkles, Zap, Gift, Users, ArrowRightLeft } from 'lucide-react';
import { useEconomy } from '../../lib/stores/useEconomy';
import { toast } from 'sonner';

interface StoreItem {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: 'coins' | 'gems';
  type: 'avatar' | 'frame' | 'effect' | 'cards' | 'boost' | 'premium';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  icon: string;
  preview?: string;
}

interface GameStoreProps {
  isOpen: boolean;
  onClose: () => void;
}

const STORE_ITEMS: StoreItem[] = [
  // Avatars
  {
    id: 'avatar_wizard',
    name: 'Wizard Avatar',
    description: 'Avatar penyihir dengan efek magic sparkle',
    price: 500,
    currency: 'coins',
    type: 'avatar',
    rarity: 'common',
    icon: '🧙‍♂️'
  },
  {
    id: 'avatar_knight',
    name: 'Knight Avatar',
    description: 'Avatar kesatria dengan armor berkilau',
    price: 15,
    currency: 'gems',
    type: 'avatar',
    rarity: 'epic',
    icon: '⚔️'
  },
  {
    id: 'avatar_dragon',
    name: 'Dragon Master',
    description: 'Avatar master naga - sangat eksklusif!',
    price: 50,
    currency: 'gems',
    type: 'avatar',
    rarity: 'legendary',
    icon: '🐲'
  },

  // Frames
  {
    id: 'frame_gold',
    name: 'Golden Frame',
    description: 'Frame emas berkilau untuk status premium',
    price: 300,
    currency: 'coins',
    type: 'frame',
    rarity: 'rare',
    icon: '✨'
  },
  {
    id: 'frame_diamond',
    name: 'Diamond Frame',
    description: 'Frame berlian dengan efek kristal',
    price: 25,
    currency: 'gems',
    type: 'frame',
    rarity: 'epic',
    icon: '💎'
  },

  // Card Backs
  {
    id: 'cards_royal',
    name: 'Royal Cards',
    description: 'Kartu dengan desain kerajaan mewah',
    price: 800,
    currency: 'coins',
    type: 'cards',
    rarity: 'rare',
    icon: '👑'
  },
  {
    id: 'cards_galaxy',
    name: 'Galaxy Cards',
    description: 'Kartu dengan efek galaksi dan bintang',
    price: 30,
    currency: 'gems',
    type: 'cards',
    rarity: 'epic',
    icon: '🌌'
  },

  // Boosts & Premium
  {
    id: 'xp_boost_24h',
    name: 'XP Boost 24H',
    description: 'Double XP selama 24 jam',
    price: 10,
    currency: 'gems',
    type: 'boost',
    rarity: 'common',
    icon: '⚡'
  },
  {
    id: 'emember_card',
    name: 'E-Member Card',
    description: 'Kartu member elite untuk turnamen premium',
    price: 100,
    currency: 'gems',
    type: 'premium',
    rarity: 'legendary',
    icon: '🎫'
  }
];

const GameStore: React.FC<GameStoreProps> = ({ isOpen, onClose }) => {
  const { 
    coins, 
    gems, 
    purchaseItem, 
    spendCoins, 
    spendGems,
    ownedAvatars,
    ownedFrames,
    ownedCards,
    convertGemsToCoins,
    convertCoinsToGems
  } = useEconomy();

  const [selectedCategory, setSelectedCategory] = useState<'all' | 'avatar' | 'frame' | 'cards' | 'boost' | 'premium'>('all');
  const [showConverter, setShowConverter] = useState(false);

  const categories = [
    { id: 'all', name: 'Semua', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'avatar', name: 'Avatar', icon: <Users className="w-4 h-4" /> },
    { id: 'frame', name: 'Frame', icon: <Crown className="w-4 h-4" /> },
    { id: 'cards', name: 'Kartu', icon: <Star className="w-4 h-4" /> },
    { id: 'boost', name: 'Boost', icon: <Zap className="w-4 h-4" /> },
    { id: 'premium', name: 'Premium', icon: <Gift className="w-4 h-4" /> }
  ];

  const filteredItems = selectedCategory === 'all' 
    ? STORE_ITEMS 
    : STORE_ITEMS.filter(item => item.type === selectedCategory);

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'from-gray-500 to-gray-600';
      case 'rare': return 'from-blue-500 to-blue-600';
      case 'epic': return 'from-purple-500 to-purple-600';
      case 'legendary': return 'from-yellow-500 to-orange-600';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const isItemOwned = (item: StoreItem) => {
    switch (item.type) {
      case 'avatar': return ownedAvatars.includes(item.id);
      case 'frame': return ownedFrames.includes(item.id);
      case 'cards': return ownedCards.includes(item.id);
      default: return false;
    }
  };

  const handlePurchase = (item: StoreItem) => {
    if (isItemOwned(item) && item.type !== 'boost') {
      toast.error('Item sudah dimiliki!');
      return;
    }

    const canAfford = item.currency === 'coins' ? coins >= item.price : gems >= item.price;
    
    if (!canAfford) {
      toast.error(`${item.currency === 'coins' ? 'Koin' : 'Permata'} tidak cukup!`);
      return;
    }

    if (purchaseItem(item)) {
      toast.success(`Berhasil membeli ${item.name}!`);
    } else {
      toast.error('Pembelian gagal!');
    }
  };

  const handleConvert = (type: 'gems-to-coins' | 'coins-to-gems', amount: number) => {
    if (type === 'gems-to-coins') {
      if (convertGemsToCoins(amount)) {
        toast.success(`Berhasil convert ${amount} gems menjadi ${amount * 100} koin!`);
      } else {
        toast.error('Permata tidak cukup!');
      }
    } else {
      if (convertCoinsToGems(amount)) {
        const gemsReceived = Math.floor(amount / 200);
        toast.success(`Berhasil convert ${amount} koin menjadi ${gemsReceived} gems!`);
      } else {
        toast.error('Koin tidak cukup!');
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 rounded-3xl shadow-2xl border border-purple-500/30 max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 via-pink-500 to-red-500 p-6 rounded-t-3xl">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/20 rounded-xl">
                <ShoppingCart className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">Game Store</h2>
                <p className="text-pink-100">Beli item eksklusif dan boost untuk game</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors"
            >
              <span className="text-white text-xl">×</span>
            </button>
          </div>
        </div>

        {/* Economy Bar */}
        <div className="p-4 bg-black/30 border-b border-purple-500/20">
          <div className="flex justify-between items-center">
            <div className="flex gap-6">
              <div className="flex items-center gap-2 bg-yellow-500/20 px-4 py-2 rounded-lg">
                <Coins className="w-5 h-5 text-yellow-400" />
                <span className="text-white font-bold">{coins.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2 bg-purple-500/20 px-4 py-2 rounded-lg">
                <Gem className="w-5 h-5 text-purple-400" />
                <span className="text-white font-bold">{gems.toLocaleString()}</span>
              </div>
            </div>
            <button
              onClick={() => setShowConverter(!showConverter)}
              className="flex items-center gap-2 bg-blue-500/20 hover:bg-blue-500/30 px-4 py-2 rounded-lg transition-colors"
            >
              <ArrowRightLeft className="w-4 h-4 text-blue-400" />
              <span className="text-white text-sm">Convert</span>
            </button>
          </div>

          {/* Currency Converter */}
          {showConverter && (
            <div className="mt-4 bg-black/40 rounded-xl p-4">
              <h3 className="text-white font-bold mb-3 text-center">Currency Converter</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-yellow-500/10 p-3 rounded-lg">
                  <p className="text-yellow-200 text-sm mb-2">1 Gem = 100 Koin</p>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleConvert('gems-to-coins', 1)}
                      className="bg-yellow-500/20 hover:bg-yellow-500/30 px-3 py-1 rounded text-white text-sm transition-colors"
                    >
                      Convert 1 Gem
                    </button>
                    <button 
                      onClick={() => handleConvert('gems-to-coins', 10)}
                      className="bg-yellow-500/20 hover:bg-yellow-500/30 px-3 py-1 rounded text-white text-sm transition-colors"
                    >
                      Convert 10 Gems
                    </button>
                  </div>
                </div>
                <div className="bg-purple-500/10 p-3 rounded-lg">
                  <p className="text-purple-200 text-sm mb-2">200 Koin = 1 Gem</p>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleConvert('coins-to-gems', 200)}
                      className="bg-purple-500/20 hover:bg-purple-500/30 px-3 py-1 rounded text-white text-sm transition-colors"
                    >
                      Convert 200 Koin
                    </button>
                    <button 
                      onClick={() => handleConvert('coins-to-gems', 1000)}
                      className="bg-purple-500/20 hover:bg-purple-500/30 px-3 py-1 rounded text-white text-sm transition-colors"
                    >
                      Convert 1000 Koin
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Categories */}
        <div className="p-4 bg-black/20 border-b border-purple-500/20">
          <div className="flex gap-2 overflow-x-auto">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id as any)}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-all
                  ${selectedCategory === category.id
                    ? 'bg-purple-500 text-white'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                  }
                `}
              >
                {category.icon}
                <span>{category.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Store Items */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className={`
                  relative bg-gradient-to-br ${getRarityColor(item.rarity)} p-6 rounded-2xl shadow-xl
                  transform transition-all duration-300 hover:scale-105 hover:shadow-2xl
                  border-2 border-white/20 hover:border-white/40
                `}
              >
                {/* Item Icon & Rarity */}
                <div className="flex justify-between items-start mb-4">
                  <div className="text-4xl">{item.icon}</div>
                  <div className="bg-black/30 px-2 py-1 rounded text-xs text-white capitalize">
                    {item.rarity}
                  </div>
                </div>

                {/* Item Info */}
                <h3 className="text-lg font-bold text-white mb-2">{item.name}</h3>
                <p className="text-white/80 text-sm mb-4 leading-relaxed">
                  {item.description}
                </p>

                {/* Price */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    {item.currency === 'coins' ? (
                      <Coins className="w-5 h-5 text-yellow-400" />
                    ) : (
                      <Gem className="w-5 h-5 text-purple-400" />
                    )}
                    <span className="text-white font-bold text-lg">
                      {item.price.toLocaleString()}
                    </span>
                  </div>
                  
                  {isItemOwned(item) && item.type !== 'boost' && (
                    <div className="bg-green-500/20 text-green-300 px-2 py-1 rounded text-xs">
                      Dimiliki
                    </div>
                  )}
                </div>

                {/* Purchase Button */}
                <button
                  onClick={() => handlePurchase(item)}
                  disabled={isItemOwned(item) && item.type !== 'boost'}
                  className={`
                    w-full py-3 rounded-lg font-bold transition-all duration-300
                    ${isItemOwned(item) && item.type !== 'boost'
                      ? 'bg-gray-600/50 text-gray-400 cursor-not-allowed'
                      : 'bg-white/20 hover:bg-white/30 text-white hover:scale-105'
                    }
                  `}
                >
                  {isItemOwned(item) && item.type !== 'boost' ? 'Sudah Dimiliki' : 'Beli Sekarang'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Info */}
        <div className="p-6 bg-black/30 rounded-b-3xl border-t border-purple-500/20">
          <div className="text-center">
            <h4 className="text-white font-bold mb-2">💡 Tips Store</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-300">
              <div className="bg-yellow-900/30 p-3 rounded-lg">
                <Coins className="w-5 h-5 text-yellow-400 mx-auto mb-1" />
                <p>Koin: Untuk item basic & entry fee</p>
              </div>
              <div className="bg-purple-900/30 p-3 rounded-lg">
                <Gem className="w-5 h-5 text-purple-400 mx-auto mb-1" />
                <p>Gems: Untuk item premium & exclusive</p>
              </div>
              <div className="bg-orange-900/30 p-3 rounded-lg">
                <Gift className="w-5 h-5 text-orange-400 mx-auto mb-1" />
                <p>E-Member Card diperlukan untuk turnamen elite</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameStore;