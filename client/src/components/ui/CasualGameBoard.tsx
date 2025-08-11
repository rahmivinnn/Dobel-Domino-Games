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

      {/* Player Areas */}
      <div className="absolute top-20 left-4 right-4 flex justify-between">
        
        {/* Opponent */}
        <div className="bg-red-600/20 backdrop-blur-md rounded-xl p-4 border border-red-500/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-white font-bold">Budi_Player</div>
              <div className="text-red-400 text-sm">🔴 Online</div>
            </div>
          </div>
          <div className="mt-2 text-white/80 text-sm">
            Sisa: <span className="font-bold">5 kartu</span>
          </div>
        </div>

        {/* Player */}
        <div className="bg-green-600/20 backdrop-blur-md rounded-xl p-4 border border-green-500/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="text-white font-bold">{profile.username}</div>
              <div className="text-green-400 text-sm">🟢 Giliran Anda</div>
            </div>
          </div>
          <div className="mt-2 text-white/80 text-sm">
            Sisa: <span className="font-bold">6 kartu</span>
          </div>
        </div>
      </div>

      {/* Game Table */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="bg-gradient-to-br from-green-700 via-green-800 to-green-900 rounded-3xl p-8 border-4 border-amber-600 shadow-2xl max-w-4xl w-full mx-4">
          
          {/* Felt Texture */}
          <div 
            className="absolute inset-4 rounded-2xl opacity-40"
            style={{
              backgroundImage: `repeating-radial-gradient(circle at 0 0, transparent 0, rgba(34, 197, 94, 0.1) 2px, transparent 4px)`
            }}
          ></div>

          {/* Table Center */}
          <div className="relative z-10">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-green-100 mb-2">🇮🇩 Meja Dobel Domino 🇮🇩</h2>
              <div className="text-green-300 text-sm">Klik domino untuk memainkannya</div>
            </div>

            {/* Domino Chain (Simplified Visual) */}
            <div className="flex items-center justify-center gap-1 mb-8">
              {/* Sample domino chain */}
              {[
                [6, 4], [4, 2], [2, 5], [5, 1], [1, 3]
              ].map((tile, index) => (
                <div key={index} className="bg-gradient-to-b from-gray-50 to-gray-200 rounded-lg w-12 h-20 border-2 border-gray-400 flex flex-col items-center justify-between py-2 shadow-lg transform hover:scale-105 transition-transform">
                  {/* Top pips */}
                  <div className="flex-1 flex items-center justify-center">
                    <div className="grid grid-cols-2 gap-1">
                      {Array.from({length: tile[0]}).map((_, i) => (
                        <div key={i} className="w-1.5 h-1.5 bg-black rounded-full"></div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="w-full h-px bg-gray-400"></div>
                  
                  {/* Bottom pips */}
                  <div className="flex-1 flex items-center justify-center">
                    <div className="grid grid-cols-2 gap-1">
                      {Array.from({length: tile[1]}).map((_, i) => (
                        <div key={i} className="w-1.5 h-1.5 bg-black rounded-full"></div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Player Hand */}
            <div className="text-center">
              <div className="text-green-200 text-sm mb-3">Kartu Anda:</div>
              <div className="flex items-center justify-center gap-2">
                {[
                  [3, 6], [1, 1], [4, 5], [2, 2], [6, 0], [3, 4]
                ].map((tile, index) => (
                  <div 
                    key={index} 
                    className="bg-gradient-to-b from-gray-100 to-gray-300 rounded-lg w-10 h-16 border-2 border-gray-400 flex flex-col items-center justify-between py-1 shadow-lg cursor-pointer hover:scale-110 hover:shadow-xl transition-all duration-200"
                    onClick={handleMove}
                  >
                    {/* Top pips */}
                    <div className="flex-1 flex items-center justify-center">
                      <div className="grid grid-cols-2 gap-0.5">
                        {Array.from({length: tile[0]}).map((_, i) => (
                          <div key={i} className="w-1 h-1 bg-black rounded-full"></div>
                        ))}
                      </div>
                    </div>
                    
                    <div className="w-full h-px bg-gray-400"></div>
                    
                    {/* Bottom pips */}
                    <div className="flex-1 flex items-center justify-center">
                      <div className="grid grid-cols-2 gap-0.5">
                        {Array.from({length: tile[1]}).map((_, i) => (
                          <div key={i} className="w-1 h-1 bg-black rounded-full"></div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Game Actions */}
            <div className="flex justify-center gap-4 mt-8">
              <UnityButton
                onClick={handleMove}
                variant="primary"
                className="bg-green-600 hover:bg-green-700"
              >
                Pass Giliran
              </UnityButton>
              
              <UnityButton
                onClick={() => handleGameEnd(true, 28, 15)}
                variant="secondary"
                className="bg-blue-600 hover:bg-blue-700"
              >
                Simulasi Menang
              </UnityButton>
              
              <UnityButton
                onClick={() => handleGameEnd(false, 12, 28)}
                variant="secondary"
                className="bg-red-600 hover:bg-red-700"
              >
                Simulasi Kalah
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