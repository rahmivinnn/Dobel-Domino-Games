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
    const booster = getXPBoosterCost();
    
    if (spendGems(booster.gems)) {
      activateXPBoost(duration);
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
        activateXPBoost('hour');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-xs mx-auto bg-gradient-to-br from-amber-900 to-orange-900 rounded-2xl border-4 border-yellow-600 shadow-2xl overflow-hidden h-80 flex flex-col">
        {/* Header */}
        <div className="relative p-3 border-b-2 border-yellow-600/50">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <h2 className="text-yellow-300 text-xl font-bold tracking-wide" style={{
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
          }}>
            Game Store
          </h2>
          
          {/* Tab Navigation */}
          <div className="flex mt-4 bg-black/20 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('items')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all duration-300 ${
                activeTab === 'items' 
                  ? 'bg-yellow-600 text-white shadow-lg' 
                  : 'text-yellow-300 hover:bg-yellow-600/20'
              }`}
            >
              Items
            </button>
            <button
              onClick={() => setActiveTab('boosters')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all duration-300 ${
                activeTab === 'boosters' 
                  ? 'bg-yellow-600 text-white shadow-lg' 
                  : 'text-yellow-300 hover:bg-yellow-600/20'
              }`}
            >
              Booster
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-2 flex-1 overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded text-xs">
                <Coins className="w-3 h-3 text-yellow-400" />
                <span className="text-yellow-300 font-bold">{coins.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded text-xs">
                <Gem className="w-3 h-3 text-purple-400" />
                <span className="text-purple-300 font-bold">{gems.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {activeTab === 'items' && (
            <div className="space-y-2">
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
                        {React.cloneElement(item.icon as React.ReactElement, { className: 'w-3 h-3' })}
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
        </div>
      </div>
    </div>
  );
};

export default GameStore;