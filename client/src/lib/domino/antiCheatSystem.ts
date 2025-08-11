export interface AFKDetection {
  lastMoveTime: number;
  warningIssued: boolean;
  afkDuration: number;
}

export interface SuspiciousActivity {
  rapidMoves: number;
  impossibleMoves: number;
  timeouts: number;
  lastActionTime: number;
}

export class AntiCheatSystem {
  static readonly AFK_WARNING_TIME = 30000; // 30 seconds
  static readonly AFK_PENALTY_TIME = 60000; // 1 minute
  static readonly RAPID_MOVE_THRESHOLD = 500; // 0.5 seconds between moves
  static readonly MAX_RAPID_MOVES = 5;

  // AFK Detection
  static checkAFK(afkData: AFKDetection): {
    isAFK: boolean;
    shouldWarn: boolean;
    penalty: number;
  } {
    const now = Date.now();
    const timeSinceLastMove = now - afkData.lastMoveTime;

    // Issue warning at 30 seconds
    const shouldWarn = timeSinceLastMove > this.AFK_WARNING_TIME && !afkData.warningIssued;
    
    // Apply penalty at 1 minute
    const isAFK = timeSinceLastMove > this.AFK_PENALTY_TIME;
    const penalty = isAFK ? -50 : 0;

    return {
      isAFK,
      shouldWarn,
      penalty
    };
  }

  // Detect suspicious rapid moves
  static detectRapidMoves(activity: SuspiciousActivity): {
    isSuspicious: boolean;
    penalty: number;
    reason: string;
  } {
    const now = Date.now();
    const timeBetweenMoves = now - activity.lastActionTime;

    let isSuspicious = false;
    let penalty = 0;
    let reason = '';

    // Check for rapid moves (bot-like behavior)
    if (timeBetweenMoves < this.RAPID_MOVE_THRESHOLD) {
      activity.rapidMoves++;
      
      if (activity.rapidMoves >= this.MAX_RAPID_MOVES) {
        isSuspicious = true;
        penalty = -25;
        reason = 'Suspected bot behavior: Too many rapid moves';
      }
    } else {
      // Reset rapid move counter if normal pace
      activity.rapidMoves = Math.max(0, activity.rapidMoves - 1);
    }

    return {
      isSuspicious,
      penalty,
      reason
    };
  }

  // Validate move legitimacy
  static validateMove(
    tileToPlay: { leftPips: number; rightPips: number },
    boardState: { leftEnd: number; rightEnd: number },
    playerHand: { leftPips: number; rightPips: number }[]
  ): {
    isValid: boolean;
    reason?: string;
  } {
    // Check if player actually has this tile
    const hasTile = playerHand.some(tile => 
      (tile.leftPips === tileToPlay.leftPips && tile.rightPips === tileToPlay.rightPips) ||
      (tile.leftPips === tileToPlay.rightPips && tile.rightPips === tileToPlay.leftPips)
    );

    if (!hasTile) {
      return {
        isValid: false,
        reason: 'Player does not have this tile'
      };
    }

    // Check if tile can be placed on board
    const canPlaceLeft = tileToPlay.leftPips === boardState.leftEnd || tileToPlay.rightPips === boardState.leftEnd;
    const canPlaceRight = tileToPlay.leftPips === boardState.rightEnd || tileToPlay.rightPips === boardState.rightEnd;

    if (!canPlaceLeft && !canPlaceRight) {
      return {
        isValid: false,
        reason: 'Tile cannot be placed on current board state'
      };
    }

    return { isValid: true };
  }

  // Calculate final XP with anti-cheat penalties
  static calculateFinalXP(
    baseXP: number,
    penalties: {
      afkPenalty?: number;
      rapidMovePenalty?: number;
      cheatingPenalty?: number;
    }
  ): {
    finalXP: number;
    penalties: string[];
  } {
    let finalXP = baseXP;
    const penaltyReasons: string[] = [];

    if (penalties.afkPenalty) {
      finalXP += penalties.afkPenalty;
      penaltyReasons.push(`AFK Penalty: ${penalties.afkPenalty} XP`);
    }

    if (penalties.rapidMovePenalty) {
      finalXP += penalties.rapidMovePenalty;
      penaltyReasons.push(`Rapid Move Penalty: ${penalties.rapidMovePenalty} XP`);
    }

    if (penalties.cheatingPenalty) {
      finalXP += penalties.cheatingPenalty;
      penaltyReasons.push(`Cheating Penalty: ${penalties.cheatingPenalty} XP`);
    }

    // Ensure XP doesn't go below 0
    finalXP = Math.max(0, finalXP);

    return {
      finalXP,
      penalties: penaltyReasons
    };
  }

  // Create activity tracker
  static createActivityTracker(): SuspiciousActivity {
    return {
      rapidMoves: 0,
      impossibleMoves: 0,
      timeouts: 0,
      lastActionTime: Date.now()
    };
  }

  // Create AFK tracker
  static createAFKTracker(): AFKDetection {
    return {
      lastMoveTime: Date.now(),
      warningIssued: false,
      afkDuration: 0
    };
  }

  // Reset trackers for new game
  static resetTrackers(): {
    afk: AFKDetection;
    activity: SuspiciousActivity;
  } {
    return {
      afk: this.createAFKTracker(),
      activity: this.createActivityTracker()
    };
  }
}