import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { storage } from "./storage";
import { startCasualMatchmaking, submitCasualResult, getCasualHistory, getCasualLeaderboard } from "./api/casual-mode";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Player profile routes
  app.get("/api/player/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const profile = await storage.getPlayerProfile(userId);
      
      if (!profile) {
        return res.status(404).json({ error: "Player profile not found" });
      }
      
      res.json(profile);
    } catch (error) {
      console.error("Error fetching player profile:", error);
      res.status(500).json({ error: "Failed to fetch player profile" });
    }
  });

  app.post("/api/player", async (req, res) => {
    try {
      const profileData = req.body;
      const profile = await storage.createPlayerProfile(profileData);
      res.status(201).json(profile);
    } catch (error) {
      console.error("Error creating player profile:", error);
      res.status(500).json({ error: "Failed to create player profile" });
    }
  });

  app.put("/api/player/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const updates = req.body;
      const profile = await storage.updatePlayerProfile(userId, updates);
      res.json(profile);
    } catch (error) {
      console.error("Error updating player profile:", error);
      res.status(500).json({ error: "Failed to update player profile" });
    }
  });

  // Game session routes
  app.post("/api/game-session", async (req, res) => {
    try {
      const sessionData = req.body;
      const session = await storage.createGameSession(sessionData);
      res.status(201).json(session);
    } catch (error) {
      console.error("Error creating game session:", error);
      res.status(500).json({ error: "Failed to create game session" });
    }
  });

  app.put("/api/game-session/:sessionId", async (req, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      const updates = req.body;
      const session = await storage.updateGameSession(sessionId, updates);
      res.json(session);
    } catch (error) {
      console.error("Error updating game session:", error);
      res.status(500).json({ error: "Failed to update game session" });
    }
  });

  app.get("/api/game-session/player/:playerId", async (req, res) => {
    try {
      const playerId = parseInt(req.params.playerId);
      const limit = parseInt(req.query.limit as string) || 10;
      const sessions = await storage.getPlayerGameSessions(playerId, limit);
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching game sessions:", error);
      res.status(500).json({ error: "Failed to fetch game sessions" });
    }
  });

  // Daily rewards routes
  app.get("/api/daily-rewards/:playerId", async (req, res) => {
    try {
      const playerId = parseInt(req.params.playerId);
      const weekStart = req.query.weekStart as string;
      const rewards = await storage.getDailyRewards(playerId, weekStart);
      res.json(rewards);
    } catch (error) {
      console.error("Error fetching daily rewards:", error);
      res.status(500).json({ error: "Failed to fetch daily rewards" });
    }
  });

  app.post("/api/daily-rewards", async (req, res) => {
    try {
      const rewardData = req.body;
      const reward = await storage.createDailyReward(rewardData);
      res.status(201).json(reward);
    } catch (error) {
      console.error("Error creating daily reward:", error);
      res.status(500).json({ error: "Failed to create daily reward" });
    }
  });

  app.put("/api/daily-rewards/:rewardId/claim", async (req, res) => {
    try {
      const rewardId = parseInt(req.params.rewardId);
      const reward = await storage.claimDailyReward(rewardId);
      res.json(reward);
    } catch (error) {
      console.error("Error claiming daily reward:", error);
      res.status(500).json({ error: "Failed to claim daily reward" });
    }
  });

  // Leaderboard routes
  app.get("/api/leaderboard", async (req, res) => {
    try {
      const season = req.query.season as string || "current";
      const rank = req.query.rank as string;
      const limit = parseInt(req.query.limit as string) || 100;
      const leaderboard = await storage.getLeaderboard(season, rank, limit);
      res.json(leaderboard);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      res.status(500).json({ error: "Failed to fetch leaderboard" });
    }
  });

  app.post("/api/leaderboard/update", async (req, res) => {
    try {
      const { playerId, season } = req.body;
      const entry = await storage.updateLeaderboardEntry(playerId, season);
      res.json(entry);
    } catch (error) {
      console.error("Error updating leaderboard:", error);
      res.status(500).json({ error: "Failed to update leaderboard" });
    }
  });

  // Transaction routes
  app.post("/api/transactions", async (req, res) => {
    try {
      const transactionData = req.body;
      const transaction = await storage.createTransaction(transactionData);
      res.status(201).json(transaction);
    } catch (error) {
      console.error("Error creating transaction:", error);
      res.status(500).json({ error: "Failed to create transaction" });
    }
  });

  app.get("/api/transactions/player/:playerId", async (req, res) => {
    try {
      const playerId = parseInt(req.params.playerId);
      const limit = parseInt(req.query.limit as string) || 50;
      const currency = req.query.currency as string;
      const transactions = await storage.getPlayerTransactions(playerId, limit, currency);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  // Store purchase routes
  app.post("/api/store/purchase", async (req, res) => {
    try {
      const purchaseData = req.body;
      const purchase = await storage.createStorePurchase(purchaseData);
      res.status(201).json(purchase);
    } catch (error) {
      console.error("Error creating store purchase:", error);
      res.status(500).json({ error: "Failed to create store purchase" });
    }
  });

  app.get("/api/store/purchases/player/:playerId", async (req, res) => {
    try {
      const playerId = parseInt(req.params.playerId);
      const purchases = await storage.getPlayerPurchases(playerId);
      res.json(purchases);
    } catch (error) {
      console.error("Error fetching store purchases:", error);
      res.status(500).json({ error: "Failed to fetch store purchases" });
    }
  });

  // Tournament routes
  app.post("/api/tournaments/entry", async (req, res) => {
    try {
      const entryData = req.body;
      const entry = await storage.createTournamentEntry(entryData);
      res.status(201).json(entry);
    } catch (error) {
      console.error("Error creating tournament entry:", error);
      res.status(500).json({ error: "Failed to create tournament entry" });
    }
  });

  app.get("/api/tournaments/player/:playerId", async (req, res) => {
    try {
      const playerId = parseInt(req.params.playerId);
      const entries = await storage.getPlayerTournamentEntries(playerId);
      res.json(entries);
    } catch (error) {
      console.error("Error fetching tournament entries:", error);
      res.status(500).json({ error: "Failed to fetch tournament entries" });
    }
  });

  // Statistics routes
  app.get("/api/stats/player/:playerId", async (req, res) => {
    try {
      const playerId = parseInt(req.params.playerId);
      const stats = await storage.getPlayerStats(playerId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching player stats:", error);
      res.status(500).json({ error: "Failed to fetch player stats" });
    }
  });

  app.get("/api/stats/global", async (req, res) => {
    try {
      const stats = await storage.getGlobalStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching global stats:", error);
      res.status(500).json({ error: "Failed to fetch global stats" });
    }
  });

  // User authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: "Username already taken" });
      }
      
      // Create user and profile
      const user = await storage.createUser({ username, password });
      const profile = await storage.createPlayerProfile({ userId: user.id });
      
      res.status(201).json({ user, profile });
    } catch (error) {
      console.error("Error registering user:", error);
      res.status(500).json({ error: "Failed to register user" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      const user = await storage.getUserByUsername(username);
      if (!user || user.password !== password) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      
      const profile = await storage.getPlayerProfileByUserId(user.id);
      res.json({ user, profile });
    } catch (error) {
      console.error("Error logging in user:", error);
      res.status(500).json({ error: "Failed to log in user" });
    }
  });

  // Casual Mode API Routes
  app.post("/api/casual/matchmaking", startCasualMatchmaking);
  app.post("/api/casual/submit-result", submitCasualResult);
  app.get("/api/casual/history/:playerId", getCasualHistory);
  app.get("/api/casual/leaderboard", getCasualLeaderboard);

  const httpServer = createServer(app);

  return httpServer;
}
