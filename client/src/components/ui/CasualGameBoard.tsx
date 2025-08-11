import { useState, useEffect } from "react";
import { useDominoGame } from "../../lib/stores/useDominoGame";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import UnityButton from "./UnityButton";
import GameResultModal from "./GameResultModal";
import { 
  Clock, 
  User, 
  Bot, 
  Home, 
  Volume2, 
  VolumeX,
  Pause,
  RotateCcw
} from "lucide-react";

export default function CasualGameBoard() {
  const { currentSession, endGame } = useDominoGame();
  const { profile } = usePlayerData();
  const [gameTime, setGameTime] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [gameResult, setGameResult] = useState<any>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [afkWarning, setAfkWarning] = useState(false);
  const [lastMoveTime, setLastMoveTime] = useState(Date.now());
  const [penalties, setPenalties] = useState<string[]>([]);

  // Game timer
  useEffect(() => {
    if (!currentSession || isPaused) return;

    const timer = setInterval(() => {
      setGameTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [currentSession, isPaused]);

  // AFK Detection
  useEffect(() => {
    if (!currentSession) return;

    const checkAFK = setInterval(() => {
      const timeSinceLastMove = Date.now() - lastMoveTime;
      if (timeSinceLastMove > 30000) { // 30 seconds
        setAfkWarning(true);
      }
      if (timeSinceLastMove > 60000) { // 1 minute = AFK penalty
        handleAFKPenalty();
      }
    }, 5000);

    return () => clearInterval(checkAFK);
  }, [lastMoveTime, currentSession]);

  const handleAFKPenalty = () => {
    setPenalties(prev => [...prev, 'AFK']);
    
    // Auto-end game with penalty
    handleGameEnd(false, 0, 28);
  };

  const handleMove = () => {
    setLastMoveTime(Date.now());
    setAfkWarning(false);
  };

  const handleGameEnd = async (playerWon: boolean, playerScore: number, opponentScore: number) => {
    const isMVP = playerWon && (playerScore >= opponentScore + 10);
    const xpBreakdown = {
      base: playerWon ? 100 : 30,
      mvp: isMVP ? 50 : undefined
    };
    
    // Add penalties if any
    let totalXP = xpBreakdown.base + (xpBreakdown.mvp || 0);
    if (penalties.includes('AFK')) totalXP -= 50;
    
    const result = {
      playerWon,
      isMVP,
      playerScore,
      opponentScore,
      opponentName: "Budi_Player",
      xpEarned: Math.max(0, totalXP), // Ensure XP doesn't go negative
      xpBreakdown: {
        ...xpBreakdown,
        penalty: penalties.length > 0 ? -50 : undefined
      },
      leveledUp: Math.random() > 0.7, // 30% chance to level up
      newLevel: profile.level + 1,
      rewardsUnlocked: Math.random() > 0.8 ? ["Skin Batik Jawa", "Avatar Wayang"] : undefined,
      penalties: penalties.length > 0 ? penalties : undefined
    };
    
    // Submit result to backend
    try {
      await fetch('/api/casual/submit-result', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId: profile.id || 'player_1',
          opponentId: 'opponent_1',
          playerScore,
          opponentScore,
          gameDuration: gameTime * 1000,
          penalties: penalties
        })
      });
    } catch (error) {
      console.error('Failed to submit result:', error);
    }
    
    setGameResult(result);
    setShowResult(true);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!currentSession) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-green-700 to-green-900">
        <div className="text-center text-white">
          <div className="text-6xl mb-4">🎲</div>
          <h2 className="text-2xl font-bold mb-4">Memuat Game Kasual...</h2>
          <p className="text-green-200">Menyiapkan meja Dobel Domino</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="w-full h-screen relative overflow-hidden"
      style={{
        backgroundImage: 'linear-gradient(135deg, #8B4513 0%, #A0522D 50%, #CD853F 100%)',
        backgroundSize: '100% 100%'
      }}
    >
      {/* Indonesian Batik Table Pattern */}
      <div 
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23654321' fill-opacity='0.4'%3E%3Cpath d='M50 50c13.807 0 25-11.193 25-25S63.807 0 50 0 25 11.193 25 25s11.193 25 25 25zm0 25c13.807 0 25-11.193 25-25S63.807 50 50 50s-25 11.193-25 25 11.193 25 25 25z'/%3E%3C/g%3E%3C/svg%3E")`
        }}
      ></div>

      {/* Game Header */}
      <div className="absolute top-0 left-0 right-0 p-4 z-40">
        <div className="flex justify-between items-center">
          
          {/* Left - Game Info */}
          <div className="flex items-center gap-4">
            <div className="bg-white/10 backdrop-blur-md rounded-xl px-4 py-2 border border-white/20">
              <div className="flex items-center gap-2 text-white">
                <Clock className="w-4 h-4" />
                <span className="font-mono">{formatTime(gameTime)}</span>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-green-500/20 to-green-600/20 backdrop-blur-md rounded-xl px-4 py-2 border border-green-500/30">
              <div className="text-green-400 font-bold text-sm">MODE KASUAL</div>
            </div>
          </div>

          {/* Right - Game Controls */}
          <div className="flex items-center gap-2">
            <UnityButton
              onClick={() => setIsMuted(!isMuted)}
              variant="secondary"
              size="sm"
              className="bg-white/10 backdrop-blur-md border border-white/20"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </UnityButton>
            
            <UnityButton
              onClick={() => setIsPaused(!isPaused)}
              variant="secondary"
              size="sm"
              className="bg-white/10 backdrop-blur-md border border-white/20"
            >
              <Pause className="w-4 h-4" />
            </UnityButton>
            
            <UnityButton
              onClick={() => window.location.reload()}
              variant="secondary"
              size="sm"
              className="bg-white/10 backdrop-blur-md border border-white/20"
            >
              <Home className="w-4 h-4" />
            </UnityButton>
          </div>
        </div>
      </div>

      {/* Realistic Player Avatars and Info */}
      <div className="absolute inset-0 pointer-events-none">
        
        {/* Top Opponent */}
        <div className="absolute top-6 left-1/2 transform -translate-x-1/2 pointer-events-auto">
          <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-md rounded-2xl p-4 border border-white/20 shadow-xl">
            <div className="flex flex-col items-center text-center">
              {/* Opponent Avatar */}
              <div className="relative mb-3">
                <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-red-400 shadow-lg">
                  <div className="w-full h-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white text-xl font-bold">
                    B
                  </div>
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white"></div>
              </div>
              
              <div className="text-white font-bold text-sm">Budi_Jakarta</div>
              <div className="text-red-400 text-xs">Level 23</div>
              
              {/* Cards in hand */}
              <div className="flex gap-1 mt-2">
                {Array.from({length: 5}).map((_, i) => (
                  <div key={i} className="w-4 h-6 bg-blue-600 rounded border border-blue-400 shadow-sm transform rotate-180"></div>
                ))}
              </div>
              <div className="text-white/70 text-xs mt-1">5 kartu</div>
            </div>
          </div>
        </div>

        {/* Left Player */}
        <div className="absolute left-6 top-1/2 transform -translate-y-1/2 pointer-events-auto">
          <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-md rounded-2xl p-4 border border-white/20 shadow-xl">
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-3">
                <div className="w-14 h-14 rounded-full overflow-hidden border-4 border-yellow-400 shadow-lg">
                  <div className="w-full h-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-white text-lg font-bold">
                    S
                  </div>
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
              </div>
              
              <div className="text-white font-bold text-xs">Siti_Bandung</div>
              <div className="text-yellow-400 text-xs">Level 18</div>
              
              <div className="flex flex-col gap-1 mt-2">
                {Array.from({length: 6}).map((_, i) => (
                  <div key={i} className="w-6 h-4 bg-blue-600 rounded border border-blue-400 shadow-sm transform rotate-90"></div>
                ))}
              </div>
              <div className="text-white/70 text-xs mt-1">6 kartu</div>
            </div>
          </div>
        </div>

        {/* Right Player */}
        <div className="absolute right-6 top-1/2 transform -translate-y-1/2 pointer-events-auto">
          <div className="bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-md rounded-2xl p-4 border border-white/20 shadow-xl">
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-3">
                <div className="w-14 h-14 rounded-full overflow-hidden border-4 border-purple-400 shadow-lg">
                  <div className="w-full h-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white text-lg font-bold">
                    A
                  </div>
                </div>
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
              </div>
              
              <div className="text-white font-bold text-xs">Ahmad_Medan</div>
              <div className="text-purple-400 text-xs">Level 31</div>
              
              <div className="flex flex-col gap-1 mt-2">
                {Array.from({length: 4}).map((_, i) => (
                  <div key={i} className="w-6 h-4 bg-blue-600 rounded border border-blue-400 shadow-sm transform -rotate-90"></div>
                ))}
              </div>
              <div className="text-white/70 text-xs mt-1">4 kartu</div>
            </div>
          </div>
        </div>

        {/* Bottom Player (You) */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 pointer-events-auto">
          <div className="bg-gradient-to-br from-green-800/90 to-green-900/90 backdrop-blur-md rounded-2xl p-4 border border-green-400/50 shadow-xl">
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-3">
                <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-green-400 shadow-lg">
                  <div className="w-full h-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-xl font-bold">
                    {profile.username.charAt(0).toUpperCase()}
                  </div>
                </div>
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
              </div>
              
              <div className="text-white font-bold text-sm">{profile.username}</div>
              <div className="text-green-400 text-xs">Level {profile.level}</div>
              <div className="text-green-300 text-xs">🎯 Giliran Anda</div>
              
              <div className="text-white/70 text-xs mt-2">Klik kartu untuk bermain</div>
            </div>
          </div>
        </div>

      </div>

      {/* Realistic Domino Table */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative">
          {/* Main Table Surface */}
          <div className="w-96 h-96 bg-gradient-to-br from-green-700 via-green-800 to-green-900 rounded-full border-8 border-amber-600 shadow-2xl">
            
            {/* Felt Pattern */}
            <div 
              className="absolute inset-4 rounded-full opacity-30"
              style={{
                backgroundImage: `radial-gradient(circle at 50% 50%, rgba(34, 197, 94, 0.3) 0%, transparent 70%)`
              }}
            ></div>

            {/* Center Logo */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-amber-600/20 rounded-full p-4 border-2 border-amber-500/50">
                <div className="text-amber-300 text-xl font-bold">DD</div>
              </div>
            </div>

            {/* Domino Chain in Center */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex items-center gap-1">
                {/* Realistic domino chain */}
                {[
                  { left: 6, right: 6, starter: true },
                  { left: 6, right: 4 },
                  { left: 4, right: 2 },
                  { left: 2, right: 5 }
                ].map((tile, index) => (
                  <div 
                    key={index} 
                    className={`bg-gradient-to-b from-white to-gray-100 rounded-lg w-8 h-12 border-2 border-gray-400 flex flex-col items-center justify-between py-1 shadow-lg ${tile.starter ? 'border-yellow-400 shadow-yellow-400/50' : ''}`}
                  >
                    {/* Top dots */}
                    <div className="flex-1 flex items-center justify-center">
                      <div className="grid grid-cols-2 gap-0.5">
                        {Array.from({length: tile.left}).map((_, i) => (
                          <div key={i} className="w-1 h-1 bg-black rounded-full"></div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="w-full h-px bg-gray-400"></div>
                    
                    {/* Bottom dots */}
                    <div className="flex-1 flex items-center justify-center">
                      <div className="grid grid-cols-2 gap-0.5">
                        {Array.from({length: tile.right}).map((_, i) => (
                          <div key={i} className="w-1 h-1 bg-black rounded-full"></div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Player Hand Area */}
          <div className="absolute -bottom-20 left-1/2 transform -translate-x-1/2">
            <div className="bg-slate-800/80 backdrop-blur-md rounded-xl p-4 border border-white/20">
              <div className="text-center text-white text-sm mb-2">Kartu Anda</div>
              <div className="flex items-center gap-2">
                {[
                  { left: 3, right: 6 }, { left: 1, right: 1 }, { left: 4, right: 5 }, 
                  { left: 2, right: 2 }, { left: 6, right: 0 }, { left: 3, right: 4 }
                ].map((tile, index) => (
                  <div 
                    key={index} 
                    className="bg-gradient-to-b from-white to-gray-100 rounded-lg w-8 h-12 border-2 border-gray-400 flex flex-col items-center justify-between py-1 shadow-lg cursor-pointer hover:scale-110 hover:shadow-xl hover:border-green-400 transition-all duration-200"
                    onClick={handleMove}
                  >
                    <div className="flex-1 flex items-center justify-center">
                      <div className="grid grid-cols-2 gap-0.5">
                        {Array.from({length: tile.left}).map((_, i) => (
                          <div key={i} className="w-1 h-1 bg-black rounded-full"></div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="w-full h-px bg-gray-400"></div>
                    
                    <div className="flex-1 flex items-center justify-center">
                      <div className="grid grid-cols-2 gap-0.5">
                        {Array.from({length: tile.right}).map((_, i) => (
                          <div key={i} className="w-1 h-1 bg-black rounded-full"></div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Game Controls */}
          <div className="absolute -bottom-32 left-1/2 transform -translate-x-1/2">
            <div className="flex gap-3">
              <UnityButton
                onClick={handleMove}
                variant="primary"
                size="sm"
                className="bg-yellow-600 hover:bg-yellow-700 text-xs px-4 py-2"
              >
                Pass
              </UnityButton>
              
              <UnityButton
                onClick={() => handleGameEnd(true, 28, 15)}
                variant="secondary"
                size="sm"
                className="bg-green-600 hover:bg-green-700 text-xs px-4 py-2"
              >
                ✓ Menang
              </UnityButton>
              
              <UnityButton
                onClick={() => handleGameEnd(false, 12, 28)}
                variant="secondary"
                size="sm"
                className="bg-red-600 hover:bg-red-700 text-xs px-4 py-2"
              >
                ✗ Kalah
              </UnityButton>
            </div>
          </div>
        </div>
      </div>

      {/* AFK Warning */}
      {afkWarning && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-red-600/90 backdrop-blur-md rounded-xl p-6 border border-red-500 z-50">
          <div className="text-center text-white">
            <div className="text-2xl mb-2">⚠️</div>
            <h3 className="text-lg font-bold mb-2">Peringatan AFK!</h3>
            <p className="text-sm mb-4">Anda akan terkena penalti -50 XP jika tidak bergerak dalam 30 detik</p>
            <UnityButton
              onClick={handleMove}
              variant="primary"
              size="sm"
            >
              Saya Masih Di Sini
            </UnityButton>
          </div>
        </div>
      )}

      {/* Game Result Modal */}
      {showResult && gameResult && (
        <GameResultModal
          result={gameResult}
          onClose={() => {
            setShowResult(false);
            endGame();
          }}
          onPlayAgain={() => {
            setShowResult(false);
            window.location.reload(); // Simple restart
          }}
        />
      )}

      {/* Pause Overlay */}
      {isPaused && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-40 flex items-center justify-center">
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-8 border border-white/20 text-center">
            <h2 className="text-2xl font-bold text-white mb-4">Game Dijeda</h2>
            <UnityButton
              onClick={() => setIsPaused(false)}
              variant="primary"
            >
              Lanjutkan
            </UnityButton>
          </div>
        </div>
      )}
    </div>
  );
}