export interface RankTier {
  name: string;
  min: number;
  max: number;
  color: string;
  icon: string;
}

export interface RankReward {
  coins: number;
  gems?: number;
  badge?: string;
  title?: string;
}

export class RankingSystem {
  static readonly RANK_TIERS: RankTier[] = [
    { name: 'Bronze', min: 0, max: 499, color: '#CD7F32', icon: '🥉' },
    { name: 'Silver', min: 500, max: 999, color: '#C0C0C0', icon: '🥈' },
    { name: 'Gold', min: 1000, max: 1499, color: '#FFD700', icon: '🥇' },
    { name: 'Platinum', min: 1500, max: 1999, color: '#E5E4E2', icon: '💎' },
    { name: 'Diamond', min: 2000, max: 2499, color: '#B9F2FF', icon: '💠' },
    { name: 'Master', min: 2500, max: 2999, color: '#9966CC', icon: '👑' },
    { name: 'Legend', min: 3000, max: Infinity, color: '#FF6B6B', icon: '⭐' }
  ];

  // Rank point rewards/penalties
  static readonly RANK_CHANGES = {
    win: 25,
    loss: -15,
    mvpBonus: 10,
    streakBonus: 5, // Per win in streak
    afkPenalty: -50
  };

  static getRankFromPoints(points: number): RankTier {
    return this.RANK_TIERS.find(tier => 
      points >= tier.min && points <= tier.max
    ) || this.RANK_TIERS[0];
  }

  static calculateRankChange(
    won: boolean, 
    isMVP: boolean = false, 
    winStreak: number = 0,
    wasAFK: boolean = false
  ): {
    points: number;
    reason: string;
  } {
    if (wasAFK) {
      return {
        points: this.RANK_CHANGES.afkPenalty,
        reason: 'AFK Penalty'
      };
    }

    let points = won ? this.RANK_CHANGES.win : this.RANK_CHANGES.loss;
    let reason = won ? 'Victory' : 'Defeat';

    // MVP bonus (only for wins)
    if (isMVP && won) {
      points += this.RANK_CHANGES.mvpBonus;
      reason += ' + MVP';
    }

    // Win streak bonus
    if (won && winStreak >= 3) {
      const streakBonus = Math.min(winStreak - 2, 5) * this.RANK_CHANGES.streakBonus;
      points += streakBonus;
      reason += ` + ${winStreak} Win Streak`;
    }

    // Protection for Bronze rank (can't go below 0)
    // This would be handled in the calling code

    return { points, reason };
  }

  static getSeasonRewards(finalRank: string, finalPoints: number): RankReward {
    const rank = this.RANK_TIERS.find(t => t.name === finalRank);
    if (!rank) return { coins: 0 };

    const baseReward: RankReward = {
      coins: rank.min * 2, // 2 coins per minimum rank point
    };

    switch (rank.name) {
      case 'Bronze':
        return { ...baseReward, coins: 500 };
      
      case 'Silver':
        return { 
          ...baseReward, 
          coins: 1000,
          badge: 'season_silver'
        };
      
      case 'Gold':
        return { 
          ...baseReward, 
          coins: 2000,
          gems: 50,
          badge: 'season_gold'
        };
      
      case 'Platinum':
        return { 
          ...baseReward, 
          coins: 3000,
          gems: 100,
          badge: 'season_platinum',
          title: 'Platinum Player'
        };
      
      case 'Diamond':
        return { 
          ...baseReward, 
          coins: 5000,
          gems: 200,
          badge: 'season_diamond',
          title: 'Diamond Elite'
        };
      
      case 'Master':
        return { 
          ...baseReward, 
          coins: 8000,
          gems: 350,
          badge: 'season_master',
          title: 'Master Domino'
        };
      
      case 'Legend':
        return { 
          ...baseReward, 
          coins: 12000,
          gems: 500,
          badge: 'season_legend',
          title: 'Legend of Domino'
        };
      
      default:
        return baseReward;
    }
  }

  static getTopRankRewards(position: number): RankReward {
    if (position === 1) {
      return {
        coins: 20000,
        gems: 1000,
        badge: 'top_1_season',
        title: 'Season Champion'
      };
    } else if (position <= 10) {
      return {
        coins: 10000,
        gems: 500,
        badge: 'top_10_season',
        title: 'Elite Player'
      };
    } else if (position <= 100) {
      return {
        coins: 5000,
        gems: 250,
        badge: 'top_100_season'
      };
    }

    return { coins: 0 };
  }

  static isPromotionMatch(currentPoints: number, targetRank: string): boolean {
    const currentRank = this.getRankFromPoints(currentPoints);
    const target = this.RANK_TIERS.find(t => t.name === targetRank);
    
    if (!target) return false;
    
    // Check if one win would promote to next rank
    const pointsAfterWin = currentPoints + this.RANK_CHANGES.win;
    return pointsAfterWin >= target.min && currentRank.name !== target.name;
  }

  static isDemotionMatch(currentPoints: number): boolean {
    const currentRank = this.getRankFromPoints(currentPoints);
    const pointsAfterLoss = currentPoints + this.RANK_CHANGES.loss;
    const newRank = this.getRankFromPoints(pointsAfterLoss);
    
    return currentRank.name !== newRank.name && currentRank.min > 0;
  }
}
