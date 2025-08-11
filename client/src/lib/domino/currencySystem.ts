export interface CurrencyTransaction {
  id: string;
  type: 'earn' | 'spend';
  currency: 'coins' | 'gems';
  amount: number;
  source: string;
  timestamp: number;
}

export interface StoreItem {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: 'coins' | 'gems';
  category: 'avatar' | 'background' | 'card_skin' | 'booster' | 'tournament_ticket' | 'membership';
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
  duration?: number; // For temporary items (in days)
  image?: string;
}

export class CurrencySystem {
  // Coin earning sources and amounts
  static readonly COIN_SOURCES = {
    daily_login: (streak: number) => Math.min(streak * 25, 200),
    game_win_casual: 50,
    game_win_ranked: 40,
    game_participation: 15,
    mini_game_lucky_draw: () => Math.floor(Math.random() * 200) + 50,
    referral_bonus: 100,
    watch_ad: 75,
    level_up: (level: number) => level * 100,
    tournament_reward: (position: number) => Math.max(1000 - (position * 50), 100)
  };

  // Gem earning sources and amounts
  static readonly GEM_SOURCES = {
    daily_mission_weekly: 25,
    tournament_top_rank: 100,
    level_milestone: (level: number) => level % 5 === 0 ? 10 : 0,
    purchase: (amount: number) => amount, // Direct purchase
    convert_from_coins: (coins: number) => Math.floor(coins / 1000), // 1000 coins = 1 gem
    season_reward: (rank: string) => {
      const rewards: Record<string, number> = {
        Bronze: 0, Silver: 25, Gold: 50, Platinum: 100,
        Diamond: 200, Master: 350, Legend: 500
      };
      return rewards[rank] || 0;
    }
  };

  // Store items catalog
  static readonly STORE_ITEMS: StoreItem[] = [
    // Coin items
    {
      id: 'avatar_bronze',
      name: 'Bronze Warrior Avatar',
      description: 'Show your domino prowess with this bronze themed avatar',
      price: 500,
      currency: 'coins',
      category: 'avatar',
      rarity: 'common'
    },
    {
      id: 'background_wood',
      name: 'Wooden Table Background',
      description: 'Classic wooden domino table background',
      price: 800,
      currency: 'coins',
      category: 'background',
      rarity: 'common'
    },
    {
      id: 'card_skin_basic',
      name: 'Basic Card Skin',
      description: 'Simple and clean domino tile design',
      price: 300,
      currency: 'coins',
      category: 'card_skin',
      rarity: 'common'
    },
    {
      id: 'tournament_ticket_weekly',
      name: 'Weekly Tournament Entry',
      description: 'Entry ticket for weekly tournament with coin prizes',
      price: 200,
      currency: 'coins',
      category: 'tournament_ticket'
    },

    // Gem items
    {
      id: 'avatar_diamond',
      name: 'Diamond Master Avatar',
      description: 'Exclusive diamond-themed avatar frame',
      price: 150,
      currency: 'gems',
      category: 'avatar',
      rarity: 'epic'
    },
    {
      id: 'background_premium',
      name: 'Golden Casino Background',
      description: 'Luxurious golden casino table background',
      price: 200,
      currency: 'gems',
      category: 'background',
      rarity: 'epic'
    },
    {
      id: 'card_skin_gold',
      name: 'Golden Domino Skin',
      description: 'Shimmering golden domino tiles',
      price: 100,
      currency: 'gems',
      category: 'card_skin',
      rarity: 'rare'
    },
    {
      id: 'xp_booster_2x',
      name: '2x XP Booster',
      description: 'Double XP for 24 hours (casual mode only)',
      price: 50,
      currency: 'gems',
      category: 'booster',
      duration: 1
    },
    {
      id: 'tournament_ticket_elite',
      name: 'Elite Tournament Entry',
      description: 'Access to elite tournaments with gem prizes',
      price: 75,
      currency: 'gems',
      category: 'tournament_ticket'
    },
    {
      id: 'membership_premium',
      name: 'Premium Membership',
      description: 'Elite member status with exclusive benefits',
      price: 500,
      currency: 'gems',
      category: 'membership',
      duration: 30
    }
  ];

  static earnCoins(source: keyof typeof CurrencySystem.COIN_SOURCES, ...params: number[]): number {
    const sourceFunction = this.COIN_SOURCES[source];
    if (typeof sourceFunction === 'function') {
      return sourceFunction.apply(null, params);
    }
    return sourceFunction as number;
  }

  static earnGems(source: keyof typeof CurrencySystem.GEM_SOURCES, ...params: number[]): number {
    const sourceFunction = this.GEM_SOURCES[source];
    if (typeof sourceFunction === 'function') {
      return sourceFunction.apply(null, params);
    }
    return sourceFunction as number;
  }

  static canAfford(playerCoins: number, playerGems: number, item: StoreItem): boolean {
    if (item.currency === 'coins') {
      return playerCoins >= item.price;
    } else {
      return playerGems >= item.price;
    }
  }

  static convertCoinsToGems(coins: number): { gems: number; coinsUsed: number } {
    const gems = Math.floor(coins / 1000);
    const coinsUsed = gems * 1000;
    return { gems, coinsUsed };
  }

  static convertGemsToCoins(gems: number): number {
    return gems * 1000; // 1 gem = 1000 coins
  }

  static getItemsByCategory(category: StoreItem['category']): StoreItem[] {
    return this.STORE_ITEMS.filter(item => item.category === category);
  }

  static getItemsByRarity(rarity: StoreItem['rarity']): StoreItem[] {
    return this.STORE_ITEMS.filter(item => item.rarity === rarity);
  }

  static createTransaction(
    type: 'earn' | 'spend',
    currency: 'coins' | 'gems',
    amount: number,
    source: string
  ): CurrencyTransaction {
    return {
      id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      currency,
      amount,
      source,
      timestamp: Date.now()
    };
  }
}
