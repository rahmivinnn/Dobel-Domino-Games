import { GameMode } from "../stores/useDominoGame";

export interface XPReward {
  base: number;
  bonus: number;
  total: number;
  reason: string;
}

export class XPSystem {
  static readonly LEVEL_XP_BASE = 1000;
  static readonly LEVEL_XP_MULTIPLIER = 1.1;

  // XP rewards based on game outcome and mode
  static readonly REWARDS = {
    casual: {
      win: 100,
      loss: 30,
      mvp: 50,
      participation: 10
    },
    ranked: {
      win: 80,
      loss: 20,
      mvp: 50,
      participation: 5
    }
  };

  static calculateXPForLevel(level: number): number {
    return Math.floor(this.LEVEL_XP_BASE * Math.pow(this.LEVEL_XP_MULTIPLIER, level - 1));
  }

  static calculateLevelFromXP(totalXP: number): number {
    let level = 1;
    let xpRequired = 0;
    
    while (xpRequired <= totalXP) {
      xpRequired += this.calculateXPForLevel(level);
      if (xpRequired <= totalXP) {
        level++;
      }
    }
    
    return level;
  }

  static calculateXPToNextLevel(currentXP: number, currentLevel: number): number {
    const xpForCurrentLevel = this.calculateXPForLevel(currentLevel);
    const xpStartOfLevel = this.getTotalXPForLevel(currentLevel - 1);
    const xpProgressInLevel = currentXP - xpStartOfLevel;
    
    return xpForCurrentLevel - xpProgressInLevel;
  }

  static getTotalXPForLevel(level: number): number {
    let totalXP = 0;
    for (let i = 1; i < level; i++) {
      totalXP += this.calculateXPForLevel(i);
    }
    return totalXP;
  }

  static calculateGameXP(
    mode: GameMode, 
    won: boolean, 
    isMVP: boolean = false,
    gameEndedEarly: boolean = false
  ): XPReward {
    const rewards = this.REWARDS[mode];
    let base = won ? rewards.win : rewards.loss;
    let bonus = 0;
    let reason = won ? 'Victory' : 'Participation';

    // MVP bonus
    if (isMVP && won) {
      bonus += rewards.mvp;
      reason += ' + MVP';
    }

    // Early game penalty
    if (gameEndedEarly) {
      base = Math.floor(base * 0.5);
      reason += ' (Early End)';
    }

    // Premium member bonus (if applicable)
    const isPremium = false; // This would come from player data
    if (isPremium) {
      bonus += Math.floor(base * 0.5);
      reason += ' + Premium';
    }

    return {
      base,
      bonus,
      total: base + bonus,
      reason
    };
  }

  static getLevelRewards(level: number): {
    coins: number;
    gems?: number;
    items?: string[];
  } {
    const rewards = {
      coins: level * 100,
      gems: undefined as number | undefined,
      items: undefined as string[] | undefined
    };

    // Gem rewards every 5 levels
    if (level % 5 === 0) {
      rewards.gems = Math.floor(level / 5) * 10;
    }

    // Special items at milestone levels
    if (level === 10) rewards.items = ['avatar_bronze'];
    if (level === 25) rewards.items = ['background_wood'];
    if (level === 50) rewards.items = ['card_skin_gold'];
    if (level === 100) rewards.items = ['avatar_legend'];

    return rewards;
  }
}

// Export utility functions that are commonly used
export const calculateLevel = XPSystem.calculateLevelFromXP;
export const calculateXPForNextLevel = (level: number) => {
  const xpStartOfLevel = XPSystem.getTotalXPForLevel(level);
  return xpStartOfLevel + XPSystem.calculateXPForLevel(level);
};
export const calculateXPProgress = (currentXP: number, currentLevel: number) => {
  const xpStartOfLevel = XPSystem.getTotalXPForLevel(currentLevel - 1);
  const xpForCurrentLevel = XPSystem.calculateXPForLevel(currentLevel);
  return ((currentXP - xpStartOfLevel) / xpForCurrentLevel) * 100;
};

export default XPSystem;
