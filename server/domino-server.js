const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
app.use(cors());
app.use(express.static('public'));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

const PORT = process.env.PORT || 3001; // Different port from main server

// -------------------- Player Data --------------------
const players = {}; // id -> {name, xp, level, rankPoints, rankTier, coins, gems}
const leaderboards = { ranked: [] }; // top 100 by rankPoints
const seasonDuration = 30 * 24 * 60 * 60 * 1000; // 30 days
let seasonEnd = Date.now() + seasonDuration;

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

// -------------------- Reward Logic --------------------
function applyRewards(room) {
  const winner = room.players.find(p => (room.hands[p.id] || []).length === 0);
  const mvp = Object.entries(room.tilesPlayed).reduce((a, b) => a[1] > b[1] ? a : b)[0];
  let multiplier = room.mode === 'practice' ? 0 : room.mode === 'tournament' ? 2 : room.mode === 'elite_tournament' ? 3 : 1;

  room.players.forEach(p => {
    const player = players[p.id];
    if (!player || p.id.startsWith('bot_')) return;
    let xpGain = 0, coinGain = 0, rankGain = 0;
    
    if (room.mode === 'casual' || room.mode === 'tournament' || room.mode === 'elite_tournament') {
      if (p.id === winner?.id) {
        xpGain += 100 * multiplier;
        coinGain += 500 * multiplier;
      } else {
        xpGain += 30 * multiplier;
        coinGain += 150 * multiplier;
      }
      if (p.id === mvp) {
        xpGain += 50 * multiplier;
        coinGain += 200 * multiplier;
      }
    } else if (room.mode === 'ranked') {
      if (p.id === winner?.id) {
        rankGain += 25;
        xpGain += 80;
        coinGain += 500;
      } else {
        rankGain -= (player.rankPoints > 0 ? 15 : 0);
        xpGain += 20;
        coinGain += 150;
      }
      if (p.id === mvp) {
        rankGain += 10;
        xpGain += 50;
        coinGain += 200;
      }
    }
    
    player.xp += xpGain;
    player.coins += coinGain;
    player.rankPoints = Math.max(0, player.rankPoints + rankGain);
    
    while (player.xp >= 500 * (player.level + 1)) {
      player.level += 1;
      player.coins += 200;
      if (player.level % 5 === 0) player.coins += 500;
    }
    player.rankTier = getTier(player.rankPoints);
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
    players[socket.id] = players[socket.id] || {
      name,
      xp: 0,
      level: 0,
      rankPoints: 0,
      rankTier: 'Bronze',
      coins: 1000,
      gems: 0,
      lastAction: Date.now(),
    };
    updateLeaderboard();
    cb({ ok: true, id: socket.id, ...players[socket.id] });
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