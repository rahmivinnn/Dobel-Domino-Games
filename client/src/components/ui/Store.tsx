import React, { useState } from 'react';
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { Coins, Gem, ShoppingCart, Palette, Shirt, Sparkles, X, Check } from "lucide-react";

interface StoreItem {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: 'coins' | 'gems';
  category: 'avatars' | 'backgrounds' | 'card_skins' | 'boosters';
  icon: string;
  owned?: boolean;
}

interface StoreProps {
  onClose: () => void;
}

export default function Store({ onClose }: StoreProps) {
  const { profile, updateProfile } = usePlayerData();
  const [selectedItem, setSelectedItem] = useState<StoreItem | null>(null);
  const [purchaseSuccess, setPurchaseSuccess] = useState<string | null>(null);

  // Store items data
  const storeItems: StoreItem[] = [
    // Avatars
    { id: 'avatar_royal', name: 'Royal Avatar', description: 'Golden crown and regal appearance', price: 500, currency: 'coins', category: 'avatars', icon: '👑' },
    { id: 'avatar_ninja', name: 'Ninja Avatar', description: 'Stealthy and mysterious look', price: 750, currency: 'coins', category: 'avatars', icon: '🥷' },
    { id: 'avatar_robot', name: 'Robot Avatar', description: 'Futuristic mechanical design', price: 50, currency: 'gems', category: 'avatars', icon: '🤖' },
    { id: 'avatar_wizard', name: 'Wizard Avatar', description: 'Magical powers and wisdom', price: 75, currency: 'gems', category: 'avatars', icon: '🧙' },
    
    // Backgrounds
    { id: 'bg_ocean', name: 'Ocean Breeze', description: 'Calming ocean waves background', price: 300, currency: 'coins', category: 'backgrounds', icon: '🌊' },
    { id: 'bg_forest', name: 'Mystic Forest', description: 'Enchanted forest setting', price: 400, currency: 'coins', category: 'backgrounds', icon: '🌲' },
    { id: 'bg_space', name: 'Cosmic Void', description: 'Stars and galaxies backdrop', price: 30, currency: 'gems', category: 'backgrounds', icon: '🌌' },
    { id: 'bg_volcano', name: 'Lava Temple', description: 'Fiery volcanic landscape', price: 45, currency: 'gems', category: 'backgrounds', icon: '🌋' },
    
    // Card Skins
    { id: 'cards_gold', name: 'Golden Cards', description: 'Luxurious gold-plated domino tiles', price: 1000, currency: 'coins', category: 'card_skins', icon: '✨' },
    { id: 'cards_neon', name: 'Neon Glow', description: 'Bright neon-colored tiles', price: 800, currency: 'coins', category: 'card_skins', icon: '💫' },
    { id: 'cards_diamond', name: 'Diamond Tiles', description: 'Sparkling diamond-encrusted tiles', price: 100, currency: 'gems', category: 'card_skins', icon: '💎' },
    { id: 'cards_rainbow', name: 'Rainbow Set', description: 'Colorful rainbow domino tiles', price: 60, currency: 'gems', category: 'card_skins', icon: '🌈' },
    
    // Boosters
    { id: 'booster_xp2x', name: '2x XP Booster', description: 'Double XP for 1 hour', price: 200, currency: 'coins', category: 'boosters', icon: '⚡' },
    { id: 'booster_coins2x', name: '2x Coins Booster', description: 'Double coin rewards for 1 hour', price: 250, currency: 'coins', category: 'boosters', icon: '💰' },
    { id: 'booster_lucky', name: 'Lucky Charm', description: 'Increased lucky draw chances for 24h', price: 20, currency: 'gems', category: 'boosters', icon: '🍀' },
    { id: 'booster_shield', name: 'Rank Shield', description: 'Protect from rank point loss (3 games)', price: 35, currency: 'gems', category: 'boosters', icon: '🛡️' },
  ];

  // Check if player owns an item
  const isItemOwned = (item: StoreItem): boolean => {
    switch (item.category) {
      case 'avatars':
        return profile.avatar === item.id.replace('avatar_', '');
      case 'backgrounds':
        return profile.background === item.id.replace('bg_', '');
      case 'card_skins':
        return profile.cardSkin === item.id.replace('cards_', '');
      default:
        return false;
    }
  };

  // Check if player can afford item
  const canAfford = (item: StoreItem): boolean => {
    return item.currency === 'coins' 
      ? profile.coins >= item.price
      : profile.gems >= item.price;
  };

  // Handle item purchase
  const handlePurchase = async (item: StoreItem) => {
    if (!canAfford(item) || isItemOwned(item)) return;

    const newProfile = { ...profile };
    
    // Deduct currency
    if (item.currency === 'coins') {
      newProfile.coins -= item.price;
    } else {
      newProfile.gems -= item.price;
    }

    // Apply item based on category
    switch (item.category) {
      case 'avatars':
        newProfile.avatar = item.id.replace('avatar_', '');
        break;
      case 'backgrounds':
        newProfile.background = item.id.replace('bg_', '');
        break;
      case 'card_skins':
        newProfile.cardSkin = item.id.replace('cards_', '');
        break;
      case 'boosters':
        // Boosters would be handled differently in a real implementation
        // For now, just show purchase success
        break;
    }

    await updateProfile(newProfile);
    setPurchaseSuccess(item.name);
    
    setTimeout(() => {
      setPurchaseSuccess(null);
    }, 2000);
  };

  // Filter items by category
  const getItemsByCategory = (category: StoreItem['category']) => {
    return storeItems.filter(item => item.category === category);
  };

  // Render store item
  const renderStoreItem = (item: StoreItem) => {
    const owned = isItemOwned(item);
    const affordable = canAfford(item);

    return (
      <Card 
        key={item.id}
        className={`cursor-pointer transition-all duration-200 hover:scale-105 ${
          owned ? 'bg-green-100 border-green-300' : 
          affordable ? 'bg-white hover:bg-blue-50' : 'bg-gray-100'
        }`}
        onClick={() => setSelectedItem(item)}
      >
        <CardContent className="p-4">
          <div className="text-center">
            <div className="text-4xl mb-2">{item.icon}</div>
            <h3 className="font-semibold text-sm mb-1">{item.name}</h3>
            <p className="text-xs text-gray-600 mb-3 min-h-[2.5rem]">{item.description}</p>
            
            <div className="flex items-center justify-center gap-1 mb-2">
              {item.currency === 'coins' ? (
                <Coins className="w-4 h-4 text-yellow-500" />
              ) : (
                <Gem className="w-4 h-4 text-purple-500" />
              )}
              <span className={`font-bold ${owned ? 'text-green-600' : affordable ? 'text-black' : 'text-gray-400'}`}>
                {owned ? 'Owned' : item.price.toLocaleString()}
              </span>
            </div>

            {owned && (
              <Badge variant="outline" className="bg-green-100 text-green-700 border-green-300">
                <Check className="w-3 h-3 mr-1" />
                Equipped
              </Badge>
            )}
            
            {!owned && !affordable && (
              <Badge variant="outline" className="bg-red-100 text-red-700 border-red-300">
                Not Enough {item.currency === 'coins' ? 'Coins' : 'Gems'}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden bg-gradient-to-b from-purple-900 to-blue-900 text-white">
      <CardHeader className="relative">
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="absolute top-2 right-2 text-white hover:bg-white hover:bg-opacity-20"
        >
          <X className="w-4 h-4" />
        </Button>
        
        <div className="text-center">
          <CardTitle className="text-2xl flex items-center justify-center">
            <ShoppingCart className="w-6 h-6 mr-2" />
            Domino Store
          </CardTitle>
          
          {/* Player currency display */}
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex items-center gap-2 bg-yellow-600 px-3 py-1 rounded-full">
              <Coins className="w-4 h-4" />
              <span className="font-semibold">{profile.coins.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2 bg-purple-600 px-3 py-1 rounded-full">
              <Gem className="w-4 h-4" />
              <span className="font-semibold">{profile.gems.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="overflow-y-auto max-h-[70vh]">
        <Tabs defaultValue="avatars" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="avatars" className="flex items-center gap-2">
              <Palette className="w-4 h-4" />
              Avatars
            </TabsTrigger>
            <TabsTrigger value="backgrounds" className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Backgrounds
            </TabsTrigger>
            <TabsTrigger value="card_skins" className="flex items-center gap-2">
              <Shirt className="w-4 h-4" />
              Card Skins
            </TabsTrigger>
            <TabsTrigger value="boosters" className="flex items-center gap-2">
              ⚡
              Boosters
            </TabsTrigger>
          </TabsList>

          <TabsContent value="avatars" className="space-y-4">
            <h3 className="text-lg font-semibold">Avatar Collection</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {getItemsByCategory('avatars').map(renderStoreItem)}
            </div>
          </TabsContent>

          <TabsContent value="backgrounds" className="space-y-4">
            <h3 className="text-lg font-semibold">Game Backgrounds</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {getItemsByCategory('backgrounds').map(renderStoreItem)}
            </div>
          </TabsContent>

          <TabsContent value="card_skins" className="space-y-4">
            <h3 className="text-lg font-semibold">Domino Tile Skins</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {getItemsByCategory('card_skins').map(renderStoreItem)}
            </div>
          </TabsContent>

          <TabsContent value="boosters" className="space-y-4">
            <h3 className="text-lg font-semibold">Power-Up Boosters</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {getItemsByCategory('boosters').map(renderStoreItem)}
            </div>
          </TabsContent>
        </Tabs>

        {/* Purchase confirmation modal */}
        {selectedItem && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="w-80 bg-white text-black">
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center">
                  <span className="text-2xl mr-2">{selectedItem.icon}</span>
                  {selectedItem.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center space-y-4">
                <p className="text-gray-600">{selectedItem.description}</p>
                
                <div className="flex items-center justify-center gap-2 text-lg font-bold">
                  {selectedItem.currency === 'coins' ? (
                    <Coins className="w-5 h-5 text-yellow-500" />
                  ) : (
                    <Gem className="w-5 h-5 text-purple-500" />
                  )}
                  <span>{selectedItem.price.toLocaleString()}</span>
                </div>
                
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={() => setSelectedItem(null)}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => {
                      handlePurchase(selectedItem);
                      setSelectedItem(null);
                    }}
                    disabled={!canAfford(selectedItem) || isItemOwned(selectedItem)}
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                  >
                    {isItemOwned(selectedItem) ? 'Owned' : 'Buy Now'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Purchase success notification */}
        {purchaseSuccess && (
          <div className="fixed top-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg z-50">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>Purchased {purchaseSuccess}!</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}