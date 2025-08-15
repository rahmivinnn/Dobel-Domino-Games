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
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500 overflow-hidden">
      {/* Colorful animated background elements */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-10 left-10 w-32 h-32 bg-yellow-400 rounded-full animate-pulse blur-lg"></div>
        <div className="absolute top-20 right-20 w-24 h-24 bg-pink-400 rounded-full animate-bounce blur-md"></div>
        <div className="absolute bottom-20 left-20 w-28 h-28 bg-blue-400 rounded-full animate-spin blur-lg"></div>
        <div className="absolute bottom-32 right-32 w-20 h-20 bg-green-400 rounded-full animate-ping blur-md"></div>
        <div className="absolute top-1/2 left-1/3 w-36 h-36 bg-purple-400 rounded-full animate-pulse opacity-60 blur-lg"></div>
        <div className="absolute top-1/4 right-1/4 w-40 h-40 bg-cyan-400 rounded-full animate-bounce opacity-50 blur-xl"></div>
      </div>

      {/* Full Screen Store Container */}
      <div className="relative w-full h-full flex overflow-hidden">
        
        {/* Left Side - Character & Welcome */}
        <div className="w-1/3 bg-gradient-to-br from-amber-800/80 to-orange-800/80 backdrop-blur-sm border-r-4 border-yellow-400 flex flex-col items-center justify-center relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-yellow-300/20 via-transparent to-transparent"></div>
          <div className="absolute bottom-0 right-0 w-full h-1/2 bg-gradient-to-t from-orange-400/20 to-transparent"></div>
          
          {/* Character Image */}
          <div className="relative z-10 mb-8">
            <div className="relative w-80 h-80 bg-gradient-to-br from-white/20 to-transparent rounded-3xl p-4 backdrop-blur-sm border-4 border-yellow-400/50 shadow-2xl">
              <img 
                src="/images/w6_new_dealer.png" 
                alt="Store Character" 
                className="w-full h-full object-contain drop-shadow-2xl"
              />
              {/* Character glow effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-300/30 via-transparent to-purple-400/30 rounded-3xl animate-pulse"></div>
            </div>
          </div>
          
          {/* Welcome Text */}
          <div className="text-center z-10">
            <h1 className="text-5xl font-black text-white mb-4 drop-shadow-lg">
              SELAMAT DATANG
            </h1>
            <h2 className="text-3xl font-bold text-yellow-300 mb-4 drop-shadow-md">
              DI TOKO SUPER!
            </h2>
            <p className="text-xl text-white/90 px-8 leading-relaxed">
              Temukan item-item keren untuk permainan Anda!
            </p>
          </div>
        </div>

        {/* Right Side - Store Content */}
        <div className="flex-1 bg-gradient-to-br from-indigo-800/80 to-purple-800/80 backdrop-blur-sm relative overflow-hidden">
          
          {/* Header with close button */}
          <div className="relative p-6 border-b-4 border-yellow-400/50 bg-gradient-to-r from-purple-600/50 to-pink-600/50">
            <button
              onClick={onClose}
              className="absolute top-6 right-6 w-12 h-12 bg-gradient-to-br from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 rounded-full flex items-center justify-center text-white text-2xl font-bold transition-all duration-300 shadow-2xl border-2 border-white/30"
            >
              ×
            </button>
            
            <div className="text-center">
              <h2 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-pink-300 to-cyan-300 mb-4 drop-shadow-lg">
                SUPER STORE
              </h2>
              
              {/* Currency Display - Bigger and More Colorful */}
              <div className="flex items-center justify-center gap-8 mt-6">
                <div className="flex items-center gap-3 bg-gradient-to-r from-yellow-500/30 to-orange-500/30 px-8 py-4 rounded-2xl border-2 border-yellow-400 shadow-xl backdrop-blur-sm">
                  <Coins className="w-8 h-8 text-yellow-300 drop-shadow-lg" />
                  <span className="text-white font-black text-3xl drop-shadow-md">{coins.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-3 bg-gradient-to-r from-purple-500/30 to-pink-500/30 px-8 py-4 rounded-2xl border-2 border-purple-400 shadow-xl backdrop-blur-sm">
                  <Gem className="w-8 h-8 text-purple-300 drop-shadow-lg" />
                  <span className="text-white font-black text-3xl drop-shadow-md">{gems.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Store Content - Scrollable */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-8">
              {/* Avatars & Cosmetics Section */}
              <div className="bg-gradient-to-br from-cyan-600/30 to-blue-600/30 rounded-3xl p-6 border-2 border-cyan-400/50 shadow-2xl backdrop-blur-sm">
                <h3 className="text-white text-4xl font-black mb-6 flex items-center gap-4 text-center justify-center">
                  <Users className="w-10 h-10 text-cyan-300 drop-shadow-lg" />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-300">AVATAR & COSMETICS</span>
                </h3>
                <div className="grid grid-cols-4 gap-6">
                  {storeItems.filter(item => ['avatar', 'frame', 'effect', 'cards'].includes(item.category)).map((item) => {
                    const isOwned = 
                      (item.category === 'avatar' && ownedAvatars.includes(item.id)) ||
                      (item.category === 'frame' && ownedFrames.includes(item.id)) ||
                      (item.category === 'effect' && ownedEffects.includes(item.id)) ||
                      (item.category === 'cards' && ownedCards.includes(item.id));

                    return (
                      <div key={item.id} className="bg-gradient-to-br from-white/20 to-white/10 rounded-2xl p-6 border-2 border-cyan-300/40 flex flex-col items-center relative overflow-hidden hover:scale-105 transition-all duration-300 shadow-xl">
                        {/* Background glow */}
                        <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/20 via-transparent to-blue-400/20 rounded-2xl"></div>
                        
                        <div className="text-center mb-4 relative z-10">
                          <div className="p-4 bg-gradient-to-br from-cyan-500/50 to-blue-600/50 rounded-2xl mx-auto w-20 h-20 flex items-center justify-center mb-4 shadow-lg border-2 border-cyan-300/50">
                            {React.cloneElement(item.icon as React.ReactElement, { className: 'w-10 h-10 text-cyan-100 drop-shadow-lg' })}
                          </div>
                          <h3 className="text-white font-bold text-lg mb-2 drop-shadow-md">{item.name}</h3>
                          <p className="text-cyan-200 text-sm opacity-90">{item.description}</p>
                        </div>
                        
                        <div className="text-center mt-auto relative z-10">
                          <div className="flex items-center justify-center gap-2 mb-4">
                            {item.currency === 'coins' ? (
                              <Coins className="w-6 h-6 text-yellow-400" />
                            ) : (
                              <Gem className="w-6 h-6 text-purple-400" />
                            )}
                            <span className="text-white font-bold text-xl">{item.price.toLocaleString()}</span>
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
                            {isOwned ? '✓' : 'Buy'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Boosters & Premium Section */}
              <div className="bg-gradient-to-br from-purple-600/30 to-pink-600/30 rounded-3xl p-6 border-2 border-purple-400/50 shadow-2xl backdrop-blur-sm">
                <h3 className="text-white text-4xl font-black mb-6 flex items-center gap-4 text-center justify-center">
                  <Zap className="w-10 h-10 text-purple-300 drop-shadow-lg" />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-pink-300">BOOSTERS & PREMIUM</span>
                </h3>
                <div className="grid grid-cols-3 gap-6">
                  {/* XP Boosters */}
                  <div className="bg-gradient-to-br from-yellow-500/20 to-orange-600/20 rounded-2xl p-6 border-2 border-yellow-400/50">
                    <div className="text-center">
                      <Zap className="w-16 h-16 mx-auto text-yellow-300 mb-4" />
                      <h4 className="text-white font-bold text-xl mb-2">XP Booster</h4>
                      <p className="text-yellow-200 text-sm mb-4">Double XP untuk 1 jam</p>
                      <button
                        onClick={() => handleBoosterBuy('XP Boost 1 Hour', 50)}
                        className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold py-3 rounded-xl hover:scale-105 transition-all"
                      >
                        <div className="flex items-center justify-center gap-2">
                          <Gem className="w-5 h-5" />
                          <span>50 Permata</span>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* E-Member Card */}
                  <div className="bg-gradient-to-br from-purple-500/20 to-pink-600/20 rounded-2xl p-6 border-2 border-purple-400/50">
                    <div className="text-center">
                      <Crown className="w-16 h-16 mx-auto text-purple-300 mb-4" />
                      <h4 className="text-white font-bold text-xl mb-2">E-Member Card</h4>
                      <p className="text-purple-200 text-sm mb-4">Akses turnamen elite</p>
                      <button
                        onClick={handleEMemberPurchase}
                        disabled={hasPremiumMembership}
                        className={`w-full font-bold py-3 rounded-xl transition-all ${
                          hasPremiumMembership
                            ? 'bg-green-600 text-white cursor-not-allowed'
                            : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:scale-105'
                        }`}
                      >
                        {hasPremiumMembership ? (
                          'ACTIVE ✓'
                        ) : (
                          <div className="flex items-center justify-center gap-2">
                            <Gem className="w-5 h-5" />
                            <span>200 Permata</span>
                          </div>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Currency Exchange */}
                  <div className="bg-gradient-to-br from-green-500/20 to-emerald-600/20 rounded-2xl p-6 border-2 border-green-400/50">
                    <div className="text-center">
                      <div className="flex justify-center mb-4">
                        <Coins className="w-8 h-8 text-yellow-300" />
                        <span className="mx-2 text-white">⇄</span>
                        <Gem className="w-8 h-8 text-purple-300" />
                      </div>
                      <h4 className="text-white font-bold text-xl mb-4">Currency Exchange</h4>
                      <div className="space-y-3">
                        <button
                          onClick={() => handleCurrencyConversion('toCoins')}
                          className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold py-2 rounded-lg hover:scale-105 transition-all text-sm"
                        >
                          1 💎 → 100 🪙
                        </button>
                        <button
                          onClick={() => handleCurrencyConversion('toGems')}
                          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-2 rounded-lg hover:scale-105 transition-all text-sm"
                        >
                          200 🪙 → 1 💎
                        </button>
                      </div>
                    </div>
                  </div>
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