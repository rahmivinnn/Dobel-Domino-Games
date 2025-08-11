import { useState } from "react";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { CurrencySystem, StoreItem } from "../../lib/domino/currencySystem";
import { Coins, Gem, ShoppingCart, X, Star } from "lucide-react";

interface StoreProps {
  onClose: () => void;
}

export default function Store({ onClose }: StoreProps) {
  const { profile, updateCoins, updateGems } = usePlayerData();
  const [selectedCategory, setSelectedCategory] = useState<'avatar' | 'background' | 'card_skin' | 'booster' | 'tournament_ticket' | 'membership'>('avatar');

  const handlePurchase = (item: StoreItem) => {
    if (!CurrencySystem.canAfford(profile.coins, profile.gems, item)) {
      alert(`Not enough ${item.currency}!`);
      return;
    }

    if (item.currency === 'coins') {
      updateCoins(-item.price);
    } else {
      updateGems(-item.price);
    }

    alert(`Successfully purchased ${item.name}!`);
  };

  const getRarityColor = (rarity?: string) => {
    switch (rarity) {
      case 'common': return 'border-gray-400 text-gray-400';
      case 'rare': return 'border-blue-400 text-blue-400';
      case 'epic': return 'border-purple-400 text-purple-400';
      case 'legendary': return 'border-yellow-400 text-yellow-400';
      default: return 'border-gray-400 text-gray-400';
    }
  };

  const categories = [
    { id: 'avatar', name: 'Avatars', icon: '👤' },
    { id: 'background', name: 'Backgrounds', icon: '🖼️' },
    { id: 'card_skin', name: 'Card Skins', icon: '🎴' },
    { id: 'booster', name: 'Boosters', icon: '⚡' },
    { id: 'tournament_ticket', name: 'Tournaments', icon: '🎫' },
    { id: 'membership', name: 'Premium', icon: '👑' }
  ];

  const itemsByCategory = CurrencySystem.getItemsByCategory(selectedCategory);

  return (
    <Card className="w-full max-w-6xl bg-black bg-opacity-90 border-purple-500 text-white max-h-[90vh] overflow-hidden">
      <CardHeader className="border-b border-gray-700">
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl flex items-center gap-2">
            <ShoppingCart className="h-6 w-6" />
            Domino Store
          </CardTitle>
          <Button variant="outline" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        {/* Currency Display */}
        <div className="flex items-center gap-6 mt-4">
          <div className="flex items-center gap-2">
            <Coins className="h-5 w-5 text-yellow-400" />
            <span className="font-bold">{profile.coins.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <Gem className="h-5 w-5 text-purple-400" />
            <span className="font-bold">{profile.gems.toLocaleString()}</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
        
        {/* Category Tabs */}
        <Tabs value={selectedCategory} onValueChange={(value) => setSelectedCategory(value as any)}>
          <TabsList className="grid grid-cols-6 gap-2 bg-gray-800 p-1 mb-6">
            {categories.map((category) => (
              <TabsTrigger 
                key={category.id}
                value={category.id}
                className="flex flex-col items-center gap-1 p-3 data-[state=active]:bg-purple-600"
              >
                <span className="text-lg">{category.icon}</span>
                <span className="text-xs">{category.name}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Store Items Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {itemsByCategory.map((item) => (
              <Card key={item.id} className="bg-gray-800 border-gray-600 hover:border-purple-500 transition-colors">
                <CardContent className="p-4">
                  <div className="text-center mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-gray-600 to-gray-700 rounded-lg mx-auto mb-3 flex items-center justify-center">
                      <span className="text-2xl">
                        {selectedCategory === 'avatar' && '👤'}
                        {selectedCategory === 'background' && '🖼️'}
                        {selectedCategory === 'card_skin' && '🎴'}
                        {selectedCategory === 'booster' && '⚡'}
                        {selectedCategory === 'tournament_ticket' && '🎫'}
                        {selectedCategory === 'membership' && '👑'}
                      </span>
                    </div>
                    
                    <h3 className="font-bold text-lg mb-1">{item.name}</h3>
                    
                    {item.rarity && (
                      <Badge variant="outline" className={`mb-2 ${getRarityColor(item.rarity)}`}>
                        <Star className="h-3 w-3 mr-1" />
                        {item.rarity.toUpperCase()}
                      </Badge>
                    )}
                  </div>

                  <p className="text-sm text-gray-400 mb-4 min-h-[40px]">
                    {item.description}
                  </p>

                  {item.duration && (
                    <p className="text-xs text-blue-400 mb-2">
                      Duration: {item.duration} day{item.duration > 1 ? 's' : ''}
                    </p>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {item.currency === 'coins' ? (
                        <Coins className="h-4 w-4 text-yellow-400" />
                      ) : (
                        <Gem className="h-4 w-4 text-purple-400" />
                      )}
                      <span className="font-bold">{item.price.toLocaleString()}</span>
                    </div>

                    <Button
                      size="sm"
                      variant={CurrencySystem.canAfford(profile.coins, profile.gems, item) ? "default" : "outline"}
                      disabled={!CurrencySystem.canAfford(profile.coins, profile.gems, item)}
                      onClick={() => handlePurchase(item)}
                      className={
                        item.currency === 'coins' 
                          ? 'border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black'
                          : 'border-purple-400 text-purple-400 hover:bg-purple-400 hover:text-black'
                      }
                    >
                      {CurrencySystem.canAfford(profile.coins, profile.gems, item) ? 'Buy' : 'Locked'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {itemsByCategory.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <ShoppingCart className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p>No items available in this category yet.</p>
              <p className="text-sm">Check back later for new items!</p>
            </div>
          )}
        </Tabs>

        {/* Currency Exchange Section */}
        <Card className="mt-8 bg-gray-800 border-yellow-500">
          <CardHeader>
            <CardTitle className="text-lg">Currency Exchange</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-gray-700 border-gray-600">
                <CardContent className="p-4 text-center">
                  <h4 className="font-bold mb-2">Coins to Gems</h4>
                  <p className="text-sm text-gray-400 mb-3">1,000 Coins = 1 Gem</p>
                  <Button 
                    variant="outline" 
                    className="border-yellow-400 text-yellow-400"
                    disabled={profile.coins < 1000}
                    onClick={() => {
                      const exchange = CurrencySystem.convertCoinsToGems(profile.coins);
                      if (exchange.gems > 0) {
                        updateCoins(-exchange.coinsUsed);
                        updateGems(exchange.gems);
                        alert(`Converted ${exchange.coinsUsed} coins to ${exchange.gems} gems!`);
                      }
                    }}
                  >
                    Convert
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-gray-700 border-gray-600">
                <CardContent className="p-4 text-center">
                  <h4 className="font-bold mb-2">Gems to Coins</h4>
                  <p className="text-sm text-gray-400 mb-3">1 Gem = 1,000 Coins</p>
                  <Button 
                    variant="outline" 
                    className="border-purple-400 text-purple-400"
                    disabled={profile.gems < 1}
                    onClick={() => {
                      if (profile.gems > 0) {
                        const coins = CurrencySystem.convertGemsToCoins(1);
                        updateGems(-1);
                        updateCoins(coins);
                        alert(`Converted 1 gem to ${coins} coins!`);
                      }
                    }}
                  >
                    Convert
                  </Button>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}
