// Complete Game System Implementation - Exact specification match

export type GameMode = 'casual' | 'ranked';
export type GameResult = 'win' | 'loss';

interface RewardResult {
  xp: number;
  rankPoints?: number;
  coins?: number;
  mode: GameMode;
  result: GameResult;
  mvp: boolean;
}

// Exact reward specification
export const EXACT_GAME_REWARDS = {
  casual: {
    win: 100,    // XP only
    loss: 30,    // XP only  
    mvp: 50      // XP bonus
  },
  ranked: {
    win: { xp: 80, rankPoints: 25 },
    loss: { xp: 20, rankPoints: -15 },
    mvp: { xp: 50, rankPoints: 10 }
  }
} as const;

// Tier system - Bronze to Legend (0 to 3000+)
export const RANK_TIERS = [
  { name: 'Bronze', min: 0, max: 499, color: '#CD7F32' },
  { name: 'Silver', min: 500, max: 999, color: '#C0C0C0' },
  { name: 'Gold', min: 1000, max: 1499, color: '#FFD700' },
  { name: 'Platinum', min: 1500, max: 1999, color: '#E5E4E2' },
  { name: 'Diamond', min: 2000, max: 2499, color: '#B9F2FF' },
  { name: 'Master', min: 2500, max: 2999, color: '#9932CC' },
  { name: 'Legend', min: 3000, max: Infinity, color: '#FF6347' }
] as const;

// Level rewards - every 5 levels gets chest
export const LEVEL_SYSTEM = {
  xpPerLevel: 1000,
  regularReward: { coins: 100 },
  chestLevels: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50], // every 5 levels
  chestReward: { coins: 500, gems: 25, item: 'treasure_chest' }
} as const;

// Season system - 30 day cycles
export const SEASON_SYSTEM = {
  durationDays: 30,
  leaderboardTop: 100,
  rewards: {
    top10: { coins: 10000, gems: 500, badge: 'legend_champion' },
    top50: { coins: 5000, gems: 250, badge: 'season_elite' },  
    top100: { coins: 2500, gems: 100, badge: 'season_warrior' },
    tierRewards: {
      Bronze: { coins: 500, gems: 10 },
      Silver: { coins: 1000, gems: 25 },
      Gold: { coins: 2000, gems: 50 },
      Platinum: { coins: 4000, gems: 100 },
      Diamond: { coins: 6000, gems: 150 },
      Master: { coins: 8000, gems: 200 },
      Legend: { coins: 10000, gems: 300 }
    }
  }
} as const;

/**
 * Calculate exact game rewards according to specification
 */
export function calculateExactRewards(
  mode: GameMode, 
  result: GameResult, 
  isMVP: boolean = false
): RewardResult {
  if (mode === 'casual') {
    const baseXP = EXACT_GAME_REWARDS.casual[result];
    const mvpXP = isMVP ? EXACT_GAME_REWARDS.casual.mvp : 0;
    return {
      xp: baseXP + mvpXP,
      coins: (result === 'win' ? 50 : 25) + (isMVP ? 25 : 0), // Basic coin reward
      mode: 'casual',
      result,
      mvp: isMVP
    };
  }
  
  if (mode === 'ranked') {
    const baseReward = EXACT_GAME_REWARDS.ranked[result];
    const mvpBonus = isMVP ? EXACT_GAME_REWARDS.ranked.mvp : { xp: 0, rankPoints: 0 };
    
    return {
      xp: baseReward.xp + mvpBonus.xp,
      rankPoints: baseReward.rankPoints + mvpBonus.rankPoints,
      coins: (result === 'win' ? 75 : 35) + (isMVP ? 35 : 0), // Higher coin reward for ranked
      mode: 'ranked',
      result,
      mvp: isMVP
    };
  }
  
  throw new Error(`Unknown game mode: ${mode}`);
}

/**
 * Get tier from rank points
 */
export function getTierFromPoints(points: number) {
  return RANK_TIERS.find(tier => 
    points >= tier.min && points <= tier.max
  ) || RANK_TIERS[0];
}

/**
 * Calculate level from XP
 */
export function getLevelFromXP(xp: number) {
  return Math.floor(xp / LEVEL_SYSTEM.xpPerLevel) + 1;
}

/**
 * Calculate XP needed for next level
 */
export function getXPForNextLevel(currentXP: number) {
  const currentLevel = getLevelFromXP(currentXP);
  const nextLevelXP = currentLevel * LEVEL_SYSTEM.xpPerLevel;
  return nextLevelXP - currentXP;
}

/**
 * Check if level qualifies for chest reward
 */
export function isChestLevel(level: number) {
  return level % 5 === 0;
}

/**
 * Get days until season reset
 */
export function getDaysUntilSeasonReset() {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const seasonEnd = new Date(monthStart.getTime() + (SEASON_SYSTEM.durationDays * 24 * 60 * 60 * 1000));
  
  const daysLeft = Math.ceil((seasonEnd.getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
  return Math.max(0, daysLeft);
}

/**
 * Game mode descriptions matching specification
 */
export const GAME_MODE_INFO = {
  casual: {
    title: 'Casual/XP Mode',
    description: 'Mode santai untuk farming XP tanpa risiko rank',
    details: [
      'Jumlah Pemain: 2-4 pemain (matchmaking acak)',
      'Menang: +100 XP, Kalah: +30 XP, MVP: +50 XP bonus',
      'Tidak menggunakan MMR (Matchmaking Rating)',
      'Tidak ada risiko rank turun',
      'Perfect untuk latihan dan farming XP'
    ],
    rewards: 'XP only - no rank points affected'
  },
  ranked: {
    title: 'Ranked/Kompetitif Mode', 
    description: 'Mode serius dengan sistem peringkat Bronze-Legend',
    details: [
      'Jumlah Pemain: 2-4 pemain (matchmaking by rank)',
      'Menang: +80 XP & +25 poin rank, MVP: +50 XP & +10 poin bonus',
      'Kalah: +20 XP & -15 poin rank',
      'Tier: Bronze → Legend (0 sampai 3000+ poin)',
      'Papan peringkat & reset season setiap 30 hari',
      'Hadiah sesuai posisi leaderboard dan tier'
    ],
    rewards: 'XP + Rank Points + Season rewards'
  }
} as const;