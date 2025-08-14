import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface EconomyState {
  // Player Economics
  coins: number;
  gems: number;
  
  // Experience & Ranking
  xp: number;
  level: number;
  rankPoints: number;
  currentRank: string;
  
  // Daily Systems
  dailyLoginStreak: number;
  lastLoginDate: string;
  dailyRewardsClaimed: boolean;
  
  // Achievements & Progress
  gamesPlayed: number;
  gamesWon: number;
  tournamentWins: number;
  
  // Premium Features
  hasPremiumMembership: boolean;
  xpBoostActive: boolean;
  xpBoostExpiry: number;
  
  // Store Purchases
  ownedAvatars: string[];
  ownedFrames: string[];
  ownedEffects: string[];
  ownedCards: string[];
  
  // Actions
  addCoins: (amount: number) => void;
  addGems: (amount: number) => void;
  spendCoins: (amount: number) => boolean;
  spendGems: (amount: number) => boolean;
  addXP: (amount: number) => void;
  updateRankPoints: (change: number) => void;
  claimDailyReward: () => void;
  purchaseItem: (item: any) => boolean;
  activateXPBoost: (duration: number) => void;
  convertGemsToCoins: (gems: number) => boolean;
  convertCoinsToGems: (coins: number) => boolean;
}

const RANK_TIERS = [
  { name: 'Bronze', min: 0, max: 499, color: '#CD7F32' },
  { name: 'Silver', min: 500, max: 999, color: '#C0C0C0' },
  { name: 'Gold', min: 1000, max: 1499, color: '#FFD700' },
  { name: 'Platinum', min: 1500, max: 1999, color: '#E5E4E2' },
  { name: 'Diamond', min: 2000, max: 2499, color: '#B9F2FF' },
  { name: 'Master', min: 2500, max: 2999, color: '#9932CC' },
  { name: 'Legend', min: 3000, max: Infinity, color: '#FF6347' }
];

const XP_PER_LEVEL = 1000;
const GEMS_TO_COINS_RATIO = 100; // 1 gem = 100 coins
const COINS_TO_GEMS_RATIO = 200; // 200 coins = 1 gem

export const useEconomy = create<EconomyState>()(
  persist(
    (set, get) => ({
      // Initial State
      coins: 10000,
      gems: 100,
      xp: 0,
      level: 1,
      rankPoints: 0,
      currentRank: 'Bronze',
      dailyLoginStreak: 0,
      lastLoginDate: '',
      dailyRewardsClaimed: false,
      gamesPlayed: 0,
      gamesWon: 0,
      tournamentWins: 0,
      hasPremiumMembership: false,
      xpBoostActive: false,
      xpBoostExpiry: 0,
      ownedAvatars: ['default'],
      ownedFrames: ['basic'],
      ownedEffects: [],
      ownedCards: ['classic'],

      // Actions
      addCoins: (amount: number) => set((state) => ({ 
        coins: state.coins + amount 
      })),

      addGems: (amount: number) => set((state) => ({ 
        gems: state.gems + amount 
      })),

      spendCoins: (amount: number) => {
        const state = get();
        if (state.coins >= amount) {
          set({ coins: state.coins - amount });
          return true;
        }
        return false;
      },

      spendGems: (amount: number) => {
        const state = get();
        if (state.gems >= amount) {
          set({ gems: state.gems - amount });
          return true;
        }
        return false;
      },

      addXP: (amount: number) => {
        const state = get();
        const multiplier = state.xpBoostActive && Date.now() < state.xpBoostExpiry ? 2 : 1;
        const finalAmount = amount * multiplier;
        const newXP = state.xp + finalAmount;
        const newLevel = Math.floor(newXP / XP_PER_LEVEL) + 1;
        
        set({ 
          xp: newXP, 
          level: newLevel 
        });
      },

      updateRankPoints: (change: number) => {
        const state = get();
        const newPoints = Math.max(0, state.rankPoints + change);
        const newRank = RANK_TIERS.find(tier => 
          newPoints >= tier.min && newPoints <= tier.max
        )?.name || 'Bronze';
        
        set({ 
          rankPoints: newPoints,
          currentRank: newRank
        });
      },

      claimDailyReward: () => {
        const state = get();
        const today = new Date().toDateString();
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        
        let newStreak = 1;
        if (state.lastLoginDate === yesterday) {
          newStreak = state.dailyLoginStreak + 1;
        }
        
        // Daily reward calculation
        const baseReward = 100;
        const streakBonus = Math.min(newStreak * 50, 500);
        const totalCoins = baseReward + streakBonus;
        
        // Gem bonus every 7 days
        const gemBonus = newStreak % 7 === 0 ? 10 : 0;
        
        set({
          coins: state.coins + totalCoins,
          gems: state.gems + gemBonus,
          dailyLoginStreak: newStreak,
          lastLoginDate: today,
          dailyRewardsClaimed: true
        });
      },

      purchaseItem: (item: any) => {
        const state = get();
        const success = item.currency === 'coins' 
          ? state.spendCoins(item.price)
          : state.spendGems(item.price);
          
        if (success) {
          const updates: any = {};
          
          switch (item.type) {
            case 'avatar':
              updates.ownedAvatars = [...state.ownedAvatars, item.id];
              break;
            case 'frame':
              updates.ownedFrames = [...state.ownedFrames, item.id];
              break;
            case 'effect':
              updates.ownedEffects = [...state.ownedEffects, item.id];
              break;
            case 'cards':
              updates.ownedCards = [...state.ownedCards, item.id];
              break;
          }
          
          set(updates);
        }
        
        return success;
      },

      activateXPBoost: (duration: number) => {
        set({
          xpBoostActive: true,
          xpBoostExpiry: Date.now() + duration
        });
      },

      convertGemsToCoins: (gems: number) => {
        const state = get();
        if (state.gems >= gems) {
          set({
            gems: state.gems - gems,
            coins: state.coins + (gems * 100)
          });
          return true;
        }
        return false;
      },

      convertCoinsToGems: (coins: number) => {
        const state = get();
        if (state.coins >= coins && coins >= COINS_TO_GEMS_RATIO) {
          const gemsToAdd = Math.floor(coins / COINS_TO_GEMS_RATIO);
          set({
            coins: state.coins - (gemsToAdd * COINS_TO_GEMS_RATIO),
            gems: state.gems + gemsToAdd
          });
          return true;
        }
        return false;
      }
    }),
    {
      name: 'domino-economy',
      version: 1
    }
  )
);

// Apply game completion rewards according to exact specification
export const applyGameRewards = (mode: 'casual' | 'ranked', won: boolean, isMVP: boolean = false) => {
  // Exact rewards as specified
  const rewardData = {
    casual: {
      win: { xp: 100 },
      loss: { xp: 30 },
      mvp: { xp: 50 } // bonus
    },
    ranked: {
      win: { xp: 80, rankPoints: 25 },
      loss: { xp: 20, rankPoints: -15 },
      mvp: { xp: 50, rankPoints: 10 } // bonus
    }
  };
  
  const baseReward = rewardData[mode][won ? 'win' : 'loss'];
  const mvpBonus = isMVP ? rewardData[mode].mvp : { xp: 0, rankPoints: 0 };
  
  const totalXP = baseReward.xp + mvpBonus.xp;
  
  const result: any = {
    xp: totalXP,
    mvp: isMVP
  };
  
  // Add rank points only for ranked mode  
  if (mode === 'ranked') {
    const baseRankPoints = 'rankPoints' in baseReward ? baseReward.rankPoints : 0;
    const mvpRankPoints = 'rankPoints' in mvpBonus ? mvpBonus.rankPoints : 0;
    result.rankPoints = baseRankPoints + mvpRankPoints;
  }
  
  console.log(`${mode.toUpperCase()} ${won ? 'WIN' : 'LOSS'}${isMVP ? ' (MVP)' : ''}:`, result);
  return result;
};