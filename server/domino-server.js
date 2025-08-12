import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';

const app = express();
app.use(cors());
app.use(express.static('public'));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const PORT = process.env.PORT || 3001; // Different port from main server

// -------------------- Player Data --------------------
const players = {}; // id -> {name, xp, level, rankPoints, rankTier, coins, gems, gamesPlayed, wins, losses, dailyStreak, lastLogin}
const leaderboards = { ranked: [] }; // top 100 by rankPoints
const seasonDuration = 30 * 24 * 60 * 60 * 1000; // 30 days
let seasonEnd = Date.now() + seasonDuration;

// Reward System - based on PDF specifications
const REWARDS = {
  XP: {
    WIN: { casual: 100, ranked: 80, tournament: 120, training: 50 },
    LOSE: { casual: 30, ranked: 20, tournament: 40, training: 10 },
    MVP: 50
  },
  RANKED_POINTS: {
    WIN: 25,
    LOSE: -15,
    MVP_BONUS: 10,
    AFK_PENALTY: -50
  },
  COINS: {
    WIN: { casual: 50, ranked: 75, tournament: 100, training: 25 },
    LOSE: { casual: 15, ranked: 25, tournament: 35, training: 10 },
    DAILY_LOGIN: [10, 20, 30, 40, 50, 75, 100], // streak bonus
    LEVEL_UP: 200
  },
  GEMS: {
    WIN_TOURNAMENT: 5,
    WEEKLY_MISSION: 10,
    SEASON_REWARD: { Bronze: 25, Silver: 50, Gold: 100, Platinum: 150, Diamond: 200, Master: 300, Legend: 500 }
  }
};

const tiers = [
  { name: 'Bronze', min: 0, max: 499 },
  { name: 'Silver', min: 500, max: 999 },
  { name: 'Gold', min: 1000, max: 1499 },
  { name: 'Platinum', min: 1500, max: 1999 },
  { name: 'Diamond', min: 2000, max: 2499 },
  { name: 'Master', min: 2500, max: 2999 },
  { name: 'Legend', min: 3000, max: Infinity },
];

function getTier(rankPoints) {
  return tiers.find(t => rankPoints >= t.min && rankPoints <= t.max).name;
}

function updateLeaderboard() {
  leaderboards.ranked = Object.entries(players)
    .map(([id, p]) => ({ id, name: p.name, rankPoints: p.rankPoints }))
    .sort((a, b) => b.rankPoints - a.rankPoints)
    .slice(0, 100);
}

// -------------------- Domino Engine Helpers --------------------
function generateFullSet(maxDouble = 6) {
  const tiles = [];
  for (let a = 0; a <= maxDouble; a++) {
    for (let b = a; b <= maxDouble; b++) {
      tiles.push([a, b]);
    }
  }
  return tiles;
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function tileToStr(t) { return `${t[0]}-${t[1]}`; }

function tileFits(tile, endValue) {
  return tile[0] === endValue || tile[1] === endValue;
}

function orientTile(tile, endValue) {
  if (tile[1] === endValue) return [tile[1], tile[0]];
  return tile;
}

// -------------------- Game State --------------------
let waitingQueues = { casual: [], ranked: [], tournament: [], elite_tournament: [] };
let rooms = {};

function createRoom(players, mode = 'casual') {
  const id = `room_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  let deck = shuffle(generateFullSet(6));
  const handSize = 7;
  const hands = {};
  const tilesPlayed = {};
  players.forEach(p => {
    hands[p.id] = deck.splice(0, handSize);
    tilesPlayed[p.id] = 0;
  });

  const room = {
    id,
    mode,
    players: players.map(p => ({ id: p.id, name: p.name })),
    hands,
    tilesPlayed,
    deck,
    board: [],
    currentIndex: 0,
    startedAt: Date.now(),
    lastActionAt: Date.now(),
    finished: false,
    afkFlags: {},
  };

  rooms[id] = room;
  return room;
}

function findValidPlays(hand, board) {
  if (board.length === 0) return hand.slice();
  const left = board[0][0];
  const right = board[board.length - 1][1];
  return hand.filter(t => tileFits(t, left) || tileFits(t, right));
}

// -------------------- Bot Logic --------------------
function handleBotTurn(roomId, botId) {
  const room = rooms[roomId];
  if (!room || room.finished || room.players[room.currentIndex].id !== botId) return;

  const hand = room.hands[botId] || [];
  const validPlays = findValidPlays(hand, room.board);

  if (validPlays.length > 0) {
    // Play random valid tile
    const tile = validPlays[Math.floor(Math.random() * validPlays.length)];
    const tileIdx = hand.findIndex(t => t[0] === tile[0] && t[1] === tile[1]);
    
    if (room.board.length === 0) {
      const placed = hand.splice(tileIdx, 1)[0];
      room.board.push(placed);
      room.tilesPlayed[botId]++;
    } else {
      const left = room.board[0][0];
      const right = room.board[room.board.length - 1][1];
      const side = tileFits(tile, left) ? 'left' : 'right';
      
      if (side === 'left') {
        const oriented = orientTile(tile, left);
        hand.splice(tileIdx, 1);
        room.board.unshift(oriented);
        room.tilesPlayed[botId]++;
      } else {
        const oriented = orientTile(tile, right);
        hand.splice(tileIdx, 1);
        room.board.push(oriented);
        room.tilesPlayed[botId]++;
      }
    }

    io.to(roomId).emit('update', {
      playerId: botId,
      action: 'play',
      tile,
      board: room.board,
      handsCount: Object.fromEntries(room.players.map(p => [p.id, (room.hands[p.id] || []).length])),
      boneyardCount: room.deck.length,
    });

    if ((room.hands[botId] || []).length === 0) {
      room.finished = true;
      applyRewards(room);
      io.to(roomId).emit('gameOver', {
        winner: botId,
        rewards: room.players.map(p => ({
          id: p.id,
          ...players[p.id],
        })),
        leaderboard: leaderboards.ranked,
      });
      delete rooms[roomId];
      return;
    }
  } else if (room.deck.length > 0) {
    // Draw tile
    const drawnTile = room.deck.pop();
    room.hands[botId].push(drawnTile);
    
    io.to(roomId).emit('update', {
      playerId: botId,
      action: 'draw',
      handsCount: Object.fromEntries(room.players.map(p => [p.id, (room.hands[p.id] || []).length])),
      boneyardCount: room.deck.length,
    });
  }

  room.currentIndex = (room.currentIndex + 1) % room.players.length;
  io.to(roomId).emit('turn', { currentPlayer: room.players[room.currentIndex].id });
  
  if (room.players[room.currentIndex].id.startsWith('bot_')) {
    setTimeout(() => handleBotTurn(roomId, room.players[room.currentIndex].id), 800 + Math.random() * 1200);
  }
}

// -------------------- Daily Login & Missions --------------------
function checkDailyLogin(playerId) {
  const player = players[playerId];
  if (!player) return;
  
  const today = new Date().toDateString();
  if (player.lastLoginDate === today) return; // Already logged in today
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const wasYesterday = player.lastLoginDate === yesterday.toDateString();
  
  if (wasYesterday) {
    player.dailyStreak = Math.min(7, (player.dailyStreak || 0) + 1);
  } else {
    player.dailyStreak = 1;
  }
  
  player.lastLoginDate = today;
  const streakBonus = REWARDS.COINS.DAILY_LOGIN[player.dailyStreak - 1] || 100;
  player.coins += streakBonus;
  
  console.log(`Player ${player.name} daily login: ${player.dailyStreak} streak, +${streakBonus} coins`);
}

function calculateLevelFromXP(xp) {
  // Setiap level butuh 1000 XP seperti dalam PDF
  return Math.floor(xp / 1000) + 1;
}

// -------------------- Reward Logic --------------------
function applyRewards(room) {
  const winner = room.players.find(p => (room.hands[p.id] || []).length === 0);
  const mvp = Object.entries(room.tilesPlayed).reduce((a, b) => a[1] > b[1] ? a : b)[0];
  
  room.players.forEach(p => {
    const player = players[p.id];
    if (!player || p.id.startsWith('bot_')) return;
    
    let xpGain = 0, coinGain = 0, rankGain = 0, gemGain = 0;
    const isWinner = p.id === winner?.id;
    const isMVP = p.id === mvp;
    const mode = room.mode === 'practice' ? 'training' : room.mode;
    
    // Update games played & wins/losses
    player.gamesPlayed = (player.gamesPlayed || 0) + 1;
    if (isWinner) {
      player.wins = (player.wins || 0) + 1;
    } else {
      player.losses = (player.losses || 0) + 1;
    }
    
    // XP Rewards based on PDF
    if (isWinner) {
      xpGain += REWARDS.XP.WIN[mode] || REWARDS.XP.WIN.casual;
    } else {
      xpGain += REWARDS.XP.LOSE[mode] || REWARDS.XP.LOSE.casual;
    }
    
    if (isMVP) {
      xpGain += REWARDS.XP.MVP;
    }
    
    // Coin Rewards
    if (isWinner) {
      coinGain += REWARDS.COINS.WIN[mode] || REWARDS.COINS.WIN.casual;
    } else {
      coinGain += REWARDS.COINS.LOSE[mode] || REWARDS.COINS.LOSE.casual;
    }
    
    // Ranked Point System
    if (room.mode === 'ranked') {
      if (isWinner) {
        rankGain += REWARDS.RANKED_POINTS.WIN;
      } else {
        rankGain += REWARDS.RANKED_POINTS.LOSE;
        // Bronze tidak bisa turun lebih rendah (sesuai PDF)
        if (player.rankPoints === 0) rankGain = Math.max(0, rankGain);
      }
      
      if (isMVP) {
        rankGain += REWARDS.RANKED_POINTS.MVP_BONUS;
      }
    }
    
    // Tournament Gem Rewards
    if (room.mode === 'tournament' && isWinner) {
      gemGain += REWARDS.GEMS.WIN_TOURNAMENT;
    }
    
    // Apply rewards
    const oldLevel = calculateLevelFromXP(player.xp);
    player.xp += xpGain;
    player.coins += coinGain;
    player.gems = (player.gems || 0) + gemGain;
    player.rankPoints = Math.max(0, (player.rankPoints || 0) + rankGain);
    
    // Level up rewards
    const newLevel = calculateLevelFromXP(player.xp);
    if (newLevel > oldLevel) {
      player.level = newLevel;
      const levelUpCoins = REWARDS.COINS.LEVEL_UP;
      player.coins += levelUpCoins;
      
      // Setiap 5 level dapat bonus (sesuai PDF)
      if (newLevel % 5 === 0) {
        player.coins += 500; // Peti hadiah bonus
        player.gems = (player.gems || 0) + 25; // Bonus gems
      }
      
      console.log(`Player ${player.name} leveled up to ${newLevel}! +${levelUpCoins} coins`);
    }
    
    player.rankTier = getTier(player.rankPoints);
    
    console.log(`Rewards for ${player.name}: XP+${xpGain}, Coins+${coinGain}, Rank+${rankGain}, Gems+${gemGain}`);
  });
  
  updateLeaderboard();
}

// -------------------- Socket.IO --------------------
io.on('connection', (socket) => {
  console.log('Domino socket connected', socket.id);
  socket.data.name = `Player_${socket.id.substring(0,4)}`;

  socket.on('login', (payload, cb) => {
    const name = payload?.name || socket.data.name;
    socket.data.name = name;
    
    // Initialize new player or load existing
    if (!players[socket.id]) {
      players[socket.id] = {
        name,
        xp: 0,
        level: 1,
        rankPoints: 0,
        rankTier: 'Bronze',
        coins: 1000, // Starting coins
        gems: 50,    // Starting gems
        gamesPlayed: 0,
        wins: 0,
        losses: 0,
        dailyStreak: 0,
        lastLoginDate: '',
        lastAction: Date.now(),
      };
    }
    
    const player = players[socket.id];
    player.name = name; // Update name if changed
    player.lastAction = Date.now();
    
    // Calculate level from XP
    player.level = calculateLevelFromXP(player.xp);
    player.rankTier = getTier(player.rankPoints);
    
    // Check daily login reward
    checkDailyLogin(socket.id);
    
    updateLeaderboard();
    cb({ ok: true, id: socket.id, ...player });
  });

  socket.on('joinQueue', ({ mode }, cb) => {
    mode = mode || 'casual';
    const player = players[socket.id];
    if (!player) return cb({ ok: false, err: 'Not logged in' });

    if (mode === 'tournament' && player.coins < 100) return cb({ ok: false, err: 'Not enough coins (need 100)' });
    if (mode === 'elite_tournament' && player.gems < 10) return cb({ ok: false, err: 'Not enough gems (need 10)' });

    if (mode === 'tournament') player.coins -= 100;
    else if (mode === 'elite_tournament') player.gems -= 10;

    if (mode === 'practice') {
      const playersList = [{ id: socket.id, name: player.name }];
      while (playersList.length < 4) {
        playersList.push({ id: `bot_${Math.random().toString(36).slice(2,8)}`, name: 'Bot' });
      }
      const room = createRoom(playersList, mode);
      socket.join(room.id);
      
      // Send hand to player
      socket.emit('yourHand', { hand: room.hands[socket.id] });
      
      io.to(room.id).emit('startGame', {
        roomId: room.id,
        players: room.players,
        handsCount: Object.fromEntries(room.players.map(p => [p.id, room.hands[p.id].length])),
        board: room.board,
        boneyardCount: room.deck.length,
        currentPlayer: room.players[room.currentIndex].id,
      });
      console.log('Practice room created', room.id);
      return cb({ ok: true, queued: false, started: true });
    }

    waitingQueues[mode].push({ id: socket.id, name: socket.data.name, rankPoints: players[socket.id]?.rankPoints || 0 });
    console.log(`${socket.id} joined queue ${mode}`);
    cb({ ok: true, queued: true });

    const needed = 4;
    if (waitingQueues[mode].length >= needed) {
      const sorted = waitingQueues[mode].sort((a, b) => (mode === 'ranked' || mode.includes('tournament')) ? b.rankPoints - a.rankPoints : 0);
      const players = sorted.splice(0, needed);
      waitingQueues[mode] = waitingQueues[mode].filter(p => !players.includes(p));
      const room = createRoom(players, mode);
      
      players.forEach(p => {
        const s = io.sockets.sockets.get(p.id);
        if (s) {
          s.join(room.id);
          s.emit('yourHand', { hand: room.hands[p.id] });
        }
      });
      
      io.to(room.id).emit('startGame', {
        roomId: room.id,
        players: room.players,
        handsCount: Object.fromEntries(room.players.map(p => [p.id, room.hands[p.id].length])),
        board: room.board,
        boneyardCount: room.deck.length,
        currentPlayer: room.players[room.currentIndex].id,
      });
      console.log('Room created', room.id);
    } else {
      setTimeout(() => {
        if (waitingQueues[mode].length > 0) {
          const players = waitingQueues[mode].splice(0, waitingQueues[mode].length);
          while (players.length < needed) {
            players.push({ id: `bot_${Math.random().toString(36).slice(2,8)}`, name: 'Bot', rankPoints: 0 });
          }
          const room = createRoom(players, mode);
          
          players.forEach(p => {
            const s = io.sockets.sockets.get(p.id);
            if (s) {
              s.join(room.id);
              s.emit('yourHand', { hand: room.hands[p.id] });
            }
          });
          
          io.to(room.id).emit('startGame', {
            roomId: room.id,
            players: room.players,
            handsCount: Object.fromEntries(room.players.map(p => [p.id, room.hands[p.id].length])),
            board: room.board,
            boneyardCount: room.deck.length,
            currentPlayer: room.players[room.currentIndex].id,
          });
          console.log('Room created with bots', room.id);
        }
      }, 8000);
    }
  });

  socket.on('playTile', ({ roomId, tile, side }, cb) => {
    const room = rooms[roomId];
    if (!room || room.finished) return cb({ ok: false, err: 'Room not found or finished' });

    const playerIndex = room.players.findIndex(p => p.id === socket.id);
    if (playerIndex !== room.currentIndex) return cb({ ok: false, err: 'Not your turn' });

    const now = Date.now();
    if (now - room.lastActionAt < 200) return cb({ ok: false, err: 'Too fast' });
    room.lastActionAt = now;
    players[socket.id].lastAction = now;

    const hand = room.hands[socket.id] || [];
    const tileIdx = hand.findIndex(t => t[0] === tile[0] && t[1] === tile[1]);
    if (tileIdx === -1) return cb({ ok: false, err: 'Tile not in hand' });

    if (room.board.length === 0) {
      const placed = hand.splice(tileIdx, 1)[0];
      room.board.push(placed);
      room.tilesPlayed[socket.id]++;
    } else {
      const left = room.board[0][0];
      const right = room.board[room.board.length - 1][1];
      if (side === 'left') {
        if (!tileFits(hand[tileIdx], left)) return cb({ ok: false, err: 'Tile does not fit left' });
        const oriented = orientTile(hand[tileIdx], left);
        hand.splice(tileIdx, 1);
        room.board.unshift(oriented);
        room.tilesPlayed[socket.id]++;
      } else {
        if (!tileFits(hand[tileIdx], right)) return cb({ ok: false, err: 'Tile does not fit right' });
        const oriented = orientTile(hand[tileIdx], right);
        hand.splice(tileIdx, 1);
        room.board.push(oriented);
        room.tilesPlayed[socket.id]++;
      }
    }

    io.to(roomId).emit('update', {
      playerId: socket.id,
      action: 'play',
      tile,
      board: room.board,
      handsCount: Object.fromEntries(room.players.map(p => [p.id, (room.hands[p.id] || []).length])),
      boneyardCount: room.deck.length,
    });

    if ((room.hands[socket.id] || []).length === 0) {
      room.finished = true;
      applyRewards(room);
      io.to(roomId).emit('gameOver', {
        winner: socket.id,
        rewards: room.players.map(p => ({
          id: p.id,
          ...players[p.id],
        })),
        leaderboard: leaderboards.ranked,
      });
      delete rooms[roomId];
      return cb({ ok: true });
    }

    room.currentIndex = (room.currentIndex + 1) % room.players.length;
    io.to(roomId).emit('turn', { currentPlayer: room.players[room.currentIndex].id });
    if (room.players[room.currentIndex].id.startsWith('bot_')) {
      setTimeout(() => handleBotTurn(roomId, room.players[room.currentIndex].id), 800 + Math.random() * 1200);
    }

    cb({ ok: true });
  });

  socket.on('drawTile', ({ roomId }, cb) => {
    const room = rooms[roomId];
    if (!room) return cb({ ok: false, err: 'Room not found' });
    const playerIndex = room.players.findIndex(p => p.id === socket.id);
    if (playerIndex !== room.currentIndex) return cb({ ok: false, err: 'Not your turn' });

    const now = Date.now();
    if (now - room.lastActionAt < 200) return cb({ ok: false, err: 'Too fast' });
    room.lastActionAt = now;
    players[socket.id].lastAction = now;

    if (room.deck.length === 0) {
      room.currentIndex = (room.currentIndex + 1) % room.players.length;
      io.to(roomId).emit('turn', { currentPlayer: room.players[room.currentIndex].id });
      if (room.players[room.currentIndex].id.startsWith('bot_')) {
        setTimeout(() => handleBotTurn(roomId, room.players[room.currentIndex].id), 800 + Math.random() * 1200);
      }
      return cb({ ok: false, err: 'No more tiles' });
    }

    const drawnTile = room.deck.pop();
    room.hands[socket.id].push(drawnTile);
    
    socket.emit('yourHand', { hand: room.hands[socket.id] });
    
    io.to(roomId).emit('update', {
      playerId: socket.id,
      action: 'draw',
      handsCount: Object.fromEntries(room.players.map(p => [p.id, (room.hands[p.id] || []).length])),
      boneyardCount: room.deck.length,
    });

    room.currentIndex = (room.currentIndex + 1) % room.players.length;
    io.to(roomId).emit('turn', { currentPlayer: room.players[room.currentIndex].id });
    if (room.players[room.currentIndex].id.startsWith('bot_')) {
      setTimeout(() => handleBotTurn(roomId, room.players[room.currentIndex].id), 800 + Math.random() * 1200);
    }

    cb({ ok: true, tile: drawnTile });
  });

  socket.on('getLeaderboard', ({}, cb) => {
    cb({ leaderboard: leaderboards.ranked });
  });

  socket.on('leaveQueue', ({ mode }, cb) => {
    waitingQueues[mode] = waitingQueues[mode].filter(p => p.id !== socket.id);
    cb({ ok: true });
  });

  socket.on('disconnect', () => {
    console.log('Domino socket disconnected', socket.id);
    Object.keys(waitingQueues).forEach(mode => {
      waitingQueues[mode] = waitingQueues[mode].filter(p => p.id !== socket.id);
    });
  });
});

server.listen(PORT, () => {
  console.log(`Domino server running on port ${PORT}`);
});