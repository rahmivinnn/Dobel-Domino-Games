import {
  users, playerProfiles, gameSessions, dailyRewards, leaderboardEntries,
  transactions, storePurchases, tournamentEntries,
  type User, type InsertUser, type PlayerProfile, type InsertPlayerProfile,
  type GameSession, type InsertGameSession, type DailyReward, type InsertDailyReward,
  type LeaderboardEntry, type Transaction, type InsertTransaction,
  type StorePurchase, type TournamentEntry
} from "@shared/schema";

// Enhanced storage interface with comprehensive game functionality
export interface IStorage {
  // User management
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Player profile management
  getPlayerProfile(userId: number): Promise<PlayerProfile | undefined>;
  getPlayerProfileByUserId(userId: number): Promise<PlayerProfile | undefined>;
  createPlayerProfile(profile: Partial<InsertPlayerProfile>): Promise<PlayerProfile>;
  updatePlayerProfile(userId: number, updates: Partial<PlayerProfile>): Promise<PlayerProfile>;

  // Game session management
  createGameSession(session: InsertGameSession): Promise<GameSession>;
  updateGameSession(sessionId: number, updates: Partial<GameSession>): Promise<GameSession>;
  getPlayerGameSessions(playerId: number, limit?: number): Promise<GameSession[]>;

  // Daily rewards
  getDailyRewards(playerId: number, weekStart: string): Promise<DailyReward[]>;
  createDailyReward(reward: InsertDailyReward): Promise<DailyReward>;
  claimDailyReward(rewardId: number): Promise<DailyReward>;

  // Leaderboard
  getLeaderboard(season: string, rank?: string, limit?: number): Promise<LeaderboardEntry[]>;
  updateLeaderboardEntry(playerId: number, season: string): Promise<LeaderboardEntry>;

  // Transactions
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getPlayerTransactions(playerId: number, limit?: number, currency?: string): Promise<Transaction[]>;

  // Store purchases
  createStorePurchase(purchase: Partial<StorePurchase>): Promise<StorePurchase>;
  getPlayerPurchases(playerId: number): Promise<StorePurchase[]>;

  // Tournament entries
  createTournamentEntry(entry: Partial<TournamentEntry>): Promise<TournamentEntry>;
  getPlayerTournamentEntries(playerId: number): Promise<TournamentEntry[]>;

  // Statistics
  getPlayerStats(playerId: number): Promise<any>;
  getGlobalStats(): Promise<any>;
}

// In-memory storage implementation for development
export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private playerProfiles: Map<number, PlayerProfile>;
  private gameSessions: Map<number, GameSession>;
  private dailyRewards: Map<number, DailyReward>;
  private leaderboardEntries: Map<number, LeaderboardEntry>;
  private transactions: Map<number, Transaction>;
  private storePurchases: Map<number, StorePurchase>;
  private tournamentEntries: Map<number, TournamentEntry>;
  
  private currentUserId: number;
  private currentProfileId: number;
  private currentSessionId: number;
  private currentRewardId: number;
  private currentLeaderboardId: number;
  private currentTransactionId: number;
  private currentPurchaseId: number;
  private currentTournamentId: number;

  constructor() {
    this.users = new Map();
    this.playerProfiles = new Map();
    this.gameSessions = new Map();
    this.dailyRewards = new Map();
    this.leaderboardEntries = new Map();
    this.transactions = new Map();
    this.storePurchases = new Map();
    this.tournamentEntries = new Map();
    
    this.currentUserId = 1;
    this.currentProfileId = 1;
    this.currentSessionId = 1;
    this.currentRewardId = 1;
    this.currentLeaderboardId = 1;
    this.currentTransactionId = 1;
    this.currentPurchaseId = 1;
    this.currentTournamentId = 1;
  }

  // User management
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = {
      ...insertUser,
      id,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  // Player profile management
  async getPlayerProfile(userId: number): Promise<PlayerProfile | undefined> {
    return Array.from(this.playerProfiles.values()).find(profile => profile.userId === userId);
  }

  async getPlayerProfileByUserId(userId: number): Promise<PlayerProfile | undefined> {
    return this.getPlayerProfile(userId);
  }

  async createPlayerProfile(insertProfile: Partial<InsertPlayerProfile>): Promise<PlayerProfile> {
    const id = this.currentProfileId++;
    const now = new Date();
    const profile: PlayerProfile = {
      id,
      userId: insertProfile.userId!,
      level: 1,
      xp: 0,
      rank: "Bronze",
      rankPoints: 0,
      coins: 1000,
      gems: 50,
      avatar: "default",
      background: "default",
      cardSkin: "default",
      dailyLoginStreak: 0,
      lastLoginDate: null,
      totalGamesPlayed: 0,
      totalWins: 0,
      totalLosses: 0,
      seasonalRank: "Bronze",
      achievements: [],
      isPremiumMember: false,
      premiumExpiry: null,
      createdAt: now,
      updatedAt: now,
      ...insertProfile
    };
    this.playerProfiles.set(id, profile);
    return profile;
  }

  async updatePlayerProfile(userId: number, updates: Partial<PlayerProfile>): Promise<PlayerProfile> {
    const profile = await this.getPlayerProfile(userId);
    if (!profile) {
      throw new Error("Player profile not found");
    }

    const updatedProfile: PlayerProfile = {
      ...profile,
      ...updates,
      updatedAt: new Date()
    };
    
    this.playerProfiles.set(profile.id, updatedProfile);
    return updatedProfile;
  }

  // Game session management
  async createGameSession(insertSession: InsertGameSession): Promise<GameSession> {
    const id = this.currentSessionId++;
    const session: GameSession = {
      id,
      playerId: insertSession.playerId,
      gameMode: insertSession.gameMode,
      opponentType: insertSession.opponentType || "ai",
      opponentId: insertSession.opponentId || null,
      winner: insertSession.winner || null,
      playerScore: insertSession.playerScore || 0,
      opponentScore: insertSession.opponentScore || 0,
      xpEarned: insertSession.xpEarned || 0,
      rankPointsEarned: insertSession.rankPointsEarned || 0,
      coinsEarned: insertSession.coinsEarned || 0,
      gemsEarned: insertSession.gemsEarned || 0,
      gameData: insertSession.gameData || null,
      startTime: new Date(),
      endTime: null,
      duration: null
    };
    this.gameSessions.set(id, session);
    return session;
  }

  async updateGameSession(sessionId: number, updates: Partial<GameSession>): Promise<GameSession> {
    const session = this.gameSessions.get(sessionId);
    if (!session) {
      throw new Error("Game session not found");
    }

    const updatedSession: GameSession = {
      ...session,
      ...updates
    };
    
    this.gameSessions.set(sessionId, updatedSession);
    return updatedSession;
  }

  async getPlayerGameSessions(playerId: number, limit: number = 10): Promise<GameSession[]> {
    return Array.from(this.gameSessions.values())
      .filter(session => session.playerId === playerId)
      .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
      .slice(0, limit);
  }

  // Daily rewards
  async getDailyRewards(playerId: number, weekStart: string): Promise<DailyReward[]> {
    return Array.from(this.dailyRewards.values())
      .filter(reward => reward.playerId === playerId && reward.weekStartDate === weekStart)
      .sort((a, b) => a.day - b.day);
  }

  async createDailyReward(insertReward: InsertDailyReward): Promise<DailyReward> {
    const id = this.currentRewardId++;
    const reward: DailyReward = {
      id,
      playerId: insertReward.playerId,
      day: insertReward.day,
      rewardType: insertReward.rewardType,
      rewardAmount: insertReward.rewardAmount,
      rewardItem: insertReward.rewardItem || null,
      claimed: false,
      claimedAt: null,
      weekStartDate: insertReward.weekStartDate
    };
    this.dailyRewards.set(id, reward);
    return reward;
  }

  async claimDailyReward(rewardId: number): Promise<DailyReward> {
    const reward = this.dailyRewards.get(rewardId);
    if (!reward) {
      throw new Error("Daily reward not found");
    }

    const claimedReward: DailyReward = {
      ...reward,
      claimed: true,
      claimedAt: new Date()
    };
    
    this.dailyRewards.set(rewardId, claimedReward);
    return claimedReward;
  }

  // Leaderboard
  async getLeaderboard(season: string, rank?: string, limit: number = 100): Promise<LeaderboardEntry[]> {
    let entries = Array.from(this.leaderboardEntries.values())
      .filter(entry => entry.season === season);

    if (rank) {
      entries = entries.filter(entry => entry.rank === rank);
    }

    return entries
      .sort((a, b) => b.rankPoints - a.rankPoints)
      .slice(0, limit);
  }

  async updateLeaderboardEntry(playerId: number, season: string): Promise<LeaderboardEntry> {
    const profile = await this.getPlayerProfile(playerId);
    if (!profile) {
      throw new Error("Player profile not found");
    }

    const existingEntry = Array.from(this.leaderboardEntries.values())
      .find(entry => entry.playerId === playerId && entry.season === season);

    const winRate = profile.totalGamesPlayed > 0 
      ? Math.round((profile.totalWins / profile.totalGamesPlayed) * 100) 
      : 0;

    if (existingEntry) {
      const updatedEntry: LeaderboardEntry = {
        ...existingEntry,
        rank: profile.rank,
        rankPoints: profile.rankPoints,
        totalGames: profile.totalGamesPlayed,
        wins: profile.totalWins,
        winRate,
        lastUpdated: new Date()
      };
      this.leaderboardEntries.set(existingEntry.id, updatedEntry);
      return updatedEntry;
    } else {
      const id = this.currentLeaderboardId++;
      const entry: LeaderboardEntry = {
        id,
        playerId,
        season,
        rank: profile.rank,
        rankPoints: profile.rankPoints,
        position: 0, // Will be calculated when fetching leaderboard
        totalGames: profile.totalGamesPlayed,
        wins: profile.totalWins,
        winRate,
        lastUpdated: new Date()
      };
      this.leaderboardEntries.set(id, entry);
      return entry;
    }
  }

  // Transactions
  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = this.currentTransactionId++;
    const transaction: Transaction = {
      id,
      playerId: insertTransaction.playerId,
      transactionType: insertTransaction.transactionType,
      currency: insertTransaction.currency,
      amount: insertTransaction.amount,
      source: insertTransaction.source,
      description: insertTransaction.description || null,
      balanceBefore: insertTransaction.balanceBefore,
      balanceAfter: insertTransaction.balanceAfter,
      createdAt: new Date()
    };
    this.transactions.set(id, transaction);
    return transaction;
  }

  async getPlayerTransactions(playerId: number, limit: number = 50, currency?: string): Promise<Transaction[]> {
    let playerTransactions = Array.from(this.transactions.values())
      .filter(transaction => transaction.playerId === playerId);

    if (currency) {
      playerTransactions = playerTransactions.filter(transaction => transaction.currency === currency);
    }

    return playerTransactions
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit);
  }

  // Store purchases
  async createStorePurchase(insertPurchase: Partial<StorePurchase>): Promise<StorePurchase> {
    const id = this.currentPurchaseId++;
    const purchase: StorePurchase = {
      id,
      playerId: insertPurchase.playerId!,
      itemId: insertPurchase.itemId!,
      itemName: insertPurchase.itemName!,
      itemCategory: insertPurchase.itemCategory!,
      price: insertPurchase.price!,
      currency: insertPurchase.currency!,
      purchasedAt: new Date()
    };
    this.storePurchases.set(id, purchase);
    return purchase;
  }

  async getPlayerPurchases(playerId: number): Promise<StorePurchase[]> {
    return Array.from(this.storePurchases.values())
      .filter(purchase => purchase.playerId === playerId)
      .sort((a, b) => new Date(b.purchasedAt).getTime() - new Date(a.purchasedAt).getTime());
  }

  // Tournament entries
  async createTournamentEntry(insertEntry: Partial<TournamentEntry>): Promise<TournamentEntry> {
    const id = this.currentTournamentId++;
    const entry: TournamentEntry = {
      id,
      tournamentId: insertEntry.tournamentId!,
      playerId: insertEntry.playerId!,
      entryFee: insertEntry.entryFee!,
      currency: insertEntry.currency!,
      status: "registered",
      finalPosition: null,
      prizeAmount: 0,
      prizeCurrency: null,
      registeredAt: new Date(),
      completedAt: null,
      ...insertEntry
    };
    this.tournamentEntries.set(id, entry);
    return entry;
  }

  async getPlayerTournamentEntries(playerId: number): Promise<TournamentEntry[]> {
    return Array.from(this.tournamentEntries.values())
      .filter(entry => entry.playerId === playerId)
      .sort((a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime());
  }

  // Statistics
  async getPlayerStats(playerId: number): Promise<any> {
    const profile = await this.getPlayerProfile(playerId);
    if (!profile) {
      throw new Error("Player profile not found");
    }

    const sessions = await this.getPlayerGameSessions(playerId, 100);
    const recentTransactions = await this.getPlayerTransactions(playerId, 10);
    
    return {
      profile,
      recentSessions: sessions.slice(0, 5),
      totalSessions: sessions.length,
      recentTransactions,
      winRate: profile.totalGamesPlayed > 0 
        ? Math.round((profile.totalWins / profile.totalGamesPlayed) * 100) 
        : 0,
      averageSessionDuration: sessions.length > 0 
        ? sessions.reduce((sum, session) => sum + (session.duration || 0), 0) / sessions.length
        : 0
    };
  }

  async getGlobalStats(): Promise<any> {
    const totalUsers = this.users.size;
    const totalProfiles = this.playerProfiles.size;
    const totalSessions = this.gameSessions.size;
    const totalTransactions = this.transactions.size;
    
    const allProfiles = Array.from(this.playerProfiles.values());
    const totalCoins = allProfiles.reduce((sum, profile) => sum + profile.coins, 0);
    const totalGems = allProfiles.reduce((sum, profile) => sum + profile.gems, 0);
    const averageLevel = allProfiles.length > 0 
      ? allProfiles.reduce((sum, profile) => sum + profile.level, 0) / allProfiles.length 
      : 0;

    return {
      totalUsers,
      totalProfiles,
      totalSessions,
      totalTransactions,
      totalCoins,
      totalGems,
      averageLevel: Math.round(averageLevel * 10) / 10,
      topPlayers: allProfiles
        .sort((a, b) => b.rankPoints - a.rankPoints)
        .slice(0, 10)
        .map(profile => ({
          username: this.users.get(profile.userId)?.username,
          level: profile.level,
          rank: profile.rank,
          rankPoints: profile.rankPoints
        }))
    };
  }
}

export const storage = new MemStorage();
