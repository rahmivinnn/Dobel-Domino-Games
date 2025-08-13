import { useState } from "react";
import UnityButton from "../ui/UnityButton";
import { Play, Trophy, Gift, Settings, Star, Coins, Gem, Users, Clock, Zap, X, Crown, ShoppingBag } from "lucide-react";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { useEconomy } from "../../lib/stores/useEconomy";
import PlayerProfile from "./PlayerProfile";
import DominoGameLive from "../domino/DominoGameLive";
import NewDominoGame from "../game/NewDominoGame";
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

  // Show new game component if newgame view is selected
  if (currentView === 'newgame') {
    return (
      <NewDominoGame onBack={handleBackToMenu} />
    );
  }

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
            {/* Modern Avatar with Glassmorphism */}
            <div className="relative mr-2 lg:mr-4">
              <div className="w-8 lg:w-14 h-8 lg:h-14 rounded-2xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 p-0.5 shadow-xl">
                <div className="w-full h-full rounded-2xl bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-xl border border-white/20 flex items-center justify-center">
                  <div className="text-lg lg:text-2xl font-bold bg-gradient-to-r from-white to-gray-100 bg-clip-text text-transparent">
                    {profile.id.toString().padStart(2, '0')}
                  </div>
                </div>
              </div>
              <div className="absolute -top-1 -right-1 w-3 lg:w-5 h-3 lg:h-5 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>
            </div>
            
            {/* Modern Player Name & Stats */}
            <div className="text-white">
              <div className="text-sm lg:text-xl font-black bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent drop-shadow-2xl leading-none mb-1 lg:mb-2">
                Player {profile.id}
              </div>
              <div className="flex items-center gap-1 lg:gap-2 text-xs lg:text-sm">
                <div className="flex items-center bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl px-2 lg:px-3 py-1 font-bold text-white shadow-lg border border-blue-300/30">
                  <Star className="w-2 lg:w-3 h-2 lg:h-3 mr-1" />
                  <span className="text-xs lg:text-sm">{level}</span>
                </div>
                <div className="flex items-center bg-gradient-to-r from-orange-500 to-red-500 rounded-xl px-2 lg:px-3 py-1 font-bold text-white shadow-lg border border-orange-300/30">
                  <Crown className="w-2 lg:w-3 h-2 lg:h-3 mr-1" />
                  <span className="text-xs lg:text-sm">{currentRank}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Center - Empty Space */}
          <div className="flex-1 flex justify-center">
            {/* Logo removed per user request */}
          </div>

          {/* Modern Currency Display */}
          <div className="flex items-center gap-1 lg:gap-2">
            {/* Coins with Modern Design */}
            <div className="bg-gradient-to-br from-yellow-400/20 to-amber-500/20 backdrop-blur-xl rounded-2xl px-2 lg:px-4 py-1 lg:py-2 border border-yellow-400/30 shadow-xl hover:scale-105 transition-transform">
              <div className="flex items-center text-white">
                <div className="w-4 lg:w-6 h-4 lg:h-6 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center mr-1 lg:mr-2 shadow-lg">
                  <Coins className="w-2 lg:w-3 h-2 lg:h-3 text-white" />
                </div>
                <span className="font-black text-xs lg:text-base bg-gradient-to-r from-yellow-300 to-amber-200 bg-clip-text text-transparent">
                  {coins.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Gems with Modern Design */}
            <div className="bg-gradient-to-br from-purple-400/20 to-pink-500/20 backdrop-blur-xl rounded-2xl px-2 lg:px-4 py-1 lg:py-2 border border-purple-400/30 shadow-xl hover:scale-105 transition-transform">
              <div className="flex items-center text-white">
                <div className="w-4 lg:w-6 h-4 lg:h-6 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mr-1 lg:mr-2 shadow-lg">
                  <Gem className="w-2 lg:w-3 h-2 lg:h-3 text-white" />
                </div>
                <span className="font-black text-xs lg:text-base bg-gradient-to-r from-purple-300 to-pink-200 bg-clip-text text-transparent">
                  {gems.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Level with Modern Design */}
            <div className="bg-gradient-to-br from-blue-400/20 to-cyan-500/20 backdrop-blur-xl rounded-2xl px-2 lg:px-4 py-1 lg:py-2 border border-blue-400/30 shadow-xl hover:scale-105 transition-transform">
              <div className="flex items-center text-white">
                <div className="w-4 lg:w-6 h-4 lg:h-6 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mr-1 lg:mr-2 shadow-lg">
                  <Star className="w-2 lg:w-3 h-2 lg:h-3 text-white" />
                </div>
                <span className="font-black text-xs lg:text-base bg-gradient-to-r from-blue-300 to-cyan-200 bg-clip-text text-transparent">
                  {level}
                </span>
              </div>
            </div>

            {/* Modern Settings */}
            <div className="group relative bg-gradient-to-br from-gray-500/20 via-slate-400/15 to-zinc-500/20 backdrop-blur-xl rounded-2xl p-2 lg:p-3 border-2 border-gray-400/30 hover:border-gray-300/60 transition-all duration-300 cursor-pointer shadow-xl hover:scale-105 hover:shadow-gray-500/25">
              <div className="w-4 lg:w-6 h-4 lg:h-6 rounded-lg bg-gradient-to-br from-gray-400 to-zinc-500 flex items-center justify-center shadow-lg group-hover:shadow-gray-400/50 transition-all duration-300">
                <Settings className="w-2 lg:w-3 h-2 lg:h-3 text-white" />
              </div>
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
            {/* Modern Game Modes Grid - Futuristic Design */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 lg:gap-4 mb-4 lg:mb-8">
              {/* Casual Mode - Modern Card */}
              <div 
                className="group relative bg-gradient-to-br from-emerald-500/20 via-green-500/15 to-teal-600/20 backdrop-blur-xl rounded-3xl p-3 lg:p-6 border-2 border-emerald-400/30 cursor-pointer hover:border-emerald-300/60 transition-all duration-500 shadow-2xl hover:scale-105 hover:shadow-emerald-500/25 overflow-hidden"
                onClick={() => handleGameMode('casual')}
              >
                {/* Background gradient animation */}
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-400/10 via-transparent to-green-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="relative z-10 text-center">
                  <div className="w-12 lg:w-20 h-12 lg:h-20 rounded-2xl bg-gradient-to-br from-emerald-400 via-green-500 to-teal-600 flex items-center justify-center mx-auto mb-3 lg:mb-4 shadow-xl group-hover:shadow-emerald-400/50 transition-all duration-300">
                    <Play className="w-6 lg:w-10 h-6 lg:h-10 text-white" />
                  </div>
                  <h3 className="text-sm lg:text-xl font-black bg-gradient-to-r from-emerald-300 via-green-200 to-teal-200 bg-clip-text text-transparent mb-1 lg:mb-2">
                    CASUAL
                  </h3>
                  <div className="hidden lg:block">
                    <p className="text-emerald-200 text-xs lg:text-sm mb-1 font-bold">Entry: FREE</p>
                    <p className="text-emerald-300/80 text-xs font-medium">🪙75 Coins • 💰100 XP</p>
                  </div>
                </div>
              </div>

              {/* Tournament - Premium Card */}
              <div 
                className="group relative bg-gradient-to-br from-purple-600/20 via-violet-500/15 to-fuchsia-600/20 backdrop-blur-xl rounded-3xl p-3 lg:p-6 border-2 border-purple-400/30 cursor-pointer hover:border-purple-300/60 transition-all duration-500 shadow-2xl hover:scale-105 hover:shadow-purple-500/25 overflow-hidden"
                onClick={() => handleGameMode('tournament')}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-purple-400/10 via-transparent to-fuchsia-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="relative z-10 text-center">
                  <div className="w-12 lg:w-20 h-12 lg:h-20 rounded-2xl bg-gradient-to-br from-purple-500 via-violet-600 to-fuchsia-600 flex items-center justify-center mx-auto mb-3 lg:mb-4 shadow-xl group-hover:shadow-purple-400/50 transition-all duration-300">
                    <Trophy className="w-6 lg:w-10 h-6 lg:h-10 text-white" />
                  </div>
                  <h3 className="text-sm lg:text-xl font-black bg-gradient-to-r from-purple-300 via-violet-200 to-fuchsia-200 bg-clip-text text-transparent mb-1 lg:mb-2">
                    TOURNAMENT
                  </h3>
                  <div className="hidden lg:block">
                    <p className="text-purple-200 text-xs lg:text-sm mb-1 font-bold">Entry: 💎50 Gems</p>
                    <p className="text-purple-300/80 text-xs font-medium">🪙500 Coins • 💰500 XP</p>
                  </div>
                </div>
              </div>

              {/* Ranked Match - Competitive Card */}
              <div 
                className="group relative bg-gradient-to-br from-red-600/20 via-orange-500/15 to-amber-600/20 backdrop-blur-xl rounded-3xl p-3 lg:p-6 border-2 border-red-400/30 cursor-pointer hover:border-red-300/60 transition-all duration-500 shadow-2xl hover:scale-105 hover:shadow-red-500/25 overflow-hidden"
                onClick={() => handleGameMode('ranked')}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-red-400/10 via-transparent to-amber-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="relative z-10 text-center">
                  <div className="w-12 lg:w-20 h-12 lg:h-20 rounded-2xl bg-gradient-to-br from-red-500 via-orange-600 to-amber-600 flex items-center justify-center mx-auto mb-3 lg:mb-4 shadow-xl group-hover:shadow-red-400/50 transition-all duration-300">
                    <Zap className="w-6 lg:w-10 h-6 lg:h-10 text-white" />
                  </div>
                  <h3 className="text-sm lg:text-xl font-black bg-gradient-to-r from-red-300 via-orange-200 to-amber-200 bg-clip-text text-transparent mb-1 lg:mb-2">
                    RANKED
                  </h3>
                  <div className="hidden lg:block">
                    <p className="text-red-200 text-xs lg:text-sm mb-1 font-bold">Entry: FREE</p>
                    <p className="text-red-300/80 text-xs font-medium">📈25 RP • 🪙100 Coins</p>
                  </div>
                </div>
              </div>

              {/* Training - Learning Card */}
              <div 
                className="group relative bg-gradient-to-br from-blue-600/20 via-cyan-500/15 to-indigo-600/20 backdrop-blur-xl rounded-3xl p-3 lg:p-6 border-2 border-blue-400/30 cursor-pointer hover:border-blue-300/60 transition-all duration-500 shadow-2xl hover:scale-105 hover:shadow-blue-500/25 overflow-hidden"
                onClick={() => handleGameMode('training')}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-400/10 via-transparent to-indigo-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                
                <div className="relative z-10 text-center">
                  <div className="w-12 lg:w-20 h-12 lg:h-20 rounded-2xl bg-gradient-to-br from-blue-500 via-cyan-600 to-indigo-600 flex items-center justify-center mx-auto mb-3 lg:mb-4 shadow-xl group-hover:shadow-blue-400/50 transition-all duration-300">
                    <Users className="w-6 lg:w-10 h-6 lg:h-10 text-white" />
                  </div>
                  <h3 className="text-sm lg:text-xl font-black bg-gradient-to-r from-blue-300 via-cyan-200 to-indigo-200 bg-clip-text text-transparent mb-1 lg:mb-2">
                    TRAINING
                  </h3>
                  <div className="hidden lg:block">
                    <p className="text-blue-200 text-xs lg:text-sm mb-1 font-bold">Entry: FREE</p>
                    <p className="text-blue-300/80 text-xs font-medium">🪙37 Coins • 💰50 XP</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modern Bottom Navigation */}
            <div className="flex justify-center items-center space-x-2 lg:space-x-4 mt-2 lg:mt-6">
              {/* Daily Rewards - Modern */}
              <div 
                onClick={() => setShowDailyRewards(true)}
                className="group relative bg-gradient-to-br from-yellow-500/20 via-amber-400/15 to-orange-500/20 backdrop-blur-xl rounded-2xl px-3 lg:px-6 py-2 lg:py-3 border-2 border-yellow-400/30 hover:border-yellow-300/60 transition-all duration-300 cursor-pointer shadow-xl hover:scale-105 hover:shadow-yellow-500/25"
              >
                <div className="flex items-center">
                  <div className="w-6 lg:w-8 h-6 lg:h-8 rounded-xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center mr-2 lg:mr-3 shadow-lg group-hover:shadow-yellow-400/50 transition-all duration-300">
                    <Gift className="w-3 lg:w-4 h-3 lg:h-4 text-white" />
                  </div>
                  <div className="font-black text-white text-xs lg:text-sm bg-gradient-to-r from-yellow-200 to-amber-100 bg-clip-text text-transparent">
                    DAILY
                  </div>
                  {dailyLoginStreak > 0 && (
                    <div className="ml-1 lg:ml-2 w-2 lg:w-3 h-2 lg:h-3 bg-gradient-to-r from-red-500 to-pink-500 rounded-full animate-pulse shadow-lg"></div>
                  )}
                </div>
              </div>

              {/* New Game Mode Selector */}
              <div 
                onClick={() => setCurrentView('newgame')}
                className="bg-gradient-to-r from-emerald-500/20 to-green-500/20 backdrop-blur-md rounded-lg px-2 py-1 border border-emerald-400/30 hover:bg-emerald-500/30 transition-all cursor-pointer shadow-lg"
              >
                <div className="flex items-center">
                  <Crown className="w-3 h-3 text-emerald-400 mr-1" />
                  <div className="font-bold text-white text-xs">NEW</div>
                </div>
              </div>
              
              {/* Classic Game Mode Selector */}
              <div 
                onClick={() => setShowModeSelector(true)}
                className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 backdrop-blur-md rounded-lg px-2 py-1 border border-purple-400/30 hover:bg-purple-500/30 transition-all cursor-pointer shadow-lg"
              >
                <div className="flex items-center">
                  <Play className="w-3 h-3 text-purple-400 mr-1" />
                  <div className="font-bold text-white text-xs">OLD</div>
                </div>
              </div>

              {/* Store - Premium */}
              <div 
                onClick={() => setShowGameStore(true)}
                className="group relative bg-gradient-to-br from-purple-500/20 via-violet-400/15 to-fuchsia-500/20 backdrop-blur-xl rounded-2xl px-3 lg:px-6 py-2 lg:py-3 border-2 border-purple-400/30 hover:border-purple-300/60 transition-all duration-300 cursor-pointer shadow-xl hover:scale-105 hover:shadow-purple-500/25"
              >
                <div className="flex items-center">
                  <div className="w-6 lg:w-8 h-6 lg:h-8 rounded-xl bg-gradient-to-br from-purple-500 to-fuchsia-600 flex items-center justify-center mr-2 lg:mr-3 shadow-lg group-hover:shadow-purple-400/50 transition-all duration-300">
                    <ShoppingBag className="w-3 lg:w-4 h-3 lg:h-4 text-white" />
                  </div>
                  <div className="font-black text-white text-xs lg:text-sm bg-gradient-to-r from-purple-200 to-fuchsia-100 bg-clip-text text-transparent">
                    STORE
                  </div>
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