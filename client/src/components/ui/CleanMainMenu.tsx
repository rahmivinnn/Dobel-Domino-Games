import { useState } from "react";
import UnityButton from "../ui/UnityButton";
import { Play, Trophy, Gift, Settings, Star, Coins, Gem, Users, Clock, Zap, X } from "lucide-react";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import PlayerProfile from "./PlayerProfile";
import DominoGameLive from "../domino/DominoGameLive";

export default function CleanMainMenu() {
  const { profile } = usePlayerData();
  const [showProfile, setShowProfile] = useState(false);
  const [currentGameMode, setCurrentGameMode] = useState<string | null>(null);
  const [showModePopup, setShowModePopup] = useState<string | null>(null);

  const handleGameMode = (mode: 'casual' | 'ranked' | 'tournament' | 'training') => {
    console.log(`Starting ${mode} mode...`);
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
        character: "/images/character-wave.png",
        description: "Mode santai untuk farming XP tanpa risiko rank!",
        details: [
          "• Entry: Gratis",
          "• Reward: +100 XP (Menang)",
          "• Tidak ada risiko rank turun",
          "• Perfect untuk pemula"
        ],
        buttonText: "Mulai Bermain Santai",
        bgColor: "from-green-400 to-emerald-500"
      },
      tournament: {
        title: "Tournament Mode",
        character: "/images/character-ready.png", 
        description: "Kompetisi bracket dengan hadiah eksklusif!",
        details: [
          "• Entry: Koin/Permata",
          "• Format: Bracket 8-64 pemain",
          "• Hadiah: Permata + Badge eksklusif",
          "• Ranking global"
        ],
        buttonText: "Join Tournament",
        bgColor: "from-purple-400 to-violet-500"
      },
      ranked: {
        title: "Ranked/Kompetitif",
        character: "/images/character-thinking.png",
        description: "Pertandingan serius dengan MMR dan season ranking!",
        details: [
          "• Entry: Koin",
          "• Reward: ±25 Rank Points + XP",
          "• Matchmaking berdasarkan MMR",
          "• Season reset setiap 30 hari"
        ],
        buttonText: "Mulai Ranked Match",
        bgColor: "from-red-400 to-pink-500"
      },
      training: {
        title: "Training/Practice",
        character: "/images/character-normal.png",
        description: "Latihan melawan AI atau private room!",
        details: [
          "• Entry: Gratis",
          "• Mode: 1 vs AI atau Private Room", 
          "• Reward: 50% XP dari casual mode",
          "• Perfect untuk belajar strategi"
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
      className="w-full h-screen relative overflow-hidden"
      style={{
        backgroundImage: 'url(/images/village-background-bright.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        minWidth: '1600px',
        minHeight: '720px',
        maxHeight: '100vh'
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
            <div className="w-10 lg:w-14 h-10 lg:h-14 rounded-full overflow-hidden mr-2 lg:mr-4 border-2 border-white/30 shadow-md">
              <img 
                src="/images/character-brown-female.png"
                alt="Player Avatar"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-left">
              <div className="font-bold text-white text-sm lg:text-lg">{profile.username}</div>
              <div className="text-white/70 text-xs lg:text-sm flex items-center">
                Level {profile.level} • {profile.xp} XP
              </div>
            </div>
          </div>

          {/* Right - Currency and Settings - Mobile Compact */}
          <div className="flex items-center space-x-1 lg:space-x-3">
            {/* Coins - Compact */}
            <div className="flex items-center bg-white/10 backdrop-blur-md rounded-lg lg:rounded-xl px-2 lg:px-4 py-1 lg:py-2 border border-white/20 shadow-lg">
              <Coins className="w-4 lg:w-5 h-4 lg:h-5 text-yellow-400 mr-1 lg:mr-2" />
              <span className="font-bold text-white text-xs lg:text-sm">{Math.floor(profile.coins/1000)}K</span>
            </div>

            {/* Gems - Compact */}
            <div className="flex items-center bg-white/10 backdrop-blur-md rounded-lg lg:rounded-xl px-2 lg:px-4 py-1 lg:py-2 border border-white/20 shadow-lg">
              <Gem className="w-4 lg:w-5 h-4 lg:h-5 text-purple-400 mr-1 lg:mr-2" />
              <span className="font-bold text-white text-xs lg:text-sm">{profile.gems}</span>
            </div>

            {/* Settings - Compact */}
            <div className="bg-white/10 backdrop-blur-md rounded-lg lg:rounded-xl p-2 lg:p-3 border border-white/20 hover:bg-white/15 transition-all cursor-pointer shadow-lg">
              <Settings className="w-4 lg:w-6 h-4 lg:h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Ultra Mobile Fit */}
      <div className="flex h-screen p-1 lg:p-4 pt-12 lg:pt-20">
        
        {/* Left Side - Ultra Compact */}
        <div className="w-20 lg:w-64 flex items-center justify-start pl-1 lg:pl-2">
          <div className="relative flex items-center gap-2 lg:gap-3">
            {/* Domino Preview - Realistic Style */}
            <div className="relative">
              {/* Wooden Table Base - Ultra Compact */}
              <div className="bg-gradient-to-br from-amber-700 to-amber-900 rounded-lg lg:rounded-2xl p-1 lg:p-4 border lg:border-4 shadow-2xl" style={{ borderColor: '#8B4513' }}>
                <div className="text-center mb-1 lg:mb-3">
                  <img 
                    src="/images/domino-santai-logo.png" 
                    alt="DOMINO SANTAI" 
                    className="w-12 h-8 lg:w-20 lg:h-12 object-contain drop-shadow-lg"
                  />
                </div>
                
                {/* Green Felt Table - Ultra Compact */}
                <div className="bg-gradient-to-br from-green-700 via-green-800 to-green-900 rounded-lg lg:rounded-xl p-1 lg:p-4 relative overflow-hidden shadow-inner border border-green-600">
                  {/* Felt texture overlay */}
                  <div className="absolute inset-0 opacity-30" style={{
                    backgroundImage: `repeating-radial-gradient(circle at 0 0, transparent 0, rgba(34, 197, 94, 0.1) 2px, transparent 4px)`
                  }}></div>
                  
                  {/* Authentic Indonesian Batik Domino Chain Layout - Compact */}
                  <div className="relative">
                    {/* Center domino line - Ultra Small */}
                    <div className="flex items-center justify-center space-x-0 lg:space-x-1 mb-1 lg:mb-2">
                      {/* Batik Domino Cards - Tiny for Mobile */}
                      {[0, 1, 2].map((i) => (
                        <div 
                          key={i}
                          className={`w-3 lg:w-8 h-5 lg:h-12 ${i === 0 ? 'transform rotate-3' : i === 2 ? 'transform -rotate-2' : ''}`}
                        >
                          <img 
                            src="/images/batik-domino-card.png"
                            alt="Batik Domino Card"
                            className="w-full h-full object-contain drop-shadow-lg"
                          />
                        </div>
                      ))}
                    </div>

                    {/* Player's hand preview - Hidden on mobile */}
                    <div className="hidden lg:flex items-center justify-center space-x-1 mt-3">
                      <div className="text-xs text-green-200 opacity-75">Your Hand:</div>
                      {/* Mini dominos */}
                      {[1,2,3,4].map((i) => (
                        <div key={i} className="bg-gradient-to-b from-gray-100 to-gray-300 rounded w-4 h-6 border border-gray-400 shadow-sm transform hover:scale-110 transition-transform cursor-pointer"></div>
                      ))}
                    </div>
                  </div>
                </div>
                
                {/* Decorative corner gems */}
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-full animate-pulse shadow-lg"></div>
                <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-gradient-to-br from-red-400 to-red-600 rounded-full animate-pulse shadow-lg"></div>
              </div>
            </div>
            
            {/* Character on the Right - Hidden on mobile */}
            <div className="relative hidden lg:block">
              <img 
                src="/images/character-brown-female.png"
                alt="Character"
                className="w-24 lg:w-32 h-32 lg:h-40 object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-300"
              />
              {/* Character name badge */}
              <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-amber-600 to-orange-700 text-white px-2 py-1 rounded-full text-xs lg:text-xs font-bold shadow-lg">
                {profile.username}
              </div>
            </div>
          </div>
        </div>

        {/* Center - Ultra Left Aligned Mobile */}
        <div className="flex-1 flex flex-col justify-center items-start lg:items-center px-2 lg:px-16">
          <div className="w-full max-w-md lg:max-w-lg ml-0 lg:ml-16">
            {/* Game Title - Left Aligned Mobile */}
            <div className="mb-1 lg:mb-4 text-left lg:text-center">
              <h1 
                className="text-xl lg:text-6xl font-black mb-0 lg:mb-2 tracking-wider text-white"
                style={{
                  fontFamily: 'Impact, Arial Black, sans-serif',
                  textShadow: '4px 4px 8px rgba(0,0,0,0.8)'
                }}
              >
                DOBEL DOMINO
              </h1>
              <p className="text-xs lg:text-base text-white/80 font-medium hidden lg:block">
                Masuk dan mulai petualangan seru di dalam game
              </p>
            </div>



            {/* Game Mode Selection - Perfect Mobile Fit */}
            <div className="grid grid-cols-2 gap-1 lg:gap-4 mb-1 lg:mb-6">
              {/* Mode Kasual - Tiny Mobile */}
              <div 
                className="bg-white/20 backdrop-blur-md rounded-md lg:rounded-xl p-1 lg:p-3 border border-orange-400/50 cursor-pointer hover:bg-white/30 transition-colors shadow-lg"
                onClick={() => handleGameMode('casual')}
              >
                <div className="text-center">
                  <div className="w-4 lg:w-14 h-4 lg:h-14 rounded-md flex items-center justify-center mx-auto mb-0 lg:mb-3 shadow-sm">
                    <img src="/images/pairing-icon.png" alt="Casual Mode" className="w-3 lg:w-12 h-3 lg:h-12 object-contain" />
                  </div>
                  <h3 className="text-xs lg:text-base font-bold text-white drop-shadow-lg mb-0 lg:mb-2 leading-none">Casual</h3>
                  <p className="text-white/90 text-xs mb-1 font-semibold hidden lg:block drop-shadow">Entry: Gratis • +100 XP</p>
                  <p className="text-white/80 text-xs font-medium hidden lg:block drop-shadow">Farming XP tanpa risiko</p>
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
                  <p className="text-white/90 text-xs mb-1 font-semibold hidden lg:block drop-shadow">Entry: Koin/Permata</p>
                  <p className="text-white/80 text-xs font-medium hidden lg:block drop-shadow">Hadiah: Permata + Badge</p>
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
                  <p className="text-white/90 text-xs mb-1 font-semibold hidden lg:block drop-shadow">Entry: Koin • ±25 Rank</p>
                  <p className="text-white/80 text-xs font-medium hidden lg:block drop-shadow">Matchmaking MMR</p>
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
                  <p className="text-white/90 text-xs mb-1 font-semibold hidden lg:block drop-shadow">Entry: Gratis • 1 vs AI</p>
                  <p className="text-white/80 text-xs font-medium hidden lg:block drop-shadow">Latihan skill • 50% XP</p>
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
        
        {/* Right Side - Hidden on mobile to save space */}
        <div className="hidden lg:block w-20 lg:w-64"></div>
        
      </div>

      {/* Mode Selection Popup - Landscape Mobile Optimized */}
      {showModePopup && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-2 lg:p-4">
          <div className={`bg-gradient-to-br ${getModeInfo(showModePopup).bgColor} rounded-2xl p-4 lg:p-6 max-w-2xl w-full mx-2 lg:mx-4 shadow-2xl border-4 border-white/30 transform scale-95 lg:scale-100`}>
            {/* Close Button */}
            <div className="flex justify-end mb-2 lg:mb-4">
              <button 
                onClick={() => setShowModePopup(null)}
                className="bg-white/30 hover:bg-white/50 rounded-full p-2 transition-colors shadow-lg"
              >
                <X className="w-4 lg:w-5 h-4 lg:h-5 text-white" />
              </button>
            </div>

            {/* Landscape Layout for Mobile */}
            <div className="flex flex-col lg:flex-row items-center gap-4 lg:gap-6">
              {/* Character Image */}
              <div className="flex justify-center lg:flex-shrink-0">
                <img 
                  src={getModeInfo(showModePopup).character}
                  alt="Character"
                  className="w-24 h-32 lg:w-32 lg:h-40 object-contain drop-shadow-2xl"
                />
              </div>

              {/* Content Section */}
              <div className="flex-1">
                {/* Mode Info */}
                <div className="text-center lg:text-left mb-4">
                  <h2 className="text-xl lg:text-2xl font-bold text-white mb-2 lg:mb-3 drop-shadow-lg">
                    {getModeInfo(showModePopup).title}
                  </h2>
                  <p className="text-white/90 text-sm lg:text-base mb-3 lg:mb-4">
                    {getModeInfo(showModePopup).description}
                  </p>
                </div>

                {/* Mode Details */}
                <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 lg:p-4 mb-4 lg:mb-6 border border-white/30">
                  {getModeInfo(showModePopup).details.map((detail, index) => (
                    <p key={index} className="text-white/90 text-xs lg:text-sm mb-1 lg:mb-2 font-medium">
                      {detail}
                    </p>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 lg:gap-3 mt-4">
              <button
                onClick={() => setShowModePopup(null)}
                className="flex-1 bg-white/20 hover:bg-white/30 text-white py-2 lg:py-3 px-4 lg:px-6 rounded-xl font-bold transition-all shadow-lg border-2 border-white/20"
              >
                Batal
              </button>
              <button
                onClick={() => handleStartGame(showModePopup as 'casual' | 'ranked' | 'tournament' | 'training')}
                className="flex-1 bg-white text-black hover:bg-yellow-300 py-2 lg:py-3 px-4 lg:px-6 rounded-xl font-black transition-all shadow-xl transform hover:scale-105 border-2 border-yellow-300"
              >
                {getModeInfo(showModePopup).buttonText}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Show profile overlay */}
      {showProfile && (
        <PlayerProfile 
          isOpen={showProfile} 
          onClose={() => setShowProfile(false)}
        />
      )}
    </div>
  );
}