import React, { useState } from 'react';
import { ShoppingBag, Crown, Sparkles, Gem, Coins, Star, Trophy, Shirt, Users, Zap, X } from 'lucide-react';
import { useEconomy } from '../../lib/stores/useEconomy';
import { getXPBoosterCost, getEMemberCardCost, getCurrencyConversion } from '../../lib/gameRewards';
import { toast } from 'sonner';

interface StoreItem {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: 'coins' | 'gems';
  category: 'avatar' | 'frame' | 'effect' | 'cards' | 'booster' | 'membership';
  icon: React.ReactNode;
  benefits?: string[];
}

interface GameStoreProps {
  isOpen: boolean;
  onClose: () => void;
}

const GameStore: React.FC<GameStoreProps> = ({ isOpen, onClose }) => {
  const { 
    coins, gems, spendCoins, spendGems, 
    ownedAvatars, ownedFrames, ownedEffects, ownedCards,
    activateXPBoost, convertGemsToCoins, convertCoinsToGems,
    hasPremiumMembership
  } = useEconomy();

  const [activeTab, setActiveTab] = useState<'items' | 'boosters' | 'currency'>('items');

  // Store Items sesuai dokumen ekonomi
  const storeItems: StoreItem[] = [
    // Avatar & Cosmetics (koin)
    {
      id: 'avatar_cool',
      name: 'Avatar Keren',
      description: 'Avatar dengan style unik',
      price: 500,
      currency: 'coins',
      category: 'avatar',
      icon: <Users className="w-6 h-6" />
    },
    {
      id: 'avatar_vip',
      name: 'Avatar VIP',
      description: 'Avatar eksklusif dengan efek berkilau',
      price: 2000,
      currency: 'coins',
      category: 'avatar',
      icon: <Crown className="w-6 h-6" />
    },
    {
      id: 'frame_gold',
      name: 'Frame Emas',
      description: 'Frame profile berwarna emas',
      price: 800,
      currency: 'coins',
      category: 'frame',
      icon: <Star className="w-6 h-6" />
    },
    {
      id: 'card_classic',
      name: 'Kartu Klasik',
      description: 'Skin kartu dengan desain klasik',
      price: 1000,
      currency: 'coins',
      category: 'cards',
      icon: <Trophy className="w-6 h-6" />
    },

    // Premium Items (permata)
    {
      id: 'frame_diamond',
      name: 'Frame Diamond',
      description: 'Frame bergengsi dengan efek berlian',
      price: 50,
      currency: 'gems',
      category: 'frame',
      icon: <Gem className="w-6 h-6" />
    },
    {
      id: 'avatar_legend',
      name: 'Avatar Legendary',
      description: 'Avatar paling eksklusif dengan animasi',
      price: 100,
      currency: 'gems',
      category: 'avatar',
      icon: <Crown className="w-6 h-6 text-purple-400" />
    },
    {
      id: 'effect_sparkle',
      name: 'Efek Berkilau',
      description: 'Efek visual saat bermain',
      price: 75,
      currency: 'gems',
      category: 'effect',
      icon: <Sparkles className="w-6 h-6" />
    },
    {
      id: 'card_premium',
      name: 'Kartu Premium',
      description: 'Skin kartu dengan animasi khusus',
      price: 120,
      currency: 'gems',
      category: 'cards',
      icon: <Trophy className="w-6 h-6 text-yellow-400" />
    }
  ];

  const handlePurchase = (item: StoreItem) => {
    // Check if already owned
    let isOwned = false;
    switch (item.category) {
      case 'avatar':
        isOwned = ownedAvatars.includes(item.id);
        break;
      case 'frame':
        isOwned = ownedFrames.includes(item.id);
        break;
      case 'effect':
        isOwned = ownedEffects.includes(item.id);
        break;
      case 'cards':
        isOwned = ownedCards.includes(item.id);
        break;
    }

    if (isOwned) {
      toast.error('Item sudah dimiliki!');
      return;
    }

    // Check currency and purchase
    let success = false;
    if (item.currency === 'coins') {
      success = spendCoins(item.price);
      if (!success) {
        toast.error(`Koin tidak cukup! Butuh ${item.price} koin`);
        return;
      }
    } else {
      success = spendGems(item.price);
      if (!success) {
        toast.error(`Permata tidak cukup! Butuh ${item.price} permata`);
        return;
      }
    }

    if (success) {
      // Add to owned items
      const state = useEconomy.getState();
      switch (item.category) {
        case 'avatar':
          useEconomy.setState({ ownedAvatars: [...state.ownedAvatars, item.id] });
          break;
        case 'frame':
          useEconomy.setState({ ownedFrames: [...state.ownedFrames, item.id] });
          break;
        case 'effect':
          useEconomy.setState({ ownedEffects: [...state.ownedEffects, item.id] });
          break;
        case 'cards':
          useEconomy.setState({ ownedCards: [...state.ownedCards, item.id] });
          break;
      }

      toast.success(`Berhasil membeli ${item.name}!`);
    }
  };

  const handleBoosterPurchase = (duration: 'hour' | 'day' | 'week') => {
    const booster = getXPBoosterCost(duration);
    
    if (spendGems(booster.gems)) {
      activateXPBoost();
      const durationText = duration === 'hour' ? '1 jam' : duration === 'day' ? '1 hari' : '1 minggu';
      toast.success(`XP Booster ${durationText} aktif! +2x XP`);
    } else {
      toast.error(`Permata tidak cukup! Butuh ${booster.gems} permata`);
    }
  };

  const handleEMemberPurchase = () => {
    const membership = getEMemberCardCost();
    
    if (hasPremiumMembership) {
      toast.error('Sudah memiliki E-Member Card!');
      return;
    }

    if (spendGems(membership.gems)) {
      useEconomy.setState({ hasPremiumMembership: true });
      toast.success('E-Member Card berhasil dibeli! Akses turnamen elite terbuka.');
    } else {
      toast.error(`Permata tidak cukup! Butuh ${membership.gems} permata`);
    }
  };

  const handleBoosterBuy = (label: string, price: number) => {
    if (spendGems(price)) {
      if (label.includes('XP Boost')) {
        activateXPBoost();
      } else if (label.includes('VIP Member')) {
        useEconomy.setState({ hasPremiumMembership: true });
      }
      toast.success(`Berhasil membeli ${label}!`);
    } else {
      toast.error(`Permata tidak cukup! Butuh ${price} permata`);
    }
  };

  const handleCurrencyConversion = (type: 'toCoins' | 'toGems') => {
    const conversion = getCurrencyConversion();
    
    if (type === 'toCoins') {
      // Convert 1 gem to 100 coins
      if (spendGems(1)) {
        useEconomy.setState(state => ({ coins: state.coins + conversion.gemsToCoins }));
        toast.success(`1 permata → ${conversion.gemsToCoins} koin`);
      } else {
        toast.error('Permata tidak cukup!');
      }
    } else {
      // Convert 200 coins to 1 gem
      if (spendCoins(conversion.coinsToGems)) {
        useEconomy.setState(state => ({ gems: state.gems + 1 }));
        toast.success(`${conversion.coinsToGems} koin → 1 permata`);
      } else {
        toast.error('Koin tidak cukup!');
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="rounded-xl shadow-2xl border border-amber-800/50 w-72 h-80 relative overflow-hidden"
           style={{
             background: `
               linear-gradient(135deg, #78350f, #451a03),
               radial-gradient(circle at 30% 30%, rgba(180, 83, 15, 0.3) 0%, transparent 50%),
               repeating-linear-gradient(45deg, 
                 rgba(120, 53, 15, 0.3) 0px, 
                 rgba(120, 53, 15, 0.3) 2px, 
                 transparent 2px, 
                 transparent 8px
               ),
               repeating-linear-gradient(-45deg, 
                 rgba(69, 26, 3, 0.3) 0px, 
                 rgba(69, 26, 3, 0.3) 1px, 
                 transparent 1px, 
                 transparent 6px
               )
             `
           }}>
        {/* Header - Compact */}
        <div className="bg-gradient-to-r from-amber-700 via-yellow-700 to-orange-700 p-2 relative">
          <button
            onClick={onClose}
            className="absolute top-1 right-1 bg-white/20 hover:bg-white/30 p-1 rounded-full transition-colors"
          >
            <X className="w-4 h-4 text-white" />
          </button>
          
          <div className="flex justify-between items-center pr-8">
            <div className="flex items-center gap-2">
              <div className="p-1 bg-white/20 rounded">
                <ShoppingBag className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-sm font-black text-white">Game Store</h2>
                <p className="text-white/80 text-xs">Beli item & booster</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded">
                <Coins className="w-3 h-3 text-yellow-400" />
                <span className="text-white font-bold text-xs">{coins.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-1 bg-white/20 px-2 py-1 rounded">
                <Gem className="w-3 h-3 text-purple-400" />
                <span className="text-white font-bold text-xs">{gems.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs - Compact */}
        <div className="flex border-b border-amber-500/30">
          {[
            { id: 'items', label: 'Items & Cosmetics', icon: Shirt },
            { id: 'boosters', label: 'Boosters & Premium', icon: Zap }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 flex items-center justify-center gap-1 py-2 px-3 transition-colors ${
                activeTab === tab.id
                  ? 'bg-amber-600/50 text-white border-b-2 border-amber-400'
                  : 'text-white/70 hover:text-white hover:bg-white/10'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="font-semibold text-xs">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content - Ultra Compact */}
        <div className="p-2 overflow-hidden" style={{ 
          height: 'calc(100% - 100px)',
          background: `
            linear-gradient(135deg, rgba(180, 83, 15, 0.9), rgba(120, 53, 15, 0.9)),
            repeating-linear-gradient(45deg, 
              rgba(120, 53, 15, 0.3) 0px, 
              rgba(120, 53, 15, 0.3) 2px, 
              transparent 2px, 
              transparent 8px
            )
          `
        }}>
          {activeTab === 'items' && (
            <div className="grid grid-cols-2 gap-1">
              {storeItems.slice(0, 4).map((item) => {
                const isOwned = 
                  (item.category === 'avatar' && ownedAvatars.includes(item.id)) ||
                  (item.category === 'frame' && ownedFrames.includes(item.id)) ||
                  (item.category === 'effect' && ownedEffects.includes(item.id)) ||
                  (item.category === 'cards' && ownedCards.includes(item.id));

                return (
                  <div key={item.id} className="bg-white/10 rounded-lg p-2 border border-amber-500/30">
                    <div className="text-center mb-1">
                      <div className="p-1 bg-amber-600/50 rounded mx-auto w-6 h-6 flex items-center justify-center">
                        {React.cloneElement(item.icon, { className: 'w-3 h-3' })}
                      </div>
                      <h3 className="text-white font-bold text-xs mt-1">{item.name}</h3>
                    </div>
                    
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 mb-1">
                        {item.currency === 'coins' ? (
                          <Coins className="w-3 h-3 text-yellow-400" />
                        ) : (
                          <Gem className="w-3 h-3 text-purple-400" />
                        )}
                        <span className="text-white font-bold text-xs">{item.price.toLocaleString()}</span>
                      </div>
                      
                      <button
                        onClick={() => handlePurchase(item)}
                        disabled={isOwned}
                        className={`px-2 py-1 rounded text-xs font-semibold transition-colors ${
                          isOwned
                            ? 'bg-green-600/50 text-green-200 cursor-not-allowed'
                            : 'bg-amber-600 hover:bg-amber-700 text-white'
                        }`}
                      >
                        {isOwned ? 'Owned' : 'Buy'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'boosters' && (
            <div className="space-y-1">
              <h3 className="text-white text-xs font-bold mb-1 flex items-center gap-1">
                <Zap className="w-3 h-3 text-yellow-400" />
                Boosters & Premium
              </h3>
              <div className="space-y-1">
                {[
                  { label: 'XP Boost 1H', price: 5, icon: Zap },
                  { label: 'XP Boost 1D', price: 20, icon: Zap },
                  { label: 'VIP Member', price: 100, icon: Crown },
                  { label: 'Premium Avatar', price: 50, icon: Star },
                  { label: 'Double Coins', price: 30, icon: Coins },
                  { label: 'Lucky Charm', price: 75, icon: Trophy }
                ].map((item, index) => (
                  <div key={index} className="bg-white/10 rounded p-1 border border-purple-500/30">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <div className="p-1 bg-yellow-600/50 rounded w-4 h-4 flex items-center justify-center">
                          <item.icon className="w-2 h-2 text-yellow-400" />
                        </div>
                        <span className="text-white font-bold text-xs">{item.label}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="flex items-center gap-0.5">
                          <Gem className="w-2 h-2 text-purple-400" />
                          <span className="text-white font-bold text-xs">{item.price}</span>
                        </div>
                        <button 
                          onClick={() => handleBoosterBuy(item.label, item.price)}
                          className="px-1 py-0.5 bg-yellow-600 hover:bg-yellow-700 text-white font-semibold text-xs rounded"
                        >
                          Buy
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'currency' && (
            <div className="space-y-6">
              <h3 className="text-white text-xl font-bold mb-4 flex items-center gap-2">
                <Gem className="w-6 h-6 text-amber-400" />
                Currency Exchange
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Gems to Coins */}
                <div className="bg-white/10 rounded-xl p-6 border border-amber-500/30">
                  <div className="text-center">
                    <div className="p-4 bg-yellow-600/50 rounded-xl mx-auto w-fit mb-4">
                      <Coins className="w-12 h-12 text-yellow-400" />
                    </div>
                    <h4 className="text-white text-xl font-bold mb-2">Permata → Koin</h4>
                    <p className="text-white/70 mb-4">1 Permata = 100 Koin</p>
                    <div className="flex items-center justify-center gap-2 text-lg mb-6">
                      <Gem className="w-6 h-6 text-amber-400" />
                      <span className="text-white">1</span>
                      <span className="text-white/70">→</span>
                      <Coins className="w-6 h-6 text-yellow-400" />
                      <span className="text-white">100</span>
                    </div>
                    <button
                      onClick={() => handleCurrencyConversion('toCoins')}
                      disabled={gems < 1}
                      className="w-full bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg"
                    >
                      Convert 1 Permata
                    </button>
                  </div>
                </div>

                {/* Coins to Gems */}
                <div className="bg-white/10 rounded-xl p-6 border border-amber-500/30">
                  <div className="text-center">
                    <div className="p-4 bg-amber-600/50 rounded-xl mx-auto w-fit mb-4">
                      <Gem className="w-12 h-12 text-amber-400" />
                    </div>
                    <h4 className="text-white text-xl font-bold mb-2">Koin → Permata</h4>
                    <p className="text-white/70 mb-4">200 Koin = 1 Permata</p>
                    <div className="flex items-center justify-center gap-2 text-lg mb-6">
                      <Coins className="w-6 h-6 text-yellow-400" />
                      <span className="text-white">200</span>
                      <span className="text-white/70">→</span>
                      <Gem className="w-6 h-6 text-amber-400" />
                      <span className="text-white">1</span>
                    </div>
                    <button
                      onClick={() => handleCurrencyConversion('toGems')}
                      disabled={coins < 200}
                      className="w-full bg-amber-600 hover:bg-amber-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg"
                    >
                      Convert 200 Koin
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-blue-600/20 rounded-xl p-4 border border-blue-500/30">
                <p className="text-blue-200 text-sm">
                  <strong>Tips:</strong> Permata lebih berharga dari koin. Gunakan untuk item premium dan turnamen elite.
                  Koin lebih mudah didapat dan cocok untuk kebutuhan sehari-hari.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GameStore;