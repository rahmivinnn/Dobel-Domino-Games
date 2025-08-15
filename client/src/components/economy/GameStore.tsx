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
      activateXPBoost(duration === 'hour' ? 1 : duration === 'day' ? 24 : 168);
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
        activateXPBoost(1);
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
      <div className="relative w-full max-w-6xl mx-auto bg-gradient-to-br from-amber-900 to-orange-900 rounded-2xl border-4 border-yellow-600 shadow-2xl overflow-hidden flex flex-col" style={{ height: '90vh' }}>
        {/* Header */}
        <div className="relative p-4 border-b-2 border-yellow-600/50">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <h2 className="text-yellow-300 text-2xl font-bold tracking-wide text-center" style={{
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
          }}>
            Game Store
          </h2>
          
          {/* Currency Display */}
          <div className="flex items-center justify-center mt-4 gap-6">
            <div className="flex items-center gap-2 bg-black/20 px-4 py-2 rounded-lg">
              <Coins className="w-5 h-5 text-yellow-400" />
              <span className="text-yellow-300 font-bold text-lg">{coins.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2 bg-black/20 px-4 py-2 rounded-lg">
              <Gem className="w-5 h-5 text-purple-400" />
              <span className="text-purple-300 font-bold text-lg">{gems.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Content - All Items in One View */}
        <div className="p-6 flex-1 overflow-y-auto">
          <div className="space-y-8">
            {/* Store Items Section */}
            <div>
              <h3 className="text-white text-xl font-bold mb-4 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-yellow-400" />
                Store Items
              </h3>
              <div className="grid grid-cols-4 gap-4">
                {storeItems.map((item) => {
                  const isOwned = 
                    (item.category === 'avatar' && ownedAvatars.includes(item.id)) ||
                    (item.category === 'frame' && ownedFrames.includes(item.id)) ||
                    (item.category === 'effect' && ownedEffects.includes(item.id)) ||
                    (item.category === 'cards' && ownedCards.includes(item.id));

                  return (
                    <div key={item.id} className="bg-white/10 rounded-lg p-3 border border-amber-500/30 flex flex-col items-center">
                      <div className="text-center mb-3">
                        <div className="p-2 bg-amber-600/50 rounded-lg mx-auto w-12 h-12 flex items-center justify-center mb-2">
                          {React.cloneElement(item.icon as React.ReactElement, { className: 'w-6 h-6' })}
                        </div>
                        <h3 className="text-white font-bold text-sm mb-1">{item.name}</h3>
                        <p className="text-yellow-300 text-xs">{item.description}</p>
                      </div>
                      
                      <div className="text-center mt-auto">
                        <div className="flex items-center justify-center gap-1 mb-2">
                          {item.currency === 'coins' ? (
                            <Coins className="w-4 h-4 text-yellow-400" />
                          ) : (
                            <Gem className="w-4 h-4 text-purple-400" />
                          )}
                          <span className="text-white font-bold text-sm">{item.price.toLocaleString()}</span>
                        </div>
                        
                        <button
                          onClick={() => handlePurchase(item)}
                          disabled={isOwned}
                          className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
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
            </div>

            {/* Boosters Section */}
            <div>
              <h3 className="text-white text-xl font-bold mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-400" />
                Boosters & Premium
              </h3>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'XP Boost 1H', price: 5, icon: Zap, description: 'Double XP for 1 hour' },
                  { label: 'XP Boost 1D', price: 20, icon: Zap, description: 'Double XP for 1 day' },
                  { label: 'VIP Member', price: 100, icon: Crown, description: 'Premium membership' },
                  { label: 'Premium Avatar', price: 50, icon: Star, description: 'Exclusive avatar' },
                  { label: 'Double Coins', price: 30, icon: Coins, description: 'Double coin rewards' },
                  { label: 'Lucky Charm', price: 75, icon: Trophy, description: 'Increase win chances' }
                ].map((item, index) => (
                  <div key={index} className="bg-white/10 rounded-lg p-3 border border-purple-500/30 flex flex-col items-center">
                    <div className="text-center mb-3">
                      <div className="p-2 bg-yellow-600/50 rounded-lg mx-auto w-12 h-12 flex items-center justify-center mb-2">
                        <item.icon className="w-6 h-6 text-yellow-400" />
                      </div>
                      <h4 className="text-white font-bold text-sm mb-1">{item.label}</h4>
                      <p className="text-yellow-300 text-xs">{item.description}</p>
                    </div>
                    
                    <div className="text-center mt-auto">
                      <div className="flex items-center justify-center gap-1 mb-2">
                        <Gem className="w-4 h-4 text-purple-400" />
                        <span className="text-white font-bold text-sm">{item.price}</span>
                      </div>
                      <button 
                        onClick={() => handleBoosterBuy(item.label, item.price)}
                        className="px-3 py-1 bg-yellow-600 hover:bg-yellow-700 text-white font-semibold text-xs rounded transition-colors"
                      >
                        Buy
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Currency Exchange Section */}
            <div>
              <h3 className="text-white text-xl font-bold mb-4 flex items-center gap-2">
                <Gem className="w-5 h-5 text-purple-400" />
                Currency Exchange
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white/10 rounded-lg p-4 border border-green-500/30 flex flex-col items-center">
                  <div className="text-center mb-3">
                    <div className="p-3 bg-green-600/50 rounded-lg mx-auto w-14 h-14 flex items-center justify-center mb-2">
                      <div className="flex gap-1">
                        <Gem className="w-4 h-4 text-purple-400" />
                        <span className="text-white text-xs">→</span>
                        <Coins className="w-4 h-4 text-yellow-400" />
                      </div>
                    </div>
                    <h4 className="text-white font-bold text-sm mb-1">Gems to Coins</h4>
                    <p className="text-yellow-300 text-xs">Convert 1 Gem → 100 Coins</p>
                  </div>
                  
                  <button 
                    onClick={() => handleCurrencyConversion('toCoins')}
                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold text-sm rounded transition-colors"
                  >
                    Convert
                  </button>
                </div>

                <div className="bg-white/10 rounded-lg p-4 border border-blue-500/30 flex flex-col items-center">
                  <div className="text-center mb-3">
                    <div className="p-3 bg-blue-600/50 rounded-lg mx-auto w-14 h-14 flex items-center justify-center mb-2">
                      <div className="flex gap-1">
                        <Coins className="w-4 h-4 text-yellow-400" />
                        <span className="text-white text-xs">→</span>
                        <Gem className="w-4 h-4 text-purple-400" />
                      </div>
                    </div>
                    <h4 className="text-white font-bold text-sm mb-1">Coins to Gems</h4>
                    <p className="text-yellow-300 text-xs">Convert 200 Coins → 1 Gem</p>
                  </div>
                  
                  <button 
                    onClick={() => handleCurrencyConversion('toGems')}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded transition-colors"
                  >
                    Convert
                  </button>
                </div>

                <div className="bg-white/10 rounded-lg p-4 border border-yellow-500/30 flex flex-col items-center">
                  <div className="text-center mb-3">
                    <div className="p-3 bg-yellow-600/50 rounded-lg mx-auto w-14 h-14 flex items-center justify-center mb-2">
                      <Crown className="w-6 h-6 text-yellow-400" />
                    </div>
                    <h4 className="text-white font-bold text-sm mb-1">Top-Up Gems</h4>
                    <p className="text-yellow-300 text-xs">Buy gems with real money</p>
                  </div>
                  
                  <button 
                    disabled
                    className="px-4 py-2 bg-gray-600 text-gray-300 font-semibold text-sm rounded cursor-not-allowed"
                  >
                    Soon
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameStore;