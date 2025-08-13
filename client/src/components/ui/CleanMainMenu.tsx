import { useState } from "react";
import UnityButton from "../ui/UnityButton";
import { Play, Trophy, Gift, Settings, Star, Coins, Gem, Users, Clock, Zap, X, Crown } from "lucide-react";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { useEconomy } from "../../lib/stores/useEconomy";
import PlayerProfile from "./PlayerProfile";
import DominoGameLive from "../domino/DominoGameLive";
import GameModeSelector from "../economy/GameModeSelector";
import DailyRewardSystem from "../economy/DailyRewardSystem";
import GameStore from "../economy/GameStore";
import EconomyDisplay from "../economy/EconomyDisplay";

export default function CleanMainMenu() {
  const { profile } = usePlayerData();
  const { coins, gems, level, currentRank, dailyLoginStreak } = useEconomy();
  const [showProfile, setShowProfile] = useState(false);
  const [currentGameMode, setCurrentGameMode] = useState<string | null>(null);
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
    return (
      <DominoGameLive 
        mode={currentGameMode as 'casual' | 'ranked'} 
        playerData={profile}
        onBack={handleBackToMenu} 
      />
    );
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

      {/* Top Header - Mobile Landscape Optimized */}
      <div className="absolute top-0 left-0 right-0 p-2 lg:p-4 z-40">
        <div className="flex justify-between items-center">
          {/* Left - Player Info - Compact for mobile */}
          <div 
            onClick={() => setShowProfile(true)}
            className="flex items-center bg-white/10 backdrop-blur-md rounded-xl lg:rounded-2xl px-3 lg:px-5 py-2 lg:py-3 cursor-pointer hover:bg-white/15 transition-all duration-200 border border-white/20 shadow-lg"
          >
            {/* Avatar */}
            <img 
              src="/images/karakterr.png" 
              alt="Player Avatar"
              className="w-8 lg:w-14 h-8 lg:h-14 rounded-full border-2 lg:border-3 border-yellow-400 object-cover shadow-lg mr-2 lg:mr-4"
              style={{ 
                objectPosition: 'center 20%',
                background: 'linear-gradient(135deg, #fef3c7, #f59e0b)'
              }}
            />
            
            {/* Player Name & Stats */}
            <div className="text-white">
              <div className="text-sm lg:text-lg font-bold text-white drop-shadow-lg leading-none mb-0 lg:mb-1">
                Player {profile.id}
              </div>
              <div className="flex items-center gap-1 lg:gap-2 text-xs lg:text-sm">
                <div className="flex items-center bg-blue-500/80 rounded-full px-1 lg:px-2 py-0.5 font-bold text-white drop-shadow">
                  <Star className="w-2 lg:w-3 h-2 lg:h-3 mr-0.5 lg:mr-1" />
                  <span>{level}</span>
                </div>
                <div className="flex items-center bg-orange-500/80 rounded-full px-1 lg:px-2 py-0.5 font-bold text-white drop-shadow">
                  <Crown className="w-2 lg:w-3 h-2 lg:h-3 mr-0.5 lg:mr-1" />
                  <span className="text-xs">{currentRank}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Center - Empty Space */}
          <div className="flex-1 flex justify-center">
            {/* Logo removed per user request */}
          </div>

          {/* Right - Currency */}
          <div className="flex items-center gap-1 lg:gap-3">
            {/* Coins */}
            <div className="bg-white/15 backdrop-blur-md rounded-lg lg:rounded-xl px-2 lg:px-4 py-1 lg:py-2 border border-white/20 shadow-lg">
              <div className="flex items-center text-white">
                <Coins className="w-3 lg:w-5 h-3 lg:h-5 text-yellow-400 mr-1 lg:mr-2 drop-shadow" />
                <span className="font-bold text-xs lg:text-base drop-shadow-lg">{coins.toLocaleString()}</span>
              </div>
            </div>

            {/* Gems */}
            <div className="bg-white/15 backdrop-blur-md rounded-lg lg:rounded-xl px-2 lg:px-4 py-1 lg:py-2 border border-white/20 shadow-lg">
              <div className="flex items-center text-white">
                <Gem className="w-3 lg:w-5 h-3 lg:h-5 text-purple-400 mr-1 lg:mr-2 drop-shadow" />
                <span className="font-bold text-xs lg:text-base drop-shadow-lg">{gems.toLocaleString()}</span>
              </div>
            </div>

            {/* Level */}
            <div className="bg-white/15 backdrop-blur-md rounded-lg lg:rounded-xl px-2 lg:px-4 py-1 lg:py-2 border border-white/20 shadow-lg">
              <div className="flex items-center text-white">
                <Star className="w-3 lg:w-5 h-3 lg:h-5 text-blue-400 mr-1 lg:mr-2 drop-shadow" />
                <span className="font-bold text-xs lg:text-base drop-shadow-lg">{level}</span>
              </div>
            </div>

            {/* Settings */}
            <div className="bg-white/15 backdrop-blur-md rounded-lg lg:rounded-xl p-1 lg:p-2 border border-white/20 shadow-lg hover:bg-white/25 transition-colors cursor-pointer">
              <Settings className="w-4 lg:w-6 h-4 lg:h-6 text-white drop-shadow" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area - Landscape Mobile Optimized */}
      <div className="absolute inset-0 pt-12 lg:pt-24 pb-2 lg:pb-4 flex">
        {/* Left Side - Hidden on mobile to save space */}
        <div className="hidden lg:block w-20 lg:w-64"></div>
        
        {/* Center - Game Mode Cards */}
        <div className="flex-1 flex items-center justify-center px-2 lg:px-8">
          <div className="w-full max-w-4xl">
            {/* Game Modes Grid - Compact for Landscape Mobile */}
            <div className="grid grid-cols-4 gap-1 lg:gap-6 mb-2 lg:mb-6">
              {/* Casual Mode - Tiny Mobile */}
              <div 
                className="bg-white/20 backdrop-blur-md rounded-md lg:rounded-xl p-1 lg:p-3 border border-green-400/50 cursor-pointer hover:bg-white/30 transition-colors shadow-lg"
                onClick={() => handleGameMode('casual')}
              >
                <div className="text-center">
                  <div className="w-4 lg:w-14 h-4 lg:h-14 rounded-md flex items-center justify-center mx-auto mb-0 lg:mb-3 shadow-sm">
                    <img src="/images/pairing-icon.png" alt="Casual Mode" className="w-3 lg:w-12 h-3 lg:h-12 object-contain" />
                  </div>
                  <h3 className="text-xs lg:text-base font-bold text-white drop-shadow-lg mb-0 lg:mb-2 leading-none">Casual</h3>
                  <p className="text-white/90 text-xs mb-1 font-semibold hidden lg:block drop-shadow">Entry: Gratis • Menang: 🪙75 Koin 💰100 XP</p>
                  <p className="text-white/80 text-xs font-medium hidden lg:block drop-shadow">Mode santai tanpa risiko rank</p>
                </div>
              </div>

              {/* Tournament - Tiny Mobile */}
              <div 
                className="bg-white/20 backdrop-blur-md rounded-md lg:rounded-xl p-1 lg:p-3 border border-purple-400/50 cursor-pointer hover:bg-white/30 transition-colors shadow-lg"
                onClick={() => handleGameMode('tournament')}
              >
                <div className="text-center">
                  <div className="w-4 lg:w-14 h-4 lg:h-14 rounded-md flex items-center justify-center mx-auto mb-0 lg:mb-3 shadow-sm">
                    <img src="/images/tournament-icon.png" alt="Tournament" className="w-3 lg:w-12 h-3 lg:h-12 object-contain" />
                  </div>
                  <h3 className="text-xs lg:text-base font-bold text-white drop-shadow-lg mb-0 lg:mb-2 leading-none">Tournament</h3>
                  <p className="text-white/90 text-xs mb-1 font-semibold hidden lg:block drop-shadow">Entry: 🪙500 Koin • Hadiah: 💎25 Permata</p>
                  <p className="text-white/80 text-xs font-medium hidden lg:block drop-shadow">Tournament elite dengan hadiah premium</p>
                </div>
              </div>

              {/* Ranked Match - Tiny Mobile */}
              <div 
                className="bg-white/20 backdrop-blur-md rounded-md lg:rounded-xl p-1 lg:p-3 border border-red-400/50 cursor-pointer hover:bg-white/30 transition-colors shadow-lg"
                onClick={() => handleGameMode('ranked')}
              >
                <div className="text-center">
                  <div className="w-4 lg:w-14 h-4 lg:h-14 rounded-md flex items-center justify-center mx-auto mb-0 lg:mb-3 shadow-sm">
                    <img src="/images/ranked-icon.png" alt="Ranked Match" className="w-3 lg:w-12 h-3 lg:h-12 object-contain" />
                  </div>
                  <h3 className="text-xs lg:text-base font-bold text-white drop-shadow-lg mb-0 lg:mb-2 leading-none">Ranked</h3>
                  <p className="text-white/90 text-xs mb-1 font-semibold hidden lg:block drop-shadow">Entry: Gratis • Menang: 📈25 RP 🪙100 Koin 💰80 XP</p>
                  <p className="text-white/80 text-xs font-medium hidden lg:block drop-shadow">Kompetisi ranked dengan MMR</p>
                </div>
              </div>

              {/* Training - Tiny Mobile */}
              <div 
                className="bg-white/20 backdrop-blur-md rounded-md lg:rounded-xl p-1 lg:p-3 border border-green-400/50 cursor-pointer hover:bg-white/30 transition-colors shadow-lg"
                onClick={() => handleGameMode('training')}
              >
                <div className="text-center">
                  <div className="w-4 lg:w-14 h-4 lg:h-14 rounded-md flex items-center justify-center mx-auto mb-0 lg:mb-3 shadow-sm">
                    <img src="/images/training-icon.png" alt="Training" className="w-3 lg:w-12 h-3 lg:h-12 object-contain" />
                  </div>
                  <h3 className="text-xs lg:text-base font-bold text-white drop-shadow-lg mb-0 lg:mb-2 leading-none">Training</h3>
                  <p className="text-white/90 text-xs mb-1 font-semibold hidden lg:block drop-shadow">Entry: Gratis • Menang: 🪙37 Koin 💰50 XP</p>
                  <p className="text-white/80 text-xs font-medium hidden lg:block drop-shadow">Training vs AI • 50% reward rate</p>
                </div>
              </div>
            </div>

            {/* Bottom Status Bar - Minimal Space */}
            <div className="flex justify-center items-center space-x-1 mt-0 lg:mt-4">
              {/* Daily - Compact */}
              <div 
                onClick={() => setShowDailyRewards(true)}
                className="bg-white/10 backdrop-blur-md rounded-lg px-2 py-1 border border-white/20 hover:bg-white/15 transition-all cursor-pointer shadow-lg"
              >
                <div className="flex items-center">
                  <Gift className="w-3 h-3 text-yellow-400 mr-1" />
                  <div className="font-bold text-white text-xs">Daily</div>
                  {dailyLoginStreak > 0 && (
                    <div className="ml-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  )}
                </div>
              </div>

              {/* New Game Mode Selector */}
              <div 
                onClick={() => setShowModeSelector(true)}
                className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-md rounded-lg px-2 py-1 border border-purple-400/30 hover:bg-purple-500/30 transition-all cursor-pointer shadow-lg"
              >
                <div className="flex items-center">
                  <Play className="w-3 h-3 text-purple-400 mr-1" />
                  <div className="font-bold text-white text-xs">Game</div>
                </div>
              </div>

              {/* Store */}
              <div 
                onClick={() => setShowGameStore(true)}
                className="bg-white/10 backdrop-blur-md rounded-lg px-2 py-1 border border-white/20 hover:bg-white/15 transition-all cursor-pointer shadow-lg"
              >
                <div className="flex items-center">
                  <Gem className="w-3 h-3 text-purple-400 mr-1" />
                  <div className="font-bold text-white text-xs">Store</div>
                </div>
              </div>

              {/* Rank Display */}
              <div className="bg-white/10 backdrop-blur-md rounded-lg px-2 py-1 border border-white/20 shadow-lg">
                <div className="flex items-center">
                  <Star className="w-3 h-3 text-orange-400 mr-1" />
                  <div className="font-bold text-white text-xs">{currentRank}</div>
                </div>
              </div>

              {/* Online - Compact */}
              <div className="bg-white/10 backdrop-blur-md rounded-lg px-2 py-1 border border-white/20 shadow-lg">
                <div className="flex items-center">
                  <Users className="w-3 h-3 text-green-400 mr-1" />
                  <div className="font-bold text-white text-xs">1.2K</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Right Side - Hidden on mobile to save space */}
        <div className="hidden lg:block w-20 lg:w-64"></div>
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