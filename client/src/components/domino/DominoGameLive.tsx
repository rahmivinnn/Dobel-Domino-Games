import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { ArrowLeft, Users, Crown, Trophy, Star } from 'lucide-react';
import UnityButton from '../ui/UnityButton';

interface Tile {
  0: number;
  1: number;
}

interface Player {
  id: string;
  name: string;
}

interface GameState {
  roomId: string | null;
  players: Player[];
  myHand: Tile[];
  board: Tile[];
  currentPlayer: string | null;
  handsCount: Record<string, number>;
  boneyardCount: number;
  gameMode: string;
  isMyTurn: boolean;
  gameStarted: boolean;
  inQueue: boolean;
  winner: string | null;
}

interface DominoGameLiveProps {
  mode: 'casual' | 'ranked' | 'tournament' | 'training';
  onBack: () => void;
}

export default function DominoGameLive({ mode, onBack }: DominoGameLiveProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [gameState, setGameState] = useState<GameState>({
    roomId: null,
    players: [],
    myHand: [],
    board: [],
    currentPlayer: null,
    handsCount: {},
    boneyardCount: 0,
    gameMode: mode,
    isMyTurn: false,
    gameStarted: false,
    inQueue: false,
    winner: null,
  });
  const [logs, setLogs] = useState<string[]>([]);
  const [playerData, setPlayerData] = useState<any>(null);
  const [selectedTile, setSelectedTile] = useState<number | null>(null);
  const socketRef = useRef<Socket | null>(null);

  const addLog = (message: string) => {
    setLogs(prev => [...prev.slice(-9), `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const getModeDisplayName = (mode: string) => {
    switch (mode) {
      case 'casual': return 'Mode Kasual';
      case 'ranked': return 'Ranked Match';
      case 'tournament': return 'Tournament';
      case 'training': return 'Training';
      default: return mode;
    }
  };

  const getModeColor = (mode: string) => {
    switch (mode) {
      case 'casual': return 'from-blue-600 to-blue-700';
      case 'ranked': return 'from-purple-600 to-purple-700';
      case 'tournament': return 'from-yellow-600 to-yellow-700';
      case 'training': return 'from-green-600 to-green-700';
      default: return 'from-gray-600 to-gray-700';
    }
  };

  const getModeIcon = (mode: string) => {
    switch (mode) {
      case 'casual': return <Users className="w-5 h-5" />;
      case 'ranked': return <Crown className="w-5 h-5" />;
      case 'tournament': return <Trophy className="w-5 h-5" />;
      case 'training': return <Star className="w-5 h-5" />;
      default: return <Users className="w-5 h-5" />;
    }
  };

  useEffect(() => {
    const newSocket = io(':3001'); // Domino server port - relative to current host
    setSocket(newSocket);
    socketRef.current = newSocket;

    // Login automatically
    newSocket.emit('login', { name: `Player_${Math.floor(Math.random() * 9999)}` }, (res: any) => {
      if (res.ok) {
        setPlayerData(res);
        addLog(`Logged in as ${res.name}`);
        
        // Join queue immediately
        const queueMode = mode === 'training' ? 'practice' : mode;
        newSocket.emit('joinQueue', { mode: queueMode }, (queueRes: any) => {
          if (queueRes.ok) {
            if (queueRes.started) {
              addLog(`${getModeDisplayName(mode)} started!`);
            } else {
              setGameState(prev => ({ ...prev, inQueue: true }));
              addLog(`Joined ${getModeDisplayName(mode)} queue...`);
            }
          } else {
            addLog(`Error: ${queueRes.err}`);
          }
        });
      }
    });

    newSocket.on('yourHand', (data: { hand: Tile[] }) => {
      setGameState(prev => ({ ...prev, myHand: data.hand }));
      addLog(`Received ${data.hand.length} tiles`);
    });

    newSocket.on('startGame', (data: any) => {
      setGameState(prev => ({
        ...prev,
        roomId: data.roomId,
        players: data.players,
        board: data.board || [],
        currentPlayer: data.currentPlayer,
        handsCount: data.handsCount,
        boneyardCount: data.boneyardCount,
        gameStarted: true,
        inQueue: false,
        isMyTurn: data.currentPlayer === newSocket.id,
      }));
      addLog('Game started!');
    });

    newSocket.on('update', (data: any) => {
      setGameState(prev => ({
        ...prev,
        board: data.board || prev.board,
        handsCount: data.handsCount || prev.handsCount,
        boneyardCount: data.boneyardCount !== undefined ? data.boneyardCount : prev.boneyardCount,
      }));
      
      if (data.action === 'play') {
        addLog(`${data.playerId.substring(0, 8)} played a tile`);
      } else if (data.action === 'draw') {
        addLog(`${data.playerId.substring(0, 8)} drew a tile`);
      }
    });

    newSocket.on('turn', (data: { currentPlayer: string }) => {
      setGameState(prev => ({
        ...prev,
        currentPlayer: data.currentPlayer,
        isMyTurn: data.currentPlayer === newSocket.id,
      }));
      if (data.currentPlayer === newSocket.id) {
        addLog('Your turn!');
      }
    });

    newSocket.on('gameOver', (data: any) => {
      setGameState(prev => ({ ...prev, winner: data.winner, gameStarted: false }));
      const isWinner = data.winner === newSocket.id;
      addLog(`Game Over! ${isWinner ? 'You won!' : 'You lost!'}`);
      
      // Update player data from rewards
      const myReward = data.rewards.find((r: any) => r.id === newSocket.id);
      if (myReward) {
        setPlayerData(myReward);
      }
    });

    return () => {
      newSocket.disconnect();
    };
  }, [mode]);

  const playTile = (tileIndex: number, side: 'left' | 'right') => {
    if (!socket || !gameState.roomId || !gameState.isMyTurn) return;
    
    const tile = gameState.myHand[tileIndex];
    socket.emit('playTile', { 
      roomId: gameState.roomId, 
      tile: [tile[0], tile[1]], 
      side 
    }, (res: any) => {
      if (res.ok) {
        setGameState(prev => ({
          ...prev,
          myHand: prev.myHand.filter((_, i) => i !== tileIndex),
        }));
        setSelectedTile(null);
        addLog('Tile played successfully');
      } else {
        addLog(`Error: ${res.err}`);
      }
    });
  };

  const drawTile = () => {
    if (!socket || !gameState.roomId || !gameState.isMyTurn) return;
    
    socket.emit('drawTile', { roomId: gameState.roomId }, (res: any) => {
      if (res.ok) {
        addLog('Drew a tile');
      } else {
        addLog(`Error: ${res.err}`);
      }
    });
  };

  const renderTile = (tile: Tile, index?: number, clickable = false) => {
    const isSelected = selectedTile === index;
    return (
      <div
        key={index !== undefined ? `tile-${index}` : `board-${tile[0]}-${tile[1]}`}
        className={`
          relative w-16 h-10 bg-gradient-to-br from-amber-100 to-amber-200 
          border-2 border-amber-800 rounded-lg flex items-center justify-center
          font-bold text-amber-900 shadow-md
          ${clickable ? 'cursor-pointer hover:shadow-lg hover:scale-105 transition-all' : ''}
          ${isSelected ? 'ring-2 ring-blue-500 scale-105' : ''}
        `}
        onClick={() => clickable && setSelectedTile(isSelected ? null : index!)}
      >
        <span className="text-sm">{tile[0]}|{tile[1]}</span>
        {clickable && gameState.isMyTurn && (
          <div className="absolute -top-2 -right-2 w-4 h-4 bg-green-500 rounded-full border border-white"></div>
        )}
      </div>
    );
  };

  if (gameState.winner) {
    const isWinner = gameState.winner === socket?.id;
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-800 via-green-700 to-green-900 flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 text-center max-w-md w-full">
          <div className={`w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center ${isWinner ? 'bg-yellow-500' : 'bg-gray-500'}`}>
            {isWinner ? <Crown className="w-10 h-10 text-white" /> : <Star className="w-10 h-10 text-white" />}
          </div>
          <h2 className="text-2xl font-bold text-white mb-4">
            {isWinner ? 'MENANG!' : 'KALAH!'}
          </h2>
          <p className="text-white/80 mb-6">
            {isWinner ? 'Selamat! Anda berhasil menang!' : 'Jangan menyerah, coba lagi!'}
          </p>
          {playerData && (
            <div className="bg-white/10 rounded-lg p-4 mb-6 text-sm text-white">
              <div>Level: {playerData.level} | XP: {playerData.xp}</div>
              <div>Coins: {playerData.coins} | Gems: {playerData.gems}</div>
              {mode === 'ranked' && <div>Rank: {playerData.rankTier} ({playerData.rankPoints})</div>}
            </div>
          )}
          <UnityButton onClick={onBack} className="w-full">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Kembali ke Menu
          </UnityButton>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-800 via-green-700 to-green-900 flex flex-col">
      {/* Header */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10 p-4">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <div className="flex items-center space-x-4">
            <UnityButton onClick={onBack} size="sm">
              <ArrowLeft className="w-4 h-4" />
            </UnityButton>
            <div className={`flex items-center space-x-2 px-4 py-2 rounded-lg bg-gradient-to-r ${getModeColor(mode)} text-white`}>
              {getModeIcon(mode)}
              <span className="font-bold">{getModeDisplayName(mode)}</span>
            </div>
          </div>
          
          {playerData && (
            <div className="text-white text-sm">
              <span className="font-bold">{playerData.name}</span> | Level {playerData.level}
              {mode === 'ranked' && <span> | {playerData.rankTier}</span>}
            </div>
          )}
        </div>
      </div>

      {/* Queue Screen */}
      {gameState.inQueue && (
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 text-center">
            <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-6"></div>
            <h2 className="text-xl font-bold text-white mb-4">Mencari Pemain...</h2>
            <p className="text-white/70">Menunggu pemain lain bergabung ke {getModeDisplayName(mode)}</p>
          </div>
        </div>
      )}

      {/* Game Screen */}
      {gameState.gameStarted && (
        <div className="flex-1 p-4 max-w-6xl mx-auto w-full">
          {/* Game Board Area */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 mb-4">
            {/* Players Info */}
            <div className="flex justify-between items-center mb-4">
              <div className="flex space-x-4">
                {gameState.players.map((player, index) => (
                  <div
                    key={player.id}
                    className={`px-3 py-2 rounded-lg text-sm font-medium ${
                      player.id === gameState.currentPlayer
                        ? 'bg-yellow-500 text-black'
                        : 'bg-white/20 text-white'
                    }`}
                  >
                    {player.name.substring(0, 8)} ({gameState.handsCount[player.id] || 0})
                  </div>
                ))}
              </div>
              <div className="text-white text-sm">
                Sisa: {gameState.boneyardCount} kartu
              </div>
            </div>

            {/* Board */}
            <div className="bg-green-800/50 rounded-lg p-4 min-h-24 flex items-center justify-center">
              {gameState.board.length === 0 ? (
                <div className="text-white/60 text-center">
                  <div className="text-lg font-bold mb-2">Papan Kosong</div>
                  <div>Pemain pertama letakkan kartu</div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2 justify-center">
                  {gameState.board.map((tile, index) => renderTile(tile, index))}
                </div>
              )}
            </div>

            {/* Turn Indicator */}
            <div className="mt-4 text-center">
              {gameState.isMyTurn ? (
                <div className="text-yellow-400 font-bold text-lg">GILIRAN ANDA!</div>
              ) : (
                <div className="text-white/70">Menunggu giliran {gameState.currentPlayer?.substring(0, 8)}</div>
              )}
            </div>
          </div>

          {/* Player Hand */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 mb-4">
            <h3 className="text-white font-bold mb-4">Kartu Anda ({gameState.myHand.length})</h3>
            <div className="flex flex-wrap gap-2 justify-center">
              {gameState.myHand.map((tile, index) => renderTile(tile, index, gameState.isMyTurn))}
            </div>
            
            {/* Action Buttons */}
            {gameState.isMyTurn && (
              <div className="mt-4 flex justify-center space-x-4">
                {selectedTile !== null && gameState.board.length > 0 && (
                  <>
                    <UnityButton
                      onClick={() => playTile(selectedTile, 'left')}
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Letakkan Kiri
                    </UnityButton>
                    <UnityButton
                      onClick={() => playTile(selectedTile, 'right')}
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Letakkan Kanan
                    </UnityButton>
                  </>
                )}
                {selectedTile !== null && gameState.board.length === 0 && (
                  <UnityButton
                    onClick={() => playTile(selectedTile, 'left')}
                    size="sm"
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Letakkan Kartu Pertama
                  </UnityButton>
                )}
                <UnityButton
                  onClick={drawTile}
                  size="sm"
                  className="bg-orange-600 hover:bg-orange-700"
                  disabled={gameState.boneyardCount === 0}
                >
                  Ambil Kartu ({gameState.boneyardCount})
                </UnityButton>
              </div>
            )}
          </div>

          {/* Game Log */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
            <h4 className="text-white font-bold mb-2">Log Game</h4>
            <div className="text-white/70 text-sm space-y-1 max-h-32 overflow-y-auto">
              {logs.map((log, index) => (
                <div key={index}>{log}</div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}