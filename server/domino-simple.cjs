// Simple Domino Game Server without external dependencies
const { createServer } = require('http');
const url = require('url');
const querystring = require('querystring');

const PORT = process.env.PORT || 3001;

// In-memory storage for simplicity
const players = new Map();
const rooms = new Map();
const queues = {
  casual: [],
  ranked: [],
  tournament: [],
  training: []
};

// Domino game logic
function generateDominoSet() {
  const tiles = [];
  for (let i = 0; i <= 6; i++) {
    for (let j = i; j <= 6; j++) {
      tiles.push([i, j]);
    }
  }
  return shuffle(tiles);
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function createRoom(playerIds, mode = 'casual') {
  const roomId = `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const tiles = generateDominoSet();
  
  const room = {
    id: roomId,
    mode,
    players: playerIds,
    hands: {},
    board: [],
    currentPlayerIndex: 0,
    deck: tiles.slice(28), // remaining tiles after dealing 7 to each player
    started: true,
    finished: false
  };
  
  // Deal 7 tiles to each player
  playerIds.forEach((playerId, index) => {
    room.hands[playerId] = tiles.slice(index * 7, (index * 7) + 7);
  });
  
  rooms.set(roomId, room);
  return room;
}

function canPlayTile(tile, board) {
  if (board.length === 0) return true;
  const leftEnd = board[0][0];
  const rightEnd = board[board.length - 1][1];
  return tile[0] === leftEnd || tile[1] === leftEnd || tile[0] === rightEnd || tile[1] === rightEnd;
}

// Simple HTTP server with CORS
const server = createServer((req, res) => {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }
  
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;
  
  if (req.method === 'POST' && path === '/api/domino/login') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        const playerId = `player_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        const player = {
          id: playerId,
          name: data.name || `Player_${playerId.slice(-4)}`,
          xp: 0,
          level: 1,
          rankPoints: 0,
          rankTier: 'Bronze',
          coins: 1000,
          gems: 50,
          gamesPlayed: 0,
          wins: 0,
          losses: 0
        };
        
        players.set(playerId, player);
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, player }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: 'Invalid JSON' }));
      }
    });
    return;
  }
  
  if (req.method === 'POST' && path === '/api/domino/join') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const { playerId, mode = 'casual' } = JSON.parse(body);
        const player = players.get(playerId);
        
        if (!player) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: 'Player not found' }));
          return;
        }
        
        // For simplicity, create immediate bot game
        const botIds = [`bot_1`, `bot_2`, `bot_3`];
        const allPlayers = [playerId, ...botIds];
        const room = createRoom(allPlayers, mode);
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
          ok: true, 
          room: {
            id: room.id,
            hand: room.hands[playerId],
            board: room.board,
            currentPlayer: allPlayers[room.currentPlayerIndex],
            isYourTurn: room.currentPlayerIndex === 0
          }
        }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: 'Invalid JSON' }));
      }
    });
    return;
  }
  
  if (req.method === 'POST' && path === '/api/domino/play') {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => {
      try {
        const { playerId, roomId, tile, side } = JSON.parse(body);
        const room = rooms.get(roomId);
        const player = players.get(playerId);
        
        if (!room || !player) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: 'Room or player not found' }));
          return;
        }
        
        const playerHand = room.hands[playerId];
        const tileIndex = playerHand.findIndex(t => t[0] === tile[0] && t[1] === tile[1]);
        
        if (tileIndex === -1 || !canPlayTile(tile, room.board)) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: 'Invalid move' }));
          return;
        }
        
        // Play the tile
        playerHand.splice(tileIndex, 1);
        
        if (room.board.length === 0) {
          room.board.push(tile);
        } else {
          if (side === 'left') {
            room.board.unshift(tile);
          } else {
            room.board.push(tile);
          }
        }
        
        // Check if player won
        if (playerHand.length === 0) {
          room.finished = true;
          // Award rewards
          player.wins += 1;
          player.gamesPlayed += 1;
          player.xp += 100;
          player.coins += 50;
          
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ 
            ok: true, 
            won: true,
            player: player,
            board: room.board
          }));
          return;
        }
        
        // Next turn
        room.currentPlayerIndex = (room.currentPlayerIndex + 1) % room.players.length;
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
          ok: true, 
          board: room.board,
          currentPlayer: room.players[room.currentPlayerIndex],
          isYourTurn: room.currentPlayerIndex === 0,
          hand: playerHand
        }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: 'Invalid JSON' }));
      }
    });
    return;
  }
  
  // Health check
  if (req.method === 'GET' && path === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', port: PORT }));
    return;
  }
  
  // 404
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Domino server running on port ${PORT}`);
});

// Handle process termination
process.on('SIGINT', () => {
  console.log('Domino server shutting down');
  server.close();
  process.exit(0);
});