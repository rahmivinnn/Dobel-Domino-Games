import { pgTable, text, serial, integer, boolean, timestamp, jsonb, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Player profiles table
export const playerProfiles = pgTable("player_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  level: integer("level").default(1).notNull(),
  xp: integer("xp").default(0).notNull(),
  rank: varchar("rank", { length: 20 }).default("Bronze").notNull(),
  rankPoints: integer("rank_points").default(0).notNull(),
  coins: integer("coins").default(1000).notNull(),
  gems: integer("gems").default(50).notNull(),
  avatar: varchar("avatar", { length: 100 }).default("default").notNull(),
  background: varchar("background", { length: 100 }).default("default").notNull(),
  cardSkin: varchar("card_skin", { length: 100 }).default("default").notNull(),
  dailyLoginStreak: integer("daily_login_streak").default(0).notNull(),
  lastLoginDate: varchar("last_login_date", { length: 50 }),
  totalGamesPlayed: integer("total_games_played").default(0).notNull(),
  totalWins: integer("total_wins").default(0).notNull(),
  totalLosses: integer("total_losses").default(0).notNull(),
  seasonalRank: varchar("seasonal_rank", { length: 20 }).default("Bronze").notNull(),
  achievements: jsonb("achievements").default([]),
  isPremiumMember: boolean("is_premium_member").default(false).notNull(),
  premiumExpiry: varchar("premium_expiry", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Game sessions table
export const gameSessions = pgTable("game_sessions", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").references(() => playerProfiles.id).notNull(),
  gameMode: varchar("game_mode", { length: 20 }).notNull(), // 'casual' or 'ranked'
  opponentType: varchar("opponent_type", { length: 20 }).default("ai").notNull(),
  opponentId: integer("opponent_id"),
  winner: varchar("winner", { length: 20 }), // 'player', 'opponent', 'draw'
  playerScore: integer("player_score").default(0).notNull(),
  opponentScore: integer("opponent_score").default(0).notNull(),
  xpEarned: integer("xp_earned").default(0).notNull(),
  rankPointsEarned: integer("rank_points_earned").default(0).notNull(),
  coinsEarned: integer("coins_earned").default(0).notNull(),
  gemsEarned: integer("gems_earned").default(0).notNull(),
  gameData: jsonb("game_data"), // Store game state, moves, etc.
  startTime: timestamp("start_time").defaultNow().notNull(),
  endTime: timestamp("end_time"),
  duration: integer("duration"), // in seconds
});

// Daily rewards table
export const dailyRewards = pgTable("daily_rewards", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").references(() => playerProfiles.id).notNull(),
  day: integer("day").notNull(), // 1-7
  rewardType: varchar("reward_type", { length: 20 }).notNull(), // 'coins', 'gems', 'xp', 'item'
  rewardAmount: integer("reward_amount").notNull(),
  rewardItem: varchar("reward_item", { length: 100 }),
  claimed: boolean("claimed").default(false).notNull(),
  claimedAt: timestamp("claimed_at"),
  weekStartDate: varchar("week_start_date", { length: 50 }).notNull(),
});

// Leaderboard entries table
export const leaderboardEntries = pgTable("leaderboard_entries", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").references(() => playerProfiles.id).notNull(),
  season: varchar("season", { length: 50 }).notNull(),
  rank: varchar("rank", { length: 20 }).notNull(),
  rankPoints: integer("rank_points").notNull(),
  position: integer("position").notNull(),
  totalGames: integer("total_games").notNull(),
  wins: integer("wins").notNull(),
  winRate: integer("win_rate").notNull(), // percentage
  lastUpdated: timestamp("last_updated").defaultNow().notNull(),
});

// Transactions table for currency tracking
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").references(() => playerProfiles.id).notNull(),
  transactionType: varchar("transaction_type", { length: 20 }).notNull(), // 'earn', 'spend'
  currency: varchar("currency", { length: 10 }).notNull(), // 'coins', 'gems'
  amount: integer("amount").notNull(),
  source: varchar("source", { length: 100 }).notNull(),
  description: text("description"),
  balanceBefore: integer("balance_before").notNull(),
  balanceAfter: integer("balance_after").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Store purchases table
export const storePurchases = pgTable("store_purchases", {
  id: serial("id").primaryKey(),
  playerId: integer("player_id").references(() => playerProfiles.id).notNull(),
  itemId: varchar("item_id", { length: 100 }).notNull(),
  itemName: varchar("item_name", { length: 200 }).notNull(),
  itemCategory: varchar("item_category", { length: 50 }).notNull(),
  price: integer("price").notNull(),
  currency: varchar("currency", { length: 10 }).notNull(),
  purchasedAt: timestamp("purchased_at").defaultNow().notNull(),
});

// Tournament entries table
export const tournamentEntries = pgTable("tournament_entries", {
  id: serial("id").primaryKey(),
  tournamentId: varchar("tournament_id", { length: 100 }).notNull(),
  playerId: integer("player_id").references(() => playerProfiles.id).notNull(),
  entryFee: integer("entry_fee").notNull(),
  currency: varchar("currency", { length: 10 }).notNull(),
  status: varchar("status", { length: 20 }).default("registered").notNull(),
  finalPosition: integer("final_position"),
  prizeAmount: integer("prize_amount").default(0).notNull(),
  prizeCurrency: varchar("prize_currency", { length: 10 }),
  registeredAt: timestamp("registered_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

// Create schemas for validation
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertPlayerProfileSchema = createInsertSchema(playerProfiles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertGameSessionSchema = createInsertSchema(gameSessions).omit({
  id: true,
  startTime: true,
});

export const insertDailyRewardSchema = createInsertSchema(dailyRewards).omit({
  id: true,
  claimedAt: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type PlayerProfile = typeof playerProfiles.$inferSelect;
export type InsertPlayerProfile = z.infer<typeof insertPlayerProfileSchema>;
export type GameSession = typeof gameSessions.$inferSelect;
export type InsertGameSession = z.infer<typeof insertGameSessionSchema>;
export type DailyReward = typeof dailyRewards.$inferSelect;
export type InsertDailyReward = z.infer<typeof insertDailyRewardSchema>;
export type LeaderboardEntry = typeof leaderboardEntries.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type StorePurchase = typeof storePurchases.$inferSelect;
export type TournamentEntry = typeof tournamentEntries.$inferSelect;
