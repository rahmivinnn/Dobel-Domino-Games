import { useState } from "react";
import UnityButton from "./UnityButton";
import { Play, Trophy, Users, Zap, ArrowLeft } from "lucide-react";
import { useDominoGame } from "../../lib/stores/useDominoGame";
import { usePlayerData } from "../../lib/stores/usePlayerData";

interface CasualModeSelectProps {
  onBack: () => void;
}

export default function CasualModeSelect({ onBack }: CasualModeSelectProps) {
  const { startNewGame } = useDominoGame();
  const { profile } = usePlayerData();
  const [isSearching, setIsSearching] = useState(false);

  const handleStartCasual = async () => {
    setIsSearching(true);
    
    try {
      // Call matchmaking API
      const response = await fetch('/api/casual/matchmaking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          playerId: profile.id || 'player_1',
          region: 'Indonesia'
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        
        // Wait for estimated time, then start game
        setTimeout(() => {
          setIsSearching(false);
          startNewGame('casual');
        }, data.estimatedWaitTime || 2000);
      } else {
        throw new Error('Matchmaking failed');
      }
    } catch (error) {
      console.error('Matchmaking error:', error);
      // Fallback to local simulation
      setTimeout(() => {
        setIsSearching(false);
        startNewGame('casual');
      }, 2000);
    }
  };

  return (
    <div 
      className="w-full h-screen relative overflow-hidden"
      style={{
        backgroundImage: 'url(/images/village-background.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Indonesian Batik Pattern Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-red-900/30 via-amber-800/40 to-red-800/30"></div>
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d97706' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}
      ></div>

      {/* Back Button */}
      <div className="absolute top-4 left-4 z-50">
        <UnityButton
          onClick={onBack}
          variant="secondary"
          size="sm"
          className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali
        </UnityButton>
      </div>

      <div className="flex flex-col items-center justify-center min-h-screen p-8 pb-20">
        
        {!isSearching ? (
          <>
            {/* Title with Indonesian Theme */}
            <div className="text-center mb-8">
              <h1 className="text-5xl font-bold text-white mb-4 drop-shadow-2xl tracking-wider">
                MODE KASUAL
              </h1>
              <div className="bg-gradient-to-r from-red-700 to-amber-600 text-white px-6 py-2 rounded-full text-lg font-medium shadow-lg">
                🇮🇩 Dobel Domino 🇮🇩
              </div>
              <p className="text-white/80 text-xl mt-4 max-w-2xl mx-auto">
                Mainkan domino santai tanpa tekanan rank. Kumpulkan XP untuk membuka skin dan fitur baru!
              </p>
            </div>

            {/* Game Mode Info */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20 shadow-xl mb-8 max-w-4xl">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* XP Rewards */}
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Trophy className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">Hadiah XP</h3>
                  <div className="text-white/80 space-y-1">
                    <div>🏆 Menang: <span className="text-green-400 font-bold">+100 XP</span></div>
                    <div>🤝 Kalah: <span className="text-blue-400 font-bold">+30 XP</span></div>
                    <div>⭐ MVP: <span className="text-yellow-400 font-bold">+50 XP Bonus</span></div>
                  </div>
                </div>

                {/* Matchmaking */}
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">Matchmaking</h3>
                  <div className="text-white/80 space-y-1">
                    <div>🎲 Acak (tanpa MMR)</div>
                    <div>⚡ Cepat & Fair</div>
                    <div>🌏 Server Indonesia</div>
                  </div>
                </div>

                {/* Rewards */}
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <Zap className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">Unlock Items</h3>
                  <div className="text-white/80 space-y-1">
                    <div>🎨 Skin Domino Batik</div>
                    <div>🖼️ Background Dobel Domino</div>
                    <div>👤 Avatar Tradisional</div>
                  </div>
                </div>

              </div>
            </div>

            {/* Player Status */}
            <div className="bg-gradient-to-r from-amber-700/20 to-red-700/20 backdrop-blur-md rounded-xl p-6 border border-amber-500/30 mb-8">
              <div className="flex items-center justify-center gap-4 text-white">
                <div className="text-center">
                  <div className="text-2xl font-bold text-amber-400">{profile.level}</div>
                  <div className="text-sm text-white/70">Level</div>
                </div>
                <div className="w-px h-12 bg-white/30"></div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-400">{profile.xp.toLocaleString()}</div>
                  <div className="text-sm text-white/70">Total XP</div>
                </div>
                <div className="w-px h-12 bg-white/30"></div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-400">{profile.totalWins}</div>
                  <div className="text-sm text-white/70">Menang</div>
                </div>
              </div>
            </div>

            {/* Start Button - Made More Prominent */}
            <div className="text-center mt-8">
              <div className="bg-gradient-to-r from-red-600/20 to-amber-600/20 rounded-2xl p-6 border border-amber-500/50 mb-6">
                <h3 className="text-white text-xl font-bold mb-4">Siap untuk bermain?</h3>
                
                <UnityButton
                  onClick={handleStartCasual}
                  variant="primary"
                  size="lg"
                  className="text-3xl px-16 py-6 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-2xl transform hover:scale-105 transition-all duration-200 border-4 border-white/20 w-full max-w-md mx-auto"
                >
                  <Play className="w-10 h-10 mr-4" />
                  MULAI MAIN KASUAL
                </UnityButton>
                
                {/* Test Button for Direct Game Access */}
                <div className="mt-4">
                  <UnityButton
                    onClick={() => {
                      console.log("Starting casual game directly...");
                      startNewGame('casual');
                    }}
                    variant="secondary"
                    size="sm"
                    className="text-sm px-8 py-2 bg-amber-600 hover:bg-amber-700 text-white"
                  >
                    🎯 Test Game Langsung
                  </UnityButton>
                </div>
                
                {/* Additional Play Hint */}
                <div className="mt-4 text-white/80 text-lg animate-pulse">
                  👆 Klik untuk mulai bermain domino!
                </div>
              </div>
            </div>

          </>
        ) : (
          /* Searching Animation */
          <div className="text-center">
            <div className="mb-8">
              <div className="w-24 h-24 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-6"></div>
              <h2 className="text-3xl font-bold text-white mb-4">Mencari Lawan...</h2>
              <p className="text-white/80 text-lg">Menghubungkan ke server Indonesia 🇮🇩</p>
            </div>

            {/* Indonesian Loading Messages */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 max-w-md mx-auto">
              <div className="text-white/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span>🔍 Mencari pemain...</span>
                  <span className="text-green-400">✓</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>🌏 Koneksi server...</span>
                  <span className="text-yellow-400 animate-pulse">⚡</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>🎲 Menyiapkan meja...</span>
                  <span className="text-gray-400">○</span>
                </div>
              </div>
            </div>

            <UnityButton
              onClick={() => setIsSearching(false)}
              variant="secondary"
              size="sm"
              className="mt-6 text-white/70 hover:text-white"
            >
              Batalkan
            </UnityButton>
          </div>
        )}

      </div>
    </div>
  );
}