import { useState, useEffect } from "react";
import UnityButton from "../ui/UnityButton";
import { Play, Trophy, Gift, Settings, Star, Coins, Gem, Users, Clock, Zap, X, Volume2, VolumeX } from "lucide-react";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { useAudio } from "../../lib/stores/useAudio";
import PlayerProfile from "./PlayerProfile";
import DominoGameLive from "../domino/DominoGameLive";

export default function CleanMainMenu() {
  const { profile } = usePlayerData();
  const { initAudio, playBackgroundMusic, playButtonClick, toggleMute, isMuted } = useAudio();
  const [showProfile, setShowProfile] = useState(false);
  const [currentGameMode, setCurrentGameMode] = useState<string | null>(null);
  const [showModePopup, setShowModePopup] = useState<string | null>(null);

  // Initialize audio when component mounts
  useEffect(() => {
    initAudio();
    // Auto-start background music after a short delay
    setTimeout(() => {
      playBackgroundMusic();
    }, 1000);
  }, [initAudio, playBackgroundMusic]);

  const handleGameMode = (mode: 'casual' | 'ranked' | 'tournament' | 'training') => {
    console.log(`Starting ${mode} mode...`);
    playButtonClick(); // Play sound effect
    setShowModePopup(mode);
  };

  const handleStartGame = (mode: 'casual' | 'ranked' | 'tournament' | 'training') => {
    setShowModePopup(null);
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
        mode={currentGameMode as 'casual' | 'ranked' | 'tournament' | 'training'} 
        onBack={handleBackToMenu} 
      />
    );
  }

  return (
    <div 
      className="relative overflow-hidden"
      style={{
        backgroundImage: 'url(/images/village-background-bright.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        width: '1600px',
        height: '720px',
        minWidth: '1600px',
        minHeight: '720px',
        maxWidth: '1600px',
        maxHeight: '720px',
        position: 'fixed',
        top: '0',
        left: '0'
      }}
    >
      {/* Profile Modal - Exactly Fit 1600x720 */}
      {showProfile && (
        <div className="fixed bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center" style={{ width: '1600px', height: '720px', top: '0', left: '0' }}>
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
                  <span>{profile.level}</span>
                </div>
                <div className="flex items-center bg-yellow-500/80 rounded-full px-1 lg:px-2 py-0.5 font-bold text-white drop-shadow">
                  <Zap className="w-2 lg:w-3 h-2 lg:h-3 mr-0.5 lg:mr-1" />
                  <span>{profile.xp}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Center - Logo */}
          <div className="flex-1 flex justify-center">
            <img 
              src="/images/domino-santai-logo.png" 
              alt="Domino Santai"
              className="h-8 lg:h-16 object-contain drop-shadow-2xl"
            />
          </div>

          {/* Right - Currency */}
          <div className="flex items-center gap-1 lg:gap-3">
            {/* Coins */}
            <div className="bg-white/15 backdrop-blur-md rounded-lg lg:rounded-xl px-2 lg:px-4 py-1 lg:py-2 border border-white/20 shadow-lg">
              <div className="flex items-center text-white">
                <Coins className="w-3 lg:w-5 h-3 lg:h-5 text-yellow-400 mr-1 lg:mr-2 drop-shadow" />
                <span className="font-bold text-xs lg:text-base drop-shadow-lg">{profile.coins.toLocaleString()}</span>
              </div>
            </div>

            {/* Gems */}
            <div className="bg-white/15 backdrop-blur-md rounded-lg lg:rounded-xl px-2 lg:px-4 py-1 lg:py-2 border border-white/20 shadow-lg">
              <div className="flex items-center text-white">
                <Gem className="w-3 lg:w-5 h-3 lg:h-5 text-purple-400 mr-1 lg:mr-2 drop-shadow" />
                <span className="font-bold text-xs lg:text-base drop-shadow-lg">{profile.gems.toLocaleString()}</span>
              </div>
            </div>

            {/* Audio Toggle */}
            <div 
              className="bg-white/15 backdrop-blur-md rounded-lg lg:rounded-xl p-1 lg:p-2 border border-white/20 shadow-lg hover:bg-white/25 transition-colors cursor-pointer"
              onClick={() => {
                playButtonClick();
                toggleMute();
              }}
            >
              {isMuted ? 
                <VolumeX className="w-4 lg:w-6 h-4 lg:h-6 text-red-400 drop-shadow" /> :
                <Volume2 className="w-4 lg:w-6 h-4 lg:h-6 text-green-400 drop-shadow" />
              }
            </div>

            {/* Settings */}
            <div 
              className="bg-white/15 backdrop-blur-md rounded-lg lg:rounded-xl p-1 lg:p-2 border border-white/20 shadow-lg hover:bg-white/25 transition-colors cursor-pointer"
              onClick={() => playButtonClick()}
            >
              <Settings className="w-4 lg:w-6 h-4 lg:h-6 text-white drop-shadow" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area - TV di Kiri, Menu di Kanan - Fit 1600x720 */}
      <div className="absolute inset-0 pt-16 pb-4 flex" style={{ width: '1600px', height: '720px' }}>
        {/* Left Side - TV Domino Santai - Smaller */}
        <div className="w-1/4 flex items-center justify-center pl-2">
          {/* TV Frame - Smaller */}
          <div className="relative opacity-90">
            {/* TV Outer Frame - Compact */}
            <div className="bg-gradient-to-br from-gray-800 via-gray-900 to-black rounded-xl p-2 shadow-xl border-2 border-gray-700">
              {/* TV Screen - Smaller */}
              <div className="bg-black rounded-lg p-1 shadow-inner border border-gray-600">
                {/* TV Content - Proper DOMINO SANTAI Display */}
                <div className="relative rounded" style={{ width: '180px', height: '120px', background: 'linear-gradient(135deg, #8B4513 0%, #CD853F 30%, #DEB887 70%, #F4A460 100%)' }}>
                  {/* Background Pattern */}
                  <div className="absolute inset-0 opacity-20" style={{
                    backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 8px, rgba(139, 69, 19, 0.3) 8px, rgba(139, 69, 19, 0.3) 16px)'
                  }}></div>
                  
                  {/* Main Logo Panel */}
                  <div className="absolute top-2 left-2 right-2 bg-gradient-to-br from-amber-700 to-orange-800 rounded-lg p-2 shadow-lg border-2 border-yellow-400">
                    {/* Domino Tiles Grid */}
                    <div className="grid grid-cols-2 gap-1 mb-2">
                      <div className="bg-amber-900 rounded p-1 flex flex-col">
                        <div className="flex justify-between">
                          <div className="w-1 h-1 bg-white rounded-full"></div>
                          <div className="w-1 h-1 bg-white rounded-full"></div>
                        </div>
                        <div className="w-full h-px bg-amber-700 my-1"></div>
                        <div className="flex justify-between">
                          <div className="w-1 h-1 bg-white rounded-full"></div>
                          <div className="w-1 h-1 bg-white rounded-full"></div>
                        </div>
                      </div>
                      <div className="bg-amber-900 rounded p-1 flex flex-col">
                        <div className="flex justify-center">
                          <div className="w-1 h-1 bg-white rounded-full"></div>
                        </div>
                        <div className="w-full h-px bg-amber-700 my-1"></div>
                        <div className="flex justify-between">
                          <div className="w-1 h-1 bg-white rounded-full"></div>
                          <div className="w-1 h-1 bg-white rounded-full"></div>
                          <div className="w-1 h-1 bg-white rounded-full"></div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Title Text */}
                    <div className="bg-gradient-to-r from-red-700 to-red-800 rounded px-2 py-1">
                      <div className="text-yellow-300 font-bold text-xs text-center leading-none">
                        DOMINO SANTAI
                      </div>
                    </div>
                  </div>
                  
                  {/* Character */}
                  <div className="absolute bottom-0 right-1">
                    <img 
                      src="/images/female-character.png"
                      alt="Game Host"
                      className="w-12 h-16 object-contain"
                    />
                  </div>
                  
                  {/* Live Indicator */}
                  <div className="absolute top-1 right-1 bg-red-600 rounded px-1 py-0.5 flex items-center">
                    <div className="w-1 h-1 bg-white rounded-full animate-pulse mr-1"></div>
                    <span className="text-white text-xs font-bold">LIVE</span>
                  </div>
                </div>
              </div>
              
              {/* TV Stand - Smaller */}
              <div className="flex justify-center mt-1">
                <div className="w-6 h-2 bg-gradient-to-b from-gray-700 to-gray-900 rounded-b border border-gray-600"></div>
              </div>
            </div>
            
            {/* TV Reflection Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-transparent rounded-xl pointer-events-none"></div>
          </div>
        </div>
        
        {/* Right Side - Game Mode Cards - More Space */}
        <div className="w-3/4 flex items-center justify-center px-1 lg:px-4">
          <div className="w-full max-w-5xl">
            {/* Game Modes Grid - More Space for Buttons */}
            <div className="grid grid-cols-4 gap-2 lg:gap-4 mb-2 lg:mb-4">
              {/* Casual Mode - Proper Size */}
              <div 
                className="bg-white/20 backdrop-blur-md rounded-xl p-3 border border-green-400/50 cursor-pointer hover:bg-white/30 transition-colors shadow-lg"
                onClick={() => handleGameMode('casual')}
              >
                <div className="text-center">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-2 shadow-sm">
                    <img src="/images/pairing-icon.png" alt="Casual Mode" className="w-10 h-10 object-contain" />
                  </div>
                  <h3 className="text-sm font-bold text-white drop-shadow-lg mb-1 leading-none">Casual</h3>
                  <p className="text-white/90 text-xs mb-1 font-semibold drop-shadow">Entry: Gratis • +100 XP</p>
                  <p className="text-white/80 text-xs font-medium drop-shadow">Farming XP tanpa risiko</p>
                </div>
              </div>

              {/* Tournament - Proper Size */}
              <div 
                className="bg-white/20 backdrop-blur-md rounded-xl p-3 border border-purple-400/50 cursor-pointer hover:bg-white/30 transition-colors shadow-lg"
                onClick={() => handleGameMode('tournament')}
              >
                <div className="text-center">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-2 shadow-sm">
                    <img src="/images/tournament-icon.png" alt="Tournament" className="w-10 h-10 object-contain" />
                  </div>
                  <h3 className="text-sm font-bold text-white drop-shadow-lg mb-1 leading-none">Tournament</h3>
                  <p className="text-white/90 text-xs mb-1 font-semibold drop-shadow">Entry: Koin/Permata</p>
                  <p className="text-white/80 text-xs font-medium drop-shadow">Hadiah: Permata + Badge</p>
                </div>
              </div>

              {/* Ranked Match - Proper Size */}
              <div 
                className="bg-white/20 backdrop-blur-md rounded-xl p-3 border border-red-400/50 cursor-pointer hover:bg-white/30 transition-colors shadow-lg"
                onClick={() => handleGameMode('ranked')}
              >
                <div className="text-center">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-2 shadow-sm">
                    <img src="/images/ranked-icon.png" alt="Ranked Match" className="w-10 h-10 object-contain" />
                  </div>
                  <h3 className="text-sm font-bold text-white drop-shadow-lg mb-1 leading-none">Ranked</h3>
                  <p className="text-white/90 text-xs mb-1 font-semibold drop-shadow">Entry: Koin • ±25 Rank</p>
                  <p className="text-white/80 text-xs font-medium drop-shadow">Matchmaking MMR</p>
                </div>
              </div>

              {/* Training - Proper Size */}
              <div 
                className="bg-white/20 backdrop-blur-md rounded-xl p-3 border border-green-400/50 cursor-pointer hover:bg-white/30 transition-colors shadow-lg"
                onClick={() => handleGameMode('training')}
              >
                <div className="text-center">
                  <div className="w-12 h-12 rounded-lg flex items-center justify-center mx-auto mb-2 shadow-sm">
                    <img src="/images/training-icon.png" alt="Training" className="w-10 h-10 object-contain" />
                  </div>
                  <h3 className="text-sm font-bold text-white drop-shadow-lg mb-1 leading-none">Training</h3>
                  <p className="text-white/90 text-xs mb-1 font-semibold drop-shadow">Entry: Gratis • 1 vs AI</p>
                  <p className="text-white/80 text-xs font-medium drop-shadow">Latihan skill • 50% XP</p>
                </div>
              </div>
            </div>

            {/* Bottom Status Bar - Minimal Space */}
            <div className="flex justify-center items-center space-x-1 mt-0 lg:mt-4">
              {/* Daily - Compact */}
              <div className="bg-white/10 backdrop-blur-md rounded-lg px-2 py-1 border border-white/20 hover:bg-white/15 transition-all cursor-pointer shadow-lg">
                <div className="flex items-center">
                  <Gift className="w-3 h-3 text-yellow-400 mr-1" />
                  <div className="font-bold text-white text-xs">Daily</div>
                </div>
              </div>

              {/* Leaderboard - Compact */}
              <div className="bg-white/10 backdrop-blur-md rounded-lg px-2 py-1 border border-white/20 hover:bg-white/15 transition-all cursor-pointer shadow-lg">
                <div className="flex items-center">
                  <Star className="w-3 h-3 text-purple-400 mr-1" />
                  <div className="font-bold text-white text-xs">Rank</div>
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
      </div>

      {/* Game-Style Mode Selection Popup - Exactly Fit 1600x720 */}
      {showModePopup && (
        <div className="fixed bg-black/80 backdrop-blur-md flex items-center justify-center z-50" style={{ width: '1600px', height: '720px', top: '0', left: '0' }}>
          {/* Main Popup Container - Perfect Fit */}
          <div className={`relative bg-gradient-to-br ${getModeInfo(showModePopup).bgColor} rounded-xl shadow-xl border-3 border-yellow-300 overflow-hidden animate-in zoom-in-95 duration-300`} style={{ width: '800px', height: '450px' }}>
            
            {/* Decorative Header Border */}
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-yellow-300 via-yellow-400 to-yellow-300 animate-pulse"></div>
            
            {/* Close Button - Fixed Position */}
            <div className="absolute top-3 right-3 z-10">
              <button 
                onClick={() => {
                  playButtonClick();
                  setShowModePopup(null);
                }}
                className="bg-red-500 hover:bg-red-600 rounded-full p-2 transition-all duration-200 shadow-2xl border-2 border-white transform hover:scale-110"
              >
                <X className="w-4 h-4 text-white" />
              </button>
            </div>

            {/* Animated Background Decoration */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-8 left-8 w-16 h-16 bg-white rounded-full animate-pulse"></div>
              <div className="absolute bottom-8 right-8 w-12 h-12 bg-white rounded-full animate-pulse delay-300"></div>
              <div className="absolute top-1/2 left-1/4 w-8 h-8 bg-white rounded-full animate-pulse delay-500"></div>
            </div>

            {/* Main Content - Compact Layout untuk Fit 1 Layar */}
            <div className="relative p-3 h-full flex">
              {/* Left Side - Icon + Character - Smaller */}
              <div className="w-1/4 flex flex-col items-center justify-center">
                {/* Mode Icon - Smaller */}
                <div className="inline-flex items-center justify-center w-12 h-12 bg-white/20 rounded-full mb-2 border-2 border-white/30 shadow-lg">
                  {showModePopup === 'casual' && <Zap className="w-6 h-6 text-white" />}
                  {showModePopup === 'ranked' && <Trophy className="w-6 h-6 text-white" />}
                  {showModePopup === 'tournament' && <Star className="w-6 h-6 text-white" />}
                  {showModePopup === 'training' && <Play className="w-6 h-6 text-white" />}
                </div>
                
                {/* Character Display - Smaller */}
                <div className="relative">
                  <img 
                    src={getModeInfo(showModePopup).character}
                    alt="Character"
                    className="w-20 h-24 object-contain drop-shadow-xl"
                  />
                </div>
              </div>

              {/* Right Side - Info and Buttons - Compact */}
              <div className="w-3/4 flex flex-col justify-center pl-3">
                {/* Title - Smaller */}
                <h2 className="text-xl font-black text-white mb-1 drop-shadow-xl tracking-wide">
                  {getModeInfo(showModePopup).title.toUpperCase()}
                </h2>
                <p className="text-white/90 text-sm font-bold drop-shadow-lg mb-3">
                  {getModeInfo(showModePopup).description}
                </p>

                {/* Info Cards - Compact Grid */}
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {getModeInfo(showModePopup).details.map((detail, index) => (
                    <div key={index} className="bg-black/30 backdrop-blur-sm rounded p-2 border border-white/20 shadow-lg">
                      <p className="text-white font-medium text-xs flex items-center">
                        <div className="w-1.5 h-1.5 bg-yellow-400 rounded-full mr-2 flex-shrink-0"></div>
                        <span className="leading-tight">{detail.replace('•', '').trim()}</span>
                      </p>
                    </div>
                  ))}
                </div>

                {/* Action Buttons - Compact */}
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => {
                      playButtonClick();
                      setShowModePopup(null);
                    }}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-lg transition-all duration-200 shadow-lg border border-gray-400 text-sm"
                  >
                    ❌ BATAL
                  </button>
                  <button
                    onClick={() => {
                      playButtonClick();
                      handleStartGame(showModePopup as 'casual' | 'ranked' | 'tournament' | 'training');
                    }}
                    className="px-4 py-2 bg-yellow-500 hover:bg-yellow-400 text-black font-black rounded-lg transition-all duration-200 shadow-xl border border-yellow-300 text-sm"
                  >
                    🚀 {getModeInfo(showModePopup).buttonText.toUpperCase()}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}