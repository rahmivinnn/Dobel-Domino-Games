import { create } from "zustand";

export type GameState = 'menu' | 'playing' | 'paused' | 'ended' | 'store' | 'leaderboard' | 'rewards';
export type GameMode = 'casual' | 'ranked';

export interface DominoTileData {
  id: string;
  leftPips: number;
  rightPips: number;
  position: [number, number, number];
  rotation: [number, number, number];
  isSelected: boolean;
  isPlaced: boolean;
  isPlayable: boolean;
}

export interface GameSession {
  mode: GameMode;
  startTime: number;
  currentTurn: 'player' | 'ai';
  playerTiles: DominoTileData[];
  aiTiles: DominoTileData[];
  boardTiles: DominoTileData[];
  gameEnded: boolean;
  winner: 'player' | 'ai' | 'draw' | null;
  score: {
    player: number;
    ai: number;
  };
}

interface DominoGameState {
  gameState: GameState;
  gameMode: GameMode;
  currentSession: GameSession | null;
  currentGame: { gameMode: GameMode; startTime: Date } | null;
  selectedTile: string | null;
  hoveredTile: string | null;
  
  // Game actions
  setGameState: (state: GameState) => void;
  setGameMode: (mode: GameMode) => void;
  startGame: (mode: GameMode) => void;
  startNewGame: (mode: GameMode) => void;
  endGame: (winner?: string, playerScore?: number, aiScore?: number) => void;
  selectTile: (tileId: string) => void;
  placeTile: (tileId: string, position: [number, number, number]) => void;
  nextTurn: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  resetGame: () => void;
}

// Generate a standard domino set (0-0 to 6-6)
function generateDominoSet(): DominoTileData[] {
  const tiles: DominoTileData[] = [];
  let id = 0;
  
  for (let i = 0; i <= 6; i++) {
    for (let j = i; j <= 6; j++) {
      tiles.push({
        id: `tile_${id++}`,
        leftPips: i,
        rightPips: j,
        position: [0, 0, 0],
        rotation: [0, 0, 0],
        isSelected: false,
        isPlaced: false,
        isPlayable: false
      });
    }
  }
  
  return tiles;
}

// Shuffle array function
function shuffle<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export const useDominoGame = create<DominoGameState>((set, get) => ({
  gameState: 'menu',
  gameMode: 'casual',
  currentSession: null,
  currentGame: null,
  selectedTile: null,
  hoveredTile: null,

  setGameState: (state: GameState) => {
    set({ gameState: state });
  },

  setGameMode: (mode: GameMode) => {
    set({ gameMode: mode });
  },

  startGame: (mode: GameMode) => {
    set({ 
      gameState: 'playing',
      gameMode: mode,
      currentGame: { 
        gameMode: mode, 
        startTime: new Date() 
      }
    });
  },

  startNewGame: (mode: GameMode) => {
    const allTiles = generateDominoSet();
    const shuffledTiles = shuffle(allTiles);
    
    set({
      gameState: 'playing',
      gameMode: mode,
      currentGame: { gameMode: mode, startTime: new Date() }
    });
    
    // Deal 7 tiles to each player
    const playerTiles = shuffledTiles.slice(0, 7).map((tile, index) => ({
      ...tile,
      position: [index * 2 - 6, 0, 8] as [number, number, number],
      isPlayable: true
    }));
    
    const aiTiles = shuffledTiles.slice(7, 14).map((tile, index) => ({
      ...tile,
      position: [index * 2 - 6, 0, -8] as [number, number, number],
      isPlayable: true
    }));

    // Find highest double to start
    const doubles = playerTiles.concat(aiTiles).filter(tile => 
      tile.leftPips === tile.rightPips
    ).sort((a, b) => b.leftPips - a.leftPips);
    
    let firstPlayer: 'player' | 'ai' = 'player';
    if (doubles.length > 0) {
      const starterTile = doubles[0];
      firstPlayer = playerTiles.includes(starterTile) ? 'player' : 'ai';
    }

    const session: GameSession = {
      mode,
      startTime: Date.now(),
      currentTurn: firstPlayer,
      playerTiles,
      aiTiles,
      boardTiles: [],
      gameEnded: false,
      winner: null,
      score: { player: 0, ai: 0 }
    };

    set({ 
      gameState: 'playing', 
      gameMode: mode, 
      currentSession: session,
      selectedTile: null
    });
  },

  endGame: (winner?: string, playerScore?: number, aiScore?: number) => {
    const state = get();
    if (state.currentSession) {
      set({
        gameState: winner === 'menu' ? 'menu' : 'ended',
        currentGame: null,
        currentSession: {
          ...state.currentSession,
          gameEnded: true
        }
      });
    }
  },

  selectTile: (tileId: string) => {
    set({ selectedTile: tileId });
  },

  placeTile: (tileId: string, position: [number, number, number]) => {
    const state = get();
    if (!state.currentSession) return;

    const session = { ...state.currentSession };
    
    // Move tile from player hand to board
    if (session.currentTurn === 'player') {
      const tileIndex = session.playerTiles.findIndex(t => t.id === tileId);
      if (tileIndex !== -1) {
        const tile = { 
          ...session.playerTiles[tileIndex], 
          position,
          isPlaced: true,
          isSelected: false
        };
        session.boardTiles.push(tile);
        session.playerTiles.splice(tileIndex, 1);
      }
    }

    // Check win conditions
    if (session.playerTiles.length === 0) {
      session.gameEnded = true;
      session.winner = 'player';
    } else if (session.aiTiles.length === 0) {
      session.gameEnded = true;
      session.winner = 'ai';
    }

    set({ 
      currentSession: session,
      selectedTile: null
    });

    // Next turn if game not ended
    if (!session.gameEnded) {
      get().nextTurn();
    }
  },

  nextTurn: () => {
    const state = get();
    if (!state.currentSession) return;

    set({
      currentSession: {
        ...state.currentSession,
        currentTurn: state.currentSession.currentTurn === 'player' ? 'ai' : 'player'
      }
    });
  },

  pauseGame: () => {
    set({ gameState: 'paused' });
  },

  resumeGame: () => {
    set({ gameState: 'playing' });
  },

  resetGame: () => {
    set({
      gameState: 'menu',
      currentSession: null,
      selectedTile: null,
      hoveredTile: null
    });
  }
}));
