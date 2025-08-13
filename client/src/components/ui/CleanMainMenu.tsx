import { useState } from "react";
import UnityButton from "../ui/UnityButton";
import { Play, Trophy, Gift, Settings, Star, Coins, Gem, Users, Clock, Zap, X, Crown, ShoppingBag } from "lucide-react";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { useEconomy } from "../../lib/stores/useEconomy";
import PlayerProfile from "./PlayerProfile";
import DominoGameLive from "../domino/DominoGameLive";
import SimpleDominoGame from "../game/SimpleDominoGame";
import GameModeSelector from "../economy/GameModeSelector";
import DailyRewardSystem from "../economy/DailyRewardSystem";
import GameStore from "../economy/GameStore";
import EconomyDisplay from "../economy/EconomyDisplay";

export default function CleanMainMenu() {
  const { profile } = usePlayerData();
  const { coins, gems, level, currentRank, dailyLoginStreak } = useEconomy();
  const [showProfile, setShowProfile] = useState(false);
  const [currentGameMode, setCurrentGameMode] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<string | null>(null);
  const [showModeSelector, setShowModeSelector] = useState(false);
  const [showDailyRewards, setShowDailyRewards] = useState(false);
  const [showGameStore, setShowGameStore] = useState(false);
  const [showModePopup, setShowModePopup] = useState<string | null>(null);

  const handleGameMode = (mode: 'casual' | 'ranked' | 'tournament' | 'training') => {
    console.log(`Starting ${mode} mode...`);
    setShowModePopup(mode);
  };

  const handleStartGame = (mode: 'casual' | 'ranked' | 'tournament' | 'training') => {
    setShowModePopup(null);
    setCurrentGameMode(mode);
  };

  const handleModeSelect = (mode: string) => {
    setShowModeSelector(false);
    setCurrentGameMode(mode);
  };

  const handleBackToMenu = () => {
    setCurrentGameMode(null);
    setCurrentView(null);
  };

  const getModeInfo = (mode: string) => {
    const modeData = {
      casual: {
        title: "Casual/XP Mode",
        character: "/images/karakterr.png",
        description: "Mode santai untuk farming XP tanpa risiko rank!",
        details: [
          "Entry: Gratis",
          "Reward: +100 XP (Menang)",
          "Tidak ada risiko rank turun",
          "Perfect untuk pemula"
        ],
        buttonText: "Mulai Bermain Santai",
        bgColor: "from-green-400 to-emerald-500"
      },
      tournament: {
        title: "Tournament Mode",
        character: "/images/karakterr1.png", 
        description: "Kompetisi bracket dengan hadiah eksklusif!",
        details: [
          "Entry: Koin/Permata",
          "Format: Bracket 8-64 pemain",
          "Hadiah: Permata + Badge eksklusif",
          "Ranking global"
        ],
        buttonText: "Join Tournament",
        bgColor: "from-purple-400 to-violet-500"
      },
      ranked: {
        title: "Ranked/Kompetitif",
        character: "/images/karakterr4.png",
        description: "Pertandingan serius dengan MMR dan season ranking!",
        details: [
          "Entry: Koin",
          "Reward: ±25 Rank Points + XP",
          "Matchmaking berdasarkan MMR",
          "Season reset setiap 30 hari"
        ],
        buttonText: "Mulai Ranked Match",
        bgColor: "from-red-400 to-pink-500"
      },
      training: {
        title: "Training/Practice",
        character: "/images/karakterr5.png",
        description: "Latihan melawan AI atau private room!",
        details: [
          "Entry: Gratis",
          "Mode: 1 vs AI atau Private Room", 
          "Reward: 50% XP dari casual mode",
          "Perfect untuk belajar strategi"
        ],
        buttonText: "Mulai Training",
        bgColor: "from-blue-400 to-cyan-500"
      }
    };
    return modeData[mode as keyof typeof modeData];
  };

  // Show game component if mode is selected
  if (currentGameMode) {
    return <SimpleDominoGame onBack={handleBackToMenu} />;
  }

  return (
    <div 
      className="w-full h-screen relative overflow-hidden"
      style={{
        backgroundImage: 'url(/images/village-background-bright.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        width: '100vw',
        height: '100vh',
        minWidth: '100vw',
        minHeight: '100vh'
      }}
    >
      {/* Profile Modal */}
      {showProfile && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center">
          <PlayerProfile onClose={() => setShowProfile(false)} />
        </div>
      )}

      {/* Floating Currency Display - Top Right */}
      <div className="absolute top-4 right-4 z-40 flex items-center gap-2">
        {/* Coins */}
        <div className="bg-gradient-to-br from-yellow-400/20 to-amber-500/20 backdrop-blur-xl rounded-2xl px-3 py-2 border border-yellow-400/30 shadow-xl">
          <div className="flex items-center text-white">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center mr-2 shadow-lg">
              <Coins className="w-3 h-3 text-white" />
            </div>
            <span className="font-black text-sm bg-gradient-to-r from-yellow-300 to-amber-200 bg-clip-text text-transparent">
              {coins.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Gems */}
        <div className="bg-gradient-to-br from-purple-400/20 to-pink-500/20 backdrop-blur-xl rounded-2xl px-3 py-2 border border-purple-400/30 shadow-xl">
          <div className="flex items-center text-white">
            <div className="w-5 h-5 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mr-2 shadow-lg">
              <Gem className="w-3 h-3 text-white" />
            </div>
            <span className="font-black text-sm bg-gradient-to-r from-purple-300 to-pink-200 bg-clip-text text-transparent">
              {gems.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Area - Full Screen */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-full max-w-4xl px-4">
          {/* Image-Based Game Mode Buttons - 2x2 Grid Layout */}
          <div className="flex justify-center">
            <div className="grid grid-cols-2 gap-6 max-w-md ml-16">
              {/* Top Row - XP (Casual/Pairing) and Ranked */}
              {/* XP Mode (Casual/Pairing) */}
              <button 
                className="group relative cursor-pointer hover:scale-105 transition-all duration-300 hover:drop-shadow-2xl w-28 lg:w-32"
                onClick={() => handleGameMode('casual')}
              >
                <img 
                  src="/assets/game-modes/pairing.png" 
                  alt="XP Mode"
                  className="w-full h-auto group-hover:brightness-110 transition-all duration-300"
                />
              </button>

              {/* Ranked Mode */}
              <button 
                className="group relative cursor-pointer hover:scale-105 transition-all duration-300 hover:drop-shadow-2xl w-28 lg:w-32"
                onClick={() => handleGameMode('ranked')}
              >
                <img 
                  src="/assets/game-modes/ranked.png" 
                  alt="Ranked"
                  className="w-full h-auto group-hover:brightness-110 transition-all duration-300"
                />
              </button>

              {/* Bottom Row - Tournament and Pairing */}
              {/* Tournament Mode */}
              <button 
                className="group relative cursor-pointer hover:scale-105 transition-all duration-300 hover:drop-shadow-2xl w-28 lg:w-32"
                onClick={() => handleGameMode('tournament')}
              >
                <img 
                  src="/assets/game-modes/tournament.png" 
                  alt="Tournament"
                  className="w-full h-auto group-hover:brightness-110 transition-all duration-300"
                />
              </button>

              {/* Training Mode (Pairing) */}
              <button 
                className="group relative cursor-pointer hover:scale-105 transition-all duration-300 hover:drop-shadow-2xl w-28 lg:w-32"
                onClick={() => handleGameMode('training')}
              >
                <img 
                  src="/assets/game-modes/training.png" 
                  alt="Training/Pairing"
                  className="w-full h-auto group-hover:brightness-110 transition-all duration-300"
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Domino and Character Images - Bottom Left, Half Screen Height */}
      <div className="absolute bottom-4 left-4 z-40 flex items-end gap-12">
        {/* Domino Santai - Half screen height, positioned first (left) */}
        <img 
          src="/assets/lobby/domino.png" 
          alt="Domino Santai"
          className="h-[50vh] w-auto drop-shadow-lg"
          style={{ maxHeight: '50vh', width: 'auto' }}
        />
        {/* Character - Half screen height, positioned second (right of domino) */}
        <img 
          src="/assets/lobby/character.png" 
          alt="Character"
          className="h-[50vh] w-auto drop-shadow-lg"
          style={{ maxHeight: '50vh', width: 'auto' }}
        />
      </div>

      {/* Spin-Style Mode Selection Popup */}
      {showModePopup && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          {/* Extra Compact Popup Container - Spin Style */}
          <div className="bg-gradient-to-b from-amber-900 via-orange-900 to-red-900 rounded-lg p-3 border-2 border-yellow-400 shadow-2xl relative overflow-hidden max-w-xs w-80 animate-in zoom-in-95 duration-300">
            
            {/* Indonesian Batik Pattern Background */}
            <div 
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23D97706' fill-opacity='0.3'%3E%3Cpath d='M40 40c13.807 0 25-11.193 25-25S53.807 0 40 0 15 11.193 15 25s11.193 25 25 25zm0 40c13.807 0 25-11.193 25-25S53.807 40 40 40s-25 11.193-25 25 11.193 25 25 25z'/%3E%3C/g%3E%3C/svg%3E")`
              }}
            ></div>

            <div className="relative z-10">
              {/* Extra Compact Header */}
              <div className="text-center mb-3">
                <div className="inline-flex items-center justify-center w-10 h-10 bg-yellow-400/20 rounded-full mb-2 border-2 border-yellow-400/30">
                  {showModePopup === 'casual' && <Zap className="w-5 h-5 text-yellow-200" />}
                  {showModePopup === 'ranked' && <Trophy className="w-5 h-5 text-yellow-200" />}
                  {showModePopup === 'tournament' && <Star className="w-5 h-5 text-yellow-200" />}
                  {showModePopup === 'training' && <Play className="w-5 h-5 text-yellow-200" />}
                </div>
                <h2 className="text-lg font-black text-yellow-200 mb-1 drop-shadow-lg">
                  {getModeInfo(showModePopup).title.toUpperCase()}
                </h2>
                <p className="text-yellow-100/90 text-xs font-bold">
                  {getModeInfo(showModePopup).description}
                </p>
              </div>

              {/* Extra Compact Info */}
              <div className="bg-black/30 backdrop-blur-sm rounded-lg p-2 mb-3 border border-yellow-400/30">
                {getModeInfo(showModePopup).details.slice(0, 2).map((detail, index) => (
                  <div key={index} className="text-yellow-100 text-xs mb-0.5 flex items-center">
                    <div className="w-1 h-1 bg-yellow-400 rounded-full mr-2"></div>
                    {detail.replace('•', '').trim()}
                  </div>
                ))}
              </div>

              {/* Character Display - Extra Small */}
              <div className="flex justify-center mb-3">
                <img 
                  src={getModeInfo(showModePopup).character}
                  alt="Character"
                  className="w-12 h-15 object-contain drop-shadow-lg"
                />
              </div>

              {/* Action Buttons - Extra Compact */}
              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => setShowModePopup(null)}
                  className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-lg transition-all duration-200 shadow-lg border border-gray-500 text-xs"
                >
                  ❌ BATAL
                </button>
                <button
                  onClick={() => handleStartGame(showModePopup as 'casual' | 'ranked' | 'tournament' | 'training')}
                  className="px-3 py-1.5 bg-yellow-500 hover:bg-yellow-400 text-black font-black rounded-lg transition-all duration-200 shadow-lg border border-yellow-300 text-xs animate-pulse"
                >
                  🚀 MAIN
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Game Mode Selector */}
      {showModeSelector && (
        <GameModeSelector
          onModeSelect={handleModeSelect}
          onClose={() => setShowModeSelector(false)}
        />
      )}

      {/* Daily Rewards System */}
      {showDailyRewards && (
        <DailyRewardSystem
          isOpen={showDailyRewards}
          onClose={() => setShowDailyRewards(false)}
        />
      )}

      {/* Game Store */}
      {showGameStore && (
        <GameStore
          isOpen={showGameStore}
          onClose={() => setShowGameStore(false)}
        />
      )}
    </div>
  );
}