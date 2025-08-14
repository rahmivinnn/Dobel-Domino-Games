// Game Rewards System - Exact implementation as specified
import { useEconomy } from './stores/useEconomy';
import { usePlayerData } from './stores/usePlayerData';

export type GameMode = 'casual' | 'ranked';
export type GameResult = 'win' | 'loss' | 'mvp';

interface GameRewardData {
  xp: number;
  rankPoints?: number;
  coins?: number;
  gems?: number;
}

// Exact XP and Rank Point values as specified
export const GAME_REWARDS = {
  casual: {
    win: { xp: 100 },
    loss: { xp: 30 },
    mvp: { xp: 50 } // Bonus XP for MVP
  },
  ranked: {
    win: { xp: 80, rankPoints: 25 },
    loss: { xp: 20, rankPoints: -15 },
    mvp: { xp: 50, rankPoints: 10 } // Bonus for MVP
  }
} as const;

// Level reward system - every 5 levels gives chest
export const LEVEL_REWARDS = {
  regularLevel: {
    coins: 100,
    description: "Level up bonus"
  },
  chestLevel: { // Every 5 levels
    coins: 500,
    gems: 25,
    item: "treasure_chest",
    description: "Peti hadiah level!"
  }
} as const;

// Season system - 30 day cycles
export const SEASON_CONFIG = {
  durationDays: 30,
  leaderboardSize: 100,
  resetRewards: {
    top10: { coins: 10000, gems: 500, badge: "legend_champion" },
    top50: { coins: 5000, gems: 250, badge: "season_elite" },
    top100: { coins: 2500, gems: 100, badge: "season_warrior" }
  },
  tierRewards: {
    Bronze: { coins: 500, gems: 10 },
    Silver: { coins: 1000, gems: 25 },
    Gold: { coins: 2000, gems: 50 },
    Platinum: { coins: 4000, gems: 100 },
    Diamond: { coins: 6000, gems: 150 },
    Master: { coins: 8000, gems: 200 },
    Legend: { coins: 10000, gems: 300 }
  }
} as const;

// Tier point ranges - Bronze to Legend (0 to 3000+)
export const RANK_TIERS = [
  { name: 'Bronze', min: 0, max: 499, color: '#CD7F32' },
  { name: 'Silver', min: 500, max: 999, color: '#C0C0C0' },
  { name: 'Gold', min: 1000, max: 1499, color: '#FFD700' },
  { name: 'Platinum', min: 1500, max: 1999, color: '#E5E4E2' },
  { name: 'Diamond', min: 2000, max: 2499, color: '#B9F2FF' },
  { name: 'Master', min: 2500, max: 2999, color: '#9932CC' },
  { name: 'Legend', min: 3000, max: Infinity, color: '#FF6347' }
] as const;

/**
 * Award game completion rewards based on mode and result
 */
export function awardGameRewards(
  mode: GameMode, 
  result: GameResult, 
  isMVP: boolean = false
): GameRewardData {
  const baseReward = GAME_REWARDS[mode][result];
  const mvpBonus = isMVP ? GAME_REWARDS[mode].mvp : { xp: 0, rankPoints: 0 };
  
  const totalReward: GameRewardData = {
    xp: baseReward.xp + mvpBonus.xp
  };

  // Add rank points only for ranked mode
  if (mode === 'ranked') {
    const baseRankPoints = 'rankPoints' in baseReward ? baseReward.rankPoints : 0;
    const mvpRankPoints = 'rankPoints' in mvpBonus ? mvpBonus.rankPoints : 0;
    totalReward.rankPoints = baseRankPoints + (isMVP ? mvpRankPoints : 0);
  }

  // Apply rewards to player
  const { addXP, updateRankPoints } = useEconomy.getState();
  const { updateXP, updateRankPoints: updatePlayerRankPoints } = usePlayerData.getState();
  
  // Update XP
  addXP(totalReward.xp);
  updateXP(totalReward.xp);
  
  // Update rank points for ranked mode only
  if (mode === 'ranked' && totalReward.rankPoints !== undefined) {
    updateRankPoints(totalReward.rankPoints);
    updatePlayerRankPoints(totalReward.rankPoints);
  }

  console.log(`${mode.toUpperCase()} ${result.toUpperCase()}:`, totalReward);
  return totalReward;
}

/**
 * Check and award level up rewards
 */
export function checkLevelRewards(newLevel: number, oldLevel: number) {
  if (newLevel <= oldLevel) return;

  const { addCoins, addGems } = useEconomy.getState();
  const { updateCoins, updateGems } = usePlayerData.getState();

  // Regular level up reward
  addCoins(LEVEL_REWARDS.regularLevel.coins);
  updateCoins(LEVEL_REWARDS.regularLevel.coins);

  // Every 5 levels - chest reward
  if (newLevel % 5 === 0) {
    addCoins(LEVEL_REWARDS.chestLevel.coins);
    addGems(LEVEL_REWARDS.chestLevel.gems);
    updateCoins(LEVEL_REWARDS.chestLevel.coins);
    updateGems(LEVEL_REWARDS.chestLevel.gems);
    
    console.log(`LEVEL ${newLevel} CHEST REWARD:`, {
      coins: LEVEL_REWARDS.chestLevel.coins,
      gems: LEVEL_REWARDS.chestLevel.gems,
      item: LEVEL_REWARDS.chestLevel.item
    });
  }
}

/**
 * Get current rank tier from points
 */
export function getRankTier(points: number) {
  return RANK_TIERS.find(tier => 
    points >= tier.min && points <= tier.max
  ) || RANK_TIERS[0];
}

/**
 * Calculate days remaining in current season
 */
export function getDaysUntilSeasonReset(): number {
  const now = new Date();
  const seasonStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const seasonEnd = new Date(seasonStart);
  seasonEnd.setDate(seasonEnd.getDate() + SEASON_CONFIG.durationDays);
  
  const daysRemaining = Math.ceil((seasonEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, daysRemaining);
}

/**
 * Check if player qualifies for season rewards (top 100)
 */
export function checkSeasonRewards(leaderboardPosition: number, currentTier: string) {
  const { addCoins, addGems } = useEconomy.getState();
  
  // Leaderboard rewards (top 100)
  if (leaderboardPosition <= 10) {
    const reward = SEASON_CONFIG.resetRewards.top10;
    addCoins(reward.coins);
    addGems(reward.gems);
    return { type: 'leaderboard', position: leaderboardPosition, ...reward };
  } else if (leaderboardPosition <= 50) {
    const reward = SEASON_CONFIG.resetRewards.top50;
    addCoins(reward.coins);
    addGems(reward.gems);
    return { type: 'leaderboard', position: leaderboardPosition, ...reward };
  } else if (leaderboardPosition <= 100) {
    const reward = SEASON_CONFIG.resetRewards.top100;
    addCoins(reward.coins);
    addGems(reward.gems);
    return { type: 'leaderboard', position: leaderboardPosition, ...reward };
  }
  
  // Tier rewards for all ranked players
  const tierReward = SEASON_CONFIG.tierRewards[currentTier as keyof typeof SEASON_CONFIG.tierRewards];
  if (tierReward) {
    addCoins(tierReward.coins);
    addGems(tierReward.gems);
    return { type: 'tier', tier: currentTier, ...tierReward };
  }
  
  return null;
}

/**
 * Simulate game completion with proper rewards
 */
export function simulateGameComplete(
  mode: GameMode,
  won: boolean,
  isMVP: boolean = false
) {
  const result: GameResult = won ? 'win' : 'loss';
  return awardGameRewards(mode, result, isMVP);
}

/**
 * Get currency conversion rates
 */
export function getCurrencyConversion() {
  return {
    gemsToCoins: 100,  // 1 gem = 100 coins
    coinsToGems: 200   // 200 coins = 1 gem
  };
}

/**
 * Get XP Booster cost
 */
export function getXPBoosterCost() {
  return {
    gems: 50,
    duration: 24 * 60 * 60 * 1000 // 24 hours in milliseconds
  };
}

/**
 * Get E-Member Card cost
 */
export function getEMemberCardCost() {
  return {
    gems: 200,
    duration: 30 * 24 * 60 * 60 * 1000 // 30 days in milliseconds
  };
}

/**
 * Get daily login reward
 */
export function getDailyLoginReward(day: number) {
  return {
    type: day % 7 === 0 ? 'gems' : 'coins',
    amount: day % 7 === 0 ? 25 : 100 + (day * 50)
  };
}

/**
 * Get game entry cost by mode
 */
export function getGameEntryCost(mode: string) {
  const costs = {
    casual: { coins: 0, gems: 0 },
    ranked: { coins: 100, gems: 0 },
    tournament: { coins: 500, gems: 10 },
    competitive: { coins: 1000, gems: 25 }
  };
  
  return costs[mode as keyof typeof costs] || { coins: 0, gems: 0 };
}