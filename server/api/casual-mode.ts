import { Request, Response } from 'express';

// Types for casual mode
interface CasualMatchResult {
  playerId: string;
  opponentId: string;
  playerScore: number;
  opponentScore: number;
  winner: 'player' | 'opponent' | 'draw';
  gameMode: 'casual';
  xpEarned: number;
  xpBreakdown: {
    base: number;
    mvp?: number;
    bonus?: number;
    penalty?: number;
  };
  gameDuration: number;
  isMVP: boolean;
  penalties?: string[];
}

interface MatchHistory {
  matchId: string;
  playerId: string;
  opponentName: string;
  result: CasualMatchResult;
  timestamp: number;
}

// Casual Mode API Endpoints

// Start casual matchmaking
export const startCasualMatchmaking = async (req: Request, res: Response) => {
  try {
    const { playerId } = req.body;
    
    if (!playerId) {
      return res.status(400).json({ 
        error: 'Player ID required',
        message: 'ID pemain diperlukan untuk memulai matchmaking'
      });
    }

    // Simulate matchmaking process
    const estimatedWaitTime = Math.random() * 3000 + 1000; // 1-4 seconds
    
    // Find opponent (simplified - in real app would use proper matchmaking)
    const opponents = [
      'Budi_Jakarta',
      'Siti_Bandung', 
      'Ahmad_Surabaya',
      'Dewi_Medan',
      'Rudi_Bali'
    ];
    
    const randomOpponent = opponents[Math.floor(Math.random() * opponents.length)];
    
    setTimeout(() => {
      res.json({
        success: true,
        matchFound: true,
        estimatedWaitTime,
        opponent: {
          id: `opponent_${Date.now()}`,
          name: randomOpponent,
          level: Math.floor(Math.random() * 20) + 1,
          avatar: 'default'
        },
        gameSession: {
          id: `casual_${Date.now()}`,
          mode: 'casual',
          server: 'Indonesia-Jakarta',
          startTime: Date.now()
        },
        message: 'Lawan ditemukan! Memulai permainan...'
      });
    }, 500); // Small delay to simulate server processing

  } catch (error) {
    console.error('Casual matchmaking error:', error);
    res.status(500).json({ 
      error: 'Matchmaking failed',
      message: 'Gagal mencari lawan. Silakan coba lagi.'
    });
  }
};

// Submit casual match result
export const submitCasualResult = async (req: Request, res: Response) => {
  try {
    const { 
      playerId, 
      opponentId,
      playerScore,
      opponentScore,
      gameDuration,
      moveHistory,
      penalties 
    } = req.body;

    // Validate input
    if (!playerId || !opponentId || playerScore === undefined || opponentScore === undefined) {
      return res.status(400).json({ 
        error: 'Invalid match data',
        message: 'Data pertandingan tidak lengkap'
      });
    }

    // Determine winner
    let winner: 'player' | 'opponent' | 'draw';
    if (playerScore > opponentScore) {
      winner = 'player';
    } else if (opponentScore > playerScore) {
      winner = 'opponent';
    } else {
      winner = 'draw';
    }

    // Calculate XP
    const isMVP = winner === 'player' && (playerScore >= opponentScore + 10);
    let baseXP = winner === 'player' ? 100 : 30;
    let mvpXP = isMVP ? 50 : 0;
    let bonusXP = 0;
    let penaltyXP = 0;

    // Apply penalties if any
    if (penalties && penalties.length > 0) {
      penalties.forEach((penalty: string) => {
        if (penalty.includes('AFK')) penaltyXP -= 50;
        if (penalty.includes('Rapid')) penaltyXP -= 25;
      });
    }

    // Bonus for good game (long duration = strategic play)
    if (gameDuration > 300000) { // 5 minutes
      bonusXP = 10;
    }

    const totalXP = Math.max(0, baseXP + mvpXP + bonusXP + penaltyXP);

    const matchResult: CasualMatchResult = {
      playerId,
      opponentId,
      playerScore,
      opponentScore,
      winner,
      gameMode: 'casual',
      xpEarned: totalXP,
      xpBreakdown: {
        base: baseXP,
        mvp: mvpXP > 0 ? mvpXP : undefined,
        bonus: bonusXP > 0 ? bonusXP : undefined,
        penalty: penaltyXP < 0 ? penaltyXP : undefined
      },
      gameDuration,
      isMVP,
      penalties: penalties || []
    };

    // Save to match history (in real app, save to database)
    const matchHistory: MatchHistory = {
      matchId: `match_${Date.now()}`,
      playerId,
      opponentName: 'RandomOpponent',
      result: matchResult,
      timestamp: Date.now()
    };

    // TODO: Save to actual database
    console.log('Match saved:', matchHistory);

    res.json({
      success: true,
      result: matchResult,
      message: winner === 'player' ? 
        'Selamat! Anda menang!' : 
        winner === 'draw' ? 'Permainan seri!' : 'Tetap semangat!',
      rewards: {
        xp: totalXP,
        coins: winner === 'player' ? 50 : 20,
        levelUp: false // TODO: Calculate level up
      }
    });

  } catch (error) {
    console.error('Submit casual result error:', error);
    res.status(500).json({ 
      error: 'Failed to submit result',
      message: 'Gagal menyimpan hasil pertandingan'
    });
  }
};

// Get casual match history
export const getCasualHistory = async (req: Request, res: Response) => {
  try {
    const { playerId } = req.params;
    
    if (!playerId) {
      return res.status(400).json({ 
        error: 'Player ID required',
        message: 'ID pemain diperlukan'
      });
    }

    // TODO: Get from actual database
    // For now, return mock data
    const mockHistory: MatchHistory[] = [
      {
        matchId: 'match_1',
        playerId,
        opponentName: 'Budi_Jakarta',
        result: {
          playerId,
          opponentId: 'opponent_1',
          playerScore: 28,
          opponentScore: 15,
          winner: 'player',
          gameMode: 'casual',
          xpEarned: 150,
          xpBreakdown: { base: 100, mvp: 50 },
          gameDuration: 420000,
          isMVP: true
        },
        timestamp: Date.now() - 86400000 // 1 day ago
      }
    ];

    res.json({
      success: true,
      history: mockHistory,
      stats: {
        totalMatches: mockHistory.length,
        wins: mockHistory.filter(m => m.result.winner === 'player').length,
        totalXP: mockHistory.reduce((sum, m) => sum + m.result.xpEarned, 0)
      }
    });

  } catch (error) {
    console.error('Get casual history error:', error);
    res.status(500).json({ 
      error: 'Failed to get history',
      message: 'Gagal mengambil riwayat pertandingan'
    });
  }
};

// Get casual leaderboard
export const getCasualLeaderboard = async (req: Request, res: Response) => {
  try {
    // TODO: Get from actual database
    // Mock leaderboard data with Indonesian names
    const mockLeaderboard = [
      { 
        rank: 1, 
        username: 'ProDomino_ID', 
        level: 45, 
        xp: 125000, 
        wins: 890,
        winRate: 78.5,
        region: 'Jakarta'
      },
      { 
        rank: 2, 
        username: 'RajaKartu_Bali', 
        level: 42, 
        xp: 118000, 
        wins: 756,
        winRate: 82.1,
        region: 'Bali'
      },
      { 
        rank: 3, 
        username: 'Master_Surabaya', 
        level: 41, 
        xp: 115000, 
        wins: 723,
        winRate: 75.8,
        region: 'Surabaya'
      },
      { 
        rank: 4, 
        username: 'DobelDomino_Champion', 
        level: 39, 
        xp: 108000, 
        wins: 654,
        winRate: 79.2,
        region: 'Bandung'
      },
      { 
        rank: 5, 
        username: 'Garuda_Player', 
        level: 38, 
        xp: 105000, 
        wins: 612,
        winRate: 77.3,
        region: 'Medan'
      }
    ];

    res.json({
      success: true,
      leaderboard: mockLeaderboard,
      season: {
        name: 'Season Kemerdekaan',
        startDate: '2024-08-01',
        endDate: '2024-08-31',
        rewards: [
          'Avatar Garuda (Rank 1-3)',
          'Skin Batik Premium (Rank 1-10)', 
          'Background Dobel Domino (Rank 1-50)'
        ]
      },
      message: 'Leaderboard Mode Kasual Dobel Domino'
    });

  } catch (error) {
    console.error('Get casual leaderboard error:', error);
    res.status(500).json({ 
      error: 'Failed to get leaderboard',
      message: 'Gagal mengambil papan peringkat'
    });
  }
};