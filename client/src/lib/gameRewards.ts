// Game Rewards System - Mengikuti dokumen XP & Ranked System

export interface GameReward {
  xp: number;
  coins: number;
  gems: number;
  rankPoints?: number;
  bonusMessage?: string;
}

export interface GameResult {
  mode: 'casual' | 'ranked' | 'tournament' | 'training';
  outcome: 'win' | 'lose' | 'draw';
  isMVP?: boolean;
  isFirstWin?: boolean;
  streak?: number;
}

export const calculateGameReward = (result: GameResult): GameReward => {
  const { mode, outcome, isMVP = false, isFirstWin = false, streak = 0 } = result;
  
  let reward: GameReward = {
    xp: 0,
    coins: 0,
    gems: 0,
    rankPoints: 0
  };

  switch (mode) {
    case 'casual':
      // XP Mode - Sistem seperti di dokumen
      if (outcome === 'win') {
        reward.xp = 100;
        reward.coins = 50; // Koin untuk menang
        if (isMVP) {
          reward.xp += 50; // MVP bonus +50 XP
          reward.bonusMessage = "MVP Bonus! +50 XP tambahan";
        }
        if (isFirstWin) {
          reward.coins += 100; // First win bonus
          reward.bonusMessage = "First Win Bonus! +100 koin tambahan";
        }
      } else if (outcome === 'lose') {
        reward.xp = 30; // Partisipasi XP
        reward.coins = 10; // Koin kecil untuk partisipasi
      } else {
        reward.xp = 50; // Draw
        reward.coins = 25;
      }
      break;

    case 'ranked':
      // Ranked Mode - Kompetitif dengan sistem point
      if (outcome === 'win') {
        reward.xp = 80;
        reward.coins = 75;
        reward.rankPoints = 25; // +25 rank points
        if (isMVP) {
          reward.xp += 50; // MVP bonus
          reward.rankPoints += 10; // MVP rank bonus
          reward.bonusMessage = "MVP Ranked! +10 rank points bonus";
        }
      } else if (outcome === 'lose') {
        reward.xp = 20;
        reward.coins = 15;
        reward.rankPoints = -15; // -15 rank points (tidak bisa minus di Bronze)
      } else {
        reward.xp = 40;
        reward.coins = 30;
        reward.rankPoints = 5; // Draw dapat sedikit point
      }
      break;

    case 'tournament':
      // Tournament Mode - Hadiah lebih besar
      if (outcome === 'win') {
        reward.xp = 150;
        reward.coins = 200;
        reward.gems = 5; // Permata untuk tournament
        if (isMVP) {
          reward.gems += 3; // MVP bonus permata
          reward.bonusMessage = "MVP Tournament! +3 permata bonus";
        }
        // Tournament streak bonus
        if (streak && streak > 1) {
          reward.gems += Math.min(streak, 10); // Max 10 gems streak
          reward.bonusMessage = `Win Streak ${streak}! +${Math.min(streak, 10)} permata`;
        }
      } else if (outcome === 'lose') {
        reward.xp = 50;
        reward.coins = 50; // Tournament participation
        reward.gems = 1; // Participation gem
      } else {
        reward.xp = 75;
        reward.coins = 100;
        reward.gems = 2;
      }
      break;

    case 'training':
      // Training Mode - 50% XP dari casual (sesuai dokumen)
      if (outcome === 'win') {
        reward.xp = 50; // 50% dari casual (100 * 0.5)
        reward.coins = 25; // 50% dari casual
        if (isMVP) {
          reward.xp += 25; // 50% dari MVP bonus
          reward.bonusMessage = "Training MVP! +25 XP";
        }
      } else if (outcome === 'lose') {
        reward.xp = 15; // 50% dari casual lose
        reward.coins = 5;
      } else {
        reward.xp = 25;
        reward.coins = 12;
      }
      break;
  }

  return reward;
};

// Daily Login Rewards sesuai dokumen
export const getDailyLoginReward = (streak: number): { coins: number; gems: number; message: string } => {
  const baseCoins = 100;
  const streakBonus = Math.min(streak * 50, 500); // Max 500 bonus
  const totalCoins = baseCoins + streakBonus;
  
  // Setiap 7 hari dapat permata (sesuai dokumen)
  const gems = streak % 7 === 0 ? 10 : 0;
  
  let message = `Login harian: +${totalCoins} koin`;
  if (gems > 0) {
    message += `, +${gems} permata (7 hari berturut-turut!)`;
  }
  if (streak > 1) {
    message += ` (Streak: ${streak} hari)`;
  }
  
  return { coins: totalCoins, gems, message };
};

// Entry fees untuk tournament dan ranked
export const getGameEntryCost = (mode: string): { coins?: number; gems?: number } => {
  switch (mode) {
    case 'casual':
    case 'training':
      return {}; // Gratis
    case 'ranked':
      return { coins: 100 }; // Entry fee koin
    case 'tournament':
      return { coins: 500 }; // Tournament entry fee
    default:
      return {};
  }
};

// Premium tournament entry (elite)
export const getPremiumTournamentCost = (): { gems: number } => {
  return { gems: 50 }; // Elite tournament dengan permata
};

// XP Booster cost
export const getXPBoosterCost = (duration: 'hour' | 'day' | 'week'): { gems: number; multiplier: number; durationMs: number } => {
  switch (duration) {
    case 'hour':
      return { gems: 5, multiplier: 2, durationMs: 3600000 }; // 1 hour
    case 'day':
      return { gems: 20, multiplier: 2, durationMs: 86400000 }; // 24 hours
    case 'week':
      return { gems: 100, multiplier: 2, durationMs: 604800000 }; // 7 days
    default:
      return { gems: 5, multiplier: 2, durationMs: 3600000 };
  }
};

// E-Member Card cost (sesuai dokumen)
export const getEMemberCardCost = (): { gems: number; benefits: string[] } => {
  return {
    gems: 200,
    benefits: [
      'Akses ke turnamen elite',
      'Undangan pertandingan offline',
      'Kualifikasi event eksklusif',
      'Badge premium',
      'Priority matchmaking'
    ]
  };
};

// Convert currencies (sesuai rasio di dokumen)
export const getCurrencyConversion = () => {
  return {
    gemsToCoins: 100, // 1 permata = 100 koin
    coinsToGems: 200, // 200 koin = 1 permata
  };
};