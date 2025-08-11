import { create } from 'zustand';
import { AntiCheatSystem, AFKDetection, SuspiciousActivity } from '../domino/antiCheatSystem';

export interface CasualGameState {
  // Game session
  isPlaying: boolean;
  gameId: string | null;
  opponent: {
    id: string;
    name: string;
    level: number;
  } | null;
  
  // Indonesian matchmaking
  isSearching: boolean;
  estimatedWaitTime: number;
  serverRegion: string;
  
  // Anti-cheat tracking
  afkTracker: AFKDetection;
  activityTracker: SuspiciousActivity;
  penalties: string[];
  
  // Game data
  gameStartTime: number;
  lastMoveTime: number;
  playerScore: number;
  opponentScore: number;
  
  // Indonesian theme
  backgroundTheme: 'batik' | 'wayang' | 'nusantara';
  language: 'id' | 'en';
}

interface CasualGameActions {
  // Matchmaking
  startMatchmaking: () => Promise<void>;
  cancelMatchmaking: () => void;
  
  // Game flow
  startGame: (opponent: any) => void;
  endGame: (result: any) => void;
  makeMove: () => void;
  
  // Anti-cheat
  checkAFK: () => void;
  reportSuspiciousActivity: (activity: string) => void;
  
  // Theme
  setTheme: (theme: 'batik' | 'wayang' | 'nusantara') => void;
  setLanguage: (lang: 'id' | 'en') => void;
  
  // Reset
  reset: () => void;
}

type CasualGameStore = CasualGameState & CasualGameActions;

const initialState: CasualGameState = {
  isPlaying: false,
  gameId: null,
  opponent: null,
  isSearching: false,
  estimatedWaitTime: 0,
  serverRegion: 'Indonesia-Jakarta',
  afkTracker: AntiCheatSystem.createAFKTracker(),
  activityTracker: AntiCheatSystem.createActivityTracker(),
  penalties: [],
  gameStartTime: 0,
  lastMoveTime: 0,
  playerScore: 0,
  opponentScore: 0,
  backgroundTheme: 'batik',
  language: 'id'
};

export const useCasualGame = create<CasualGameStore>((set, get) => ({
  ...initialState,
  
  startMatchmaking: async () => {
    set({ isSearching: true, estimatedWaitTime: Math.random() * 3000 + 1000 });
    
    try {
      // Simulate Indonesian matchmaking
      const response = await fetch('/api/casual/matchmaking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          playerId: 'current_player',
          region: 'Indonesia',
          preferredLanguage: get().language
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        
        setTimeout(() => {
          set({ 
            isSearching: false,
            opponent: data.opponent 
          });
          get().startGame(data.opponent);
        }, get().estimatedWaitTime);
      }
    } catch (error) {
      console.error('Matchmaking failed:', error);
      set({ isSearching: false });
    }
  },
  
  cancelMatchmaking: () => {
    set({ isSearching: false, estimatedWaitTime: 0 });
  },
  
  startGame: (opponent) => {
    const trackers = AntiCheatSystem.resetTrackers();
    const now = Date.now();
    
    set({
      isPlaying: true,
      gameId: `casual_${now}`,
      opponent,
      gameStartTime: now,
      lastMoveTime: now,
      afkTracker: trackers.afk,
      activityTracker: trackers.activity,
      penalties: [],
      playerScore: 0,
      opponentScore: 0
    });
  },
  
  endGame: async (result) => {
    const state = get();
    
    // Calculate final XP with penalties
    const finalXPResult = AntiCheatSystem.calculateFinalXP(
      result.baseXP,
      {
        afkPenalty: state.penalties.includes('AFK') ? -50 : undefined,
        rapidMovePenalty: state.penalties.includes('Rapid') ? -25 : undefined
      }
    );
    
    // Submit result to backend
    try {
      await fetch('/api/casual/submit-result', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameId: state.gameId,
          playerId: 'current_player',
          opponentId: state.opponent?.id,
          playerScore: state.playerScore,
          opponentScore: state.opponentScore,
          gameDuration: Date.now() - state.gameStartTime,
          penalties: state.penalties,
          xpEarned: finalXPResult.finalXP
        })
      });
    } catch (error) {
      console.error('Failed to submit result:', error);
    }
    
    set({
      isPlaying: false,
      gameId: null,
      opponent: null
    });
  },
  
  makeMove: () => {
    const now = Date.now();
    const state = get();
    
    // Update move time
    set({ lastMoveTime: now });
    
    // Check for rapid moves
    const rapidCheck = AntiCheatSystem.detectRapidMoves(state.activityTracker);
    if (rapidCheck.isSuspicious) {
      get().reportSuspiciousActivity('Rapid moves detected');
    }
    
    // Update activity tracker
    set({
      activityTracker: {
        ...state.activityTracker,
        lastActionTime: now
      }
    });
  },
  
  checkAFK: () => {
    const state = get();
    const afkCheck = AntiCheatSystem.checkAFK(state.afkTracker);
    
    if (afkCheck.shouldWarn) {
      set({
        afkTracker: { ...state.afkTracker, warningIssued: true }
      });
    }
    
    if (afkCheck.isAFK) {
      get().reportSuspiciousActivity('AFK detected');
    }
  },
  
  reportSuspiciousActivity: (activity) => {
    set(state => ({
      penalties: [...state.penalties, activity]
    }));
  },
  
  setTheme: (theme) => {
    set({ backgroundTheme: theme });
  },
  
  setLanguage: (lang) => {
    set({ language: lang });
  },
  
  reset: () => {
    set(initialState);
  }
}));