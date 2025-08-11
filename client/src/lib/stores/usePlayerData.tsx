import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface PlayerProfile {
  id: string;
  username: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  rank: string;
  rankPoints: number;
  coins: number;
  gems: number;
  avatar: string;
  background: string;
  cardSkin: string;
  dailyLoginStreak: number;
  lastLoginDate: string;
  totalGamesPlayed: number;
  totalWins: number;
  totalLosses: number;
  seasonalRank: string;
  achievements: string[];
  isPremiumMember: boolean;
  premiumExpiry: string;
}

export interface DailyReward {
  day: number;
  claimed: boolean;
  reward: {
    type: 'coins' | 'gems' | 'xp' | 'item';
    amount: number;
    item?: string;
  };
}

interface PlayerDataState {
  profile: PlayerProfile;
  dailyRewards: DailyReward[];
  
  // Actions
  initializePlayer: () => void;
  updateProfile: (updates: Partial<PlayerProfile>) => void;
  updateXP: (amount: number) => void;
  updateRankPoints: (amount: number) => void;
  updateCoins: (amount: number) => void;
  updateGems: (amount: number) => void;
  addWin: () => void;
  addLoss: () => void;
  claimDailyReward: (day: number) => void;
  checkDailyLogin: () => void;
  levelUp: () => void;
  updateRank: () => void;
}

const RANK_TIERS = [
  { name: 'Bronze', min: 0, max: 499 },
  { name: 'Silver', min: 500, max: 999 },
  { name: 'Gold', min: 1000, max: 1499 },
  { name: 'Platinum', min: 1500, max: 1999 },
  { name: 'Diamond', min: 2000, max: 2499 },
  { name: 'Master', min: 2500, max: 2999 },
  { name: 'Legend', min: 3000, max: Infinity }
];

const XP_PER_LEVEL = 1000;

export const usePlayerData = create<PlayerDataState>()(
  persist(
    (set, get) => ({
      profile: {
        id: '',
        username: 'Player',
        level: 1,
        xp: 0,
        xpToNextLevel: XP_PER_LEVEL,
        rank: 'Bronze',
        rankPoints: 0,
        coins: 1000,
        gems: 50,
        avatar: 'default',
        background: 'default',
        cardSkin: 'default',
        dailyLoginStreak: 0,
        lastLoginDate: '',
        totalGamesPlayed: 0,
        totalWins: 0,
        totalLosses: 0,
        seasonalRank: 'Bronze',
        achievements: [],
        isPremiumMember: false,
        premiumExpiry: ''
      },
      
      dailyRewards: Array.from({ length: 7 }, (_, i) => ({
        day: i + 1,
        claimed: false,
        reward: {
          type: i === 6 ? 'gems' : 'coins',
          amount: i === 6 ? 25 : (i + 1) * 50
        }
      })),

      updateProfile: (updates: Partial<PlayerProfile>) => {
        set(state => ({
          profile: { ...state.profile, ...updates }
        }));
      },

      initializePlayer: () => {
        const state = get();
        if (!state.profile.id) {
          set((state) => ({
            profile: {
              ...state.profile,
              id: `player_${Date.now()}`,
              username: `Player${Math.floor(Math.random() * 1000)}`
            }
          }));
        }
      },

      updateXP: (amount: number) => {
        set((state) => {
          const newXP = state.profile.xp + amount;
          const newLevel = Math.floor(newXP / XP_PER_LEVEL) + 1;
          const xpToNextLevel = (newLevel * XP_PER_LEVEL) - newXP;
          
          const profile = {
            ...state.profile,
            xp: newXP,
            level: newLevel,
            xpToNextLevel
          };

          // Check for level up
          if (newLevel > state.profile.level) {
            // Level up rewards
            profile.coins += newLevel * 100;
            if (newLevel % 5 === 0) {
              profile.gems += 10; // Bonus gems every 5 levels
            }
          }

          return { profile };
        });
      },

      updateRankPoints: (amount: number) => {
        set((state) => {
          const newPoints = Math.max(0, state.profile.rankPoints + amount);
          const newRank = RANK_TIERS.find(tier => 
            newPoints >= tier.min && newPoints <= tier.max
          )?.name || 'Bronze';

          return {
            profile: {
              ...state.profile,
              rankPoints: newPoints,
              rank: newRank
            }
          };
        });
      },

      updateCoins: (amount: number) => {
        set((state) => ({
          profile: {
            ...state.profile,
            coins: Math.max(0, state.profile.coins + amount)
          }
        }));
      },

      updateGems: (amount: number) => {
        set((state) => ({
          profile: {
            ...state.profile,
            gems: Math.max(0, state.profile.gems + amount)
          }
        }));
      },

      addWin: () => {
        set((state) => ({
          profile: {
            ...state.profile,
            totalWins: state.profile.totalWins + 1,
            totalGamesPlayed: state.profile.totalGamesPlayed + 1
          }
        }));
      },

      addLoss: () => {
        set((state) => ({
          profile: {
            ...state.profile,
            totalLosses: state.profile.totalLosses + 1,
            totalGamesPlayed: state.profile.totalGamesPlayed + 1
          }
        }));
      },

      claimDailyReward: (day: number) => {
        set((state) => {
          const rewards = [...state.dailyRewards];
          const reward = rewards[day - 1];
          
          if (!reward.claimed) {
            reward.claimed = true;
            
            // Apply reward to profile
            const profile = { ...state.profile };
            switch (reward.reward.type) {
              case 'coins':
                profile.coins += reward.reward.amount;
                break;
              case 'gems':
                profile.gems += reward.reward.amount;
                break;
              case 'xp':
                profile.xp += reward.reward.amount;
                break;
            }
            
            return { dailyRewards: rewards, profile };
          }
          
          return state;
        });
      },

      checkDailyLogin: () => {
        const today = new Date().toDateString();
        const state = get();
        
        if (state.profile.lastLoginDate !== today) {
          const yesterday = new Date();
          yesterday.setDate(yesterday.getDate() - 1);
          
          let newStreak = 1;
          if (state.profile.lastLoginDate === yesterday.toDateString()) {
            newStreak = state.profile.dailyLoginStreak + 1;
          }
          
          // Reset daily rewards if starting new week
          let rewards = state.dailyRewards;
          if (newStreak === 1 && state.profile.dailyLoginStreak > 0) {
            rewards = rewards.map(r => ({ ...r, claimed: false }));
          }
          
          set({
            profile: {
              ...state.profile,
              lastLoginDate: today,
              dailyLoginStreak: Math.min(newStreak, 7),
              coins: state.profile.coins + (newStreak * 25) // Login bonus
            },
            dailyRewards: rewards
          });
        }
      },

      levelUp: () => {
        // Handled automatically in updateXP
      },

      updateRank: () => {
        // Handled automatically in updateRankPoints
      }
    }),
    {
      name: 'domino-player-data'
    }
  )
);
