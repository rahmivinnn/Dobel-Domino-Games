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
import LeaderboardSystem from "../game/LeaderboardSystem";
import EconomyDisplay from "../economy/EconomyDisplay";
import SettingsPanel from "./SettingsPanel";
import BottomMenuBar from "./BottomMenuBar";

export default function CleanMainMenu() {
  const { profile } = usePlayerData();
  const { coins, gems, level, currentRank, dailyLoginStreak } = useEconomy();
  const [showProfile, setShowProfile] = useState(false);
  const [currentGameMode, setCurrentGameMode] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<string | null>(null);
  const [showModeSelector, setShowModeSelector] = useState(false);
  const [showDailyRewards, setShowDailyRewards] = useState(false);
  const [showGameStore, setShowGameStore] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showSettings, setShowSettings] = useState(false);


  const handleGameMode = (mode: 'casual' | 'ranked' | 'tournament' | 'training') => {
    console.log(`Starting ${mode} mode...`);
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

  const handleMenuClick = (menu: string) => {
    console.log('Menu clicked:', menu);
    switch (menu) {
      case 'friends':
        console.log('Opening friends menu');
        // Handle friends menu - placeholder for now
        break;
      case 'gifts':
        console.log('Opening daily rewards');
        setShowDailyRewards(true);
        break;
      case 'shop':
        console.log('Opening game store');
        setShowGameStore(true);
        break;
      case 'trophy':
        console.log('Opening leaderboard');
        setShowLeaderboard(true);
        break;
      case 'settings':
        console.log('Opening settings');
        setShowSettings(true);
        break;
      default:
        console.log('Unknown menu:', menu);
    }
  };

  const getModeInfo = (mode: string) => {
    const modeData = {
      casual: {
        title: "XP Mode",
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
        title: "Kompetitif",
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
    return <SimpleDominoGame onBack={handleBackToMenu} mode={currentGameMode as 'casual' | 'ranked' | 'tournament' | 'training'} />;
  }

  return (
    <div 
      className="fixed inset-0 w-full h-screen relative overflow-hidden overscroll-none touch-none"
      style={{
        backgroundImage: 'url(/images/village-background-bright.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        width: '100vw',
        height: '100vh',
        minWidth: '100vw',
        minHeight: '100vh',
        overscrollBehavior: 'none',
        touchAction: 'none'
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
        <div className="w-full max-w-4xl px-4 ml-32">
          {/* Image-Based Game Mode Buttons - 2x2 Grid Layout */}
          <div className="flex justify-center">
            <div className="grid grid-cols-2 gap-8 max-w-2xl">
              {/* Top Row - XP (Casual/Pairing) and Ranked */}
              {/* Pairing Mode */}
              <div className="relative bg-gradient-to-br from-amber-900 via-amber-950 to-yellow-900 p-6 rounded-3xl shadow-2xl border-4 border-amber-800/50"
                style={{
                  background: `
                    linear-gradient(135deg, #78350f, #451a03),
                    radial-gradient(circle at 30% 30%, rgba(180, 83, 15, 0.3) 0%, transparent 50%),
                    repeating-linear-gradient(45deg, 
                      rgba(120, 53, 15, 0.3) 0px, 
                      rgba(120, 53, 15, 0.3) 2px, 
                      transparent 2px, 
                      transparent 8px
                    ),
                    repeating-linear-gradient(-45deg, 
                      rgba(69, 26, 3, 0.3) 0px, 
                      rgba(69, 26, 3, 0.3) 1px, 
                      transparent 1px, 
                      transparent 6px
                    )
                  `
                }}
              >
                <button 
                  className="group relative cursor-pointer hover:scale-105 transition-all duration-300 hover:drop-shadow-2xl w-20 lg:w-24 mx-auto block"
                  onClick={() => handleGameMode('casual')}
                >
                  <img 
                    src="/assets/game-modes/pairing.png" 
                    alt="Pairing Mode"
                    className="w-full h-auto group-hover:brightness-110 transition-all duration-300"
                  />
                </button>
              </div>

              {/* Ranked Mode */}
              <div className="relative bg-gradient-to-br from-amber-900 via-amber-950 to-yellow-900 p-6 rounded-3xl shadow-2xl border-4 border-amber-800/50"
                style={{
                  background: `
                    linear-gradient(135deg, #78350f, #451a03),
                    radial-gradient(circle at 30% 30%, rgba(180, 83, 15, 0.3) 0%, transparent 50%),
                    repeating-linear-gradient(45deg, 
                      rgba(120, 53, 15, 0.3) 0px, 
                      rgba(120, 53, 15, 0.3) 2px, 
                      transparent 2px, 
                      transparent 8px
                    ),
                    repeating-linear-gradient(-45deg, 
                      rgba(69, 26, 3, 0.3) 0px, 
                      rgba(69, 26, 3, 0.3) 1px, 
                      transparent 1px, 
                      transparent 6px
                    )
                  `
                }}
              >
                <button 
                  className="group relative cursor-pointer hover:scale-105 transition-all duration-300 hover:drop-shadow-2xl w-20 lg:w-24 mx-auto block"
                  onClick={() => handleGameMode('ranked')}
                >
                  <img 
                    src="/assets/game-modes/ranked.png" 
                    alt="Ranked"
                    className="w-full h-auto group-hover:brightness-110 transition-all duration-300"
                  />
                </button>
              </div>

              {/* Bottom Row - Tournament and Training */}
              {/* Tournament Mode */}
              <div className="relative bg-gradient-to-br from-amber-900 via-amber-950 to-yellow-900 p-6 rounded-3xl shadow-2xl border-4 border-amber-800/50"
                style={{
                  background: `
                    linear-gradient(135deg, #78350f, #451a03),
                    radial-gradient(circle at 30% 30%, rgba(180, 83, 15, 0.3) 0%, transparent 50%),
                    repeating-linear-gradient(45deg, 
                      rgba(120, 53, 15, 0.3) 0px, 
                      rgba(120, 53, 15, 0.3) 2px, 
                      transparent 2px, 
                      transparent 8px
                    ),
                    repeating-linear-gradient(-45deg, 
                      rgba(69, 26, 3, 0.3) 0px, 
                      rgba(69, 26, 3, 0.3) 1px, 
                      transparent 1px, 
                      transparent 6px
                    )
                  `
                }}
              >
                <button 
                  className="group relative cursor-pointer hover:scale-105 transition-all duration-300 hover:drop-shadow-2xl w-20 lg:w-24 mx-auto block"
                  onClick={() => handleGameMode('tournament')}
                >
                  <img 
                    src="/assets/game-modes/tournament.png" 
                    alt="Tournament"
                    className="w-full h-auto group-hover:brightness-110 transition-all duration-300"
                  />
                </button>
              </div>

              {/* Training Mode */}
              <div className="relative bg-gradient-to-br from-amber-900 via-amber-950 to-yellow-900 p-6 rounded-3xl shadow-2xl border-4 border-amber-800/50"
                style={{
                  background: `
                    linear-gradient(135deg, #78350f, #451a03),
                    radial-gradient(circle at 30% 30%, rgba(180, 83, 15, 0.3) 0%, transparent 50%),
                    repeating-linear-gradient(45deg, 
                      rgba(120, 53, 15, 0.3) 0px, 
                      rgba(120, 53, 15, 0.3) 2px, 
                      transparent 2px, 
                      transparent 8px
                    ),
                    repeating-linear-gradient(-45deg, 
                      rgba(69, 26, 3, 0.3) 0px, 
                      rgba(69, 26, 3, 0.3) 1px, 
                      transparent 1px, 
                      transparent 6px
                    )
                  `
                }}
              >
                <button 
                  className="group relative cursor-pointer hover:scale-105 transition-all duration-300 hover:drop-shadow-2xl w-20 lg:w-24 mx-auto block"
                  onClick={() => handleGameMode('training')}
                >
                  <img 
                    src="/assets/game-modes/training.png" 
                    alt="Training Mode"
                    className="w-full h-auto group-hover:brightness-110 transition-all duration-300"
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* New Character Image - Bottom Left (Raised Position) */}
      <div className="absolute bottom-20 left-4 z-40">
        <img 
          src="/assets/characters/lobby-character.png" 
          alt="Lobby Character"
          className="h-[60vh] w-auto drop-shadow-lg"
          style={{ maxHeight: '60vh', width: 'auto' }}
        />
      </div>

      {/* Bottom Menu Bar - Below Character */}
      <div className="absolute bottom-4 left-4 z-50">
        <BottomMenuBar onMenuClick={handleMenuClick} />
      </div>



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

      {/* Leaderboard System */}
      {showLeaderboard && (
        <LeaderboardSystem
          isOpen={showLeaderboard}
          onClose={() => setShowLeaderboard(false)}
        />
      )}

      {/* Settings Panel */}
      {showSettings && (
        <SettingsPanel
          isOpen={showSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* HGI Style Bottom Navigation - Lower Position */}
      <div className="absolute bottom-2 left-48 z-40 flex items-center gap-2">
        {/* Profile Button */}
        <button
          onClick={() => setShowProfile(true)}
          className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-all duration-200 border-2 border-amber-600 relative overflow-hidden"
          style={{
            background: `
              linear-gradient(135deg, #92400e, #78350f),
              radial-gradient(circle at 30% 30%, rgba(252, 211, 77, 0.3) 0%, transparent 50%),
              repeating-linear-gradient(45deg, 
                rgba(120, 53, 15, 0.1) 0px, 
                rgba(120, 53, 15, 0.1) 2px, 
                transparent 2px, 
                transparent 8px
              ),
              repeating-linear-gradient(-45deg, 
                rgba(146, 64, 14, 0.1) 0px, 
                rgba(146, 64, 14, 0.1) 1px, 
                transparent 1px, 
                transparent 6px
              )
            `
          }}
        >
          <Users className="w-6 h-6 text-white drop-shadow-lg relative z-10" />
        </button>

        {/* Daily Rewards Button */}
        <button
          onClick={() => setShowDailyRewards(true)}
          className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-all duration-200 border-2 border-amber-600 relative overflow-hidden"
          style={{
            background: `
              linear-gradient(135deg, #92400e, #78350f),
              radial-gradient(circle at 30% 30%, rgba(252, 211, 77, 0.3) 0%, transparent 50%),
              repeating-linear-gradient(45deg, 
                rgba(120, 53, 15, 0.1) 0px, 
                rgba(120, 53, 15, 0.1) 2px, 
                transparent 2px, 
                transparent 8px
              ),
              repeating-linear-gradient(-45deg, 
                rgba(146, 64, 14, 0.1) 0px, 
                rgba(146, 64, 14, 0.1) 1px, 
                transparent 1px, 
                transparent 6px
              )
            `
          }}
        >
          <Gift className="w-6 h-6 text-white drop-shadow-lg relative z-10" />
        </button>

        {/* Store Button */}
        <button
          onClick={() => setShowGameStore(true)}
          className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-all duration-200 border-2 border-amber-600 relative overflow-hidden"
          style={{
            background: `
              linear-gradient(135deg, #92400e, #78350f),
              radial-gradient(circle at 30% 30%, rgba(252, 211, 77, 0.3) 0%, transparent 50%),
              repeating-linear-gradient(45deg, 
                rgba(120, 53, 15, 0.1) 0px, 
                rgba(120, 53, 15, 0.1) 2px, 
                transparent 2px, 
                transparent 8px
              ),
              repeating-linear-gradient(-45deg, 
                rgba(146, 64, 14, 0.1) 0px, 
                rgba(146, 64, 14, 0.1) 1px, 
                transparent 1px, 
                transparent 6px
              )
            `
          }}
        >
          <ShoppingBag className="w-6 h-6 text-white drop-shadow-lg relative z-10" />
        </button>

        {/* Leaderboard Button */}
        <button
          onClick={() => setShowLeaderboard(true)}
          className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-all duration-200 border-2 border-amber-600 relative overflow-hidden"
          style={{
            background: `
              linear-gradient(135deg, #92400e, #78350f),
              radial-gradient(circle at 30% 30%, rgba(252, 211, 77, 0.3) 0%, transparent 50%),
              repeating-linear-gradient(45deg, 
                rgba(120, 53, 15, 0.1) 0px, 
                rgba(120, 53, 15, 0.1) 2px, 
                transparent 2px, 
                transparent 8px
              ),
              repeating-linear-gradient(-45deg, 
                rgba(146, 64, 14, 0.1) 0px, 
                rgba(146, 64, 14, 0.1) 1px, 
                transparent 1px, 
                transparent 6px
              )
            `
          }}
        >
          <Trophy className="w-6 h-6 text-white drop-shadow-lg relative z-10" />
        </button>

        {/* Settings Button */}
        <button
          onClick={() => setShowSettings(true)}
          className="w-12 h-12 rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-all duration-200 border-2 border-amber-600 relative overflow-hidden"
          style={{
            background: `
              linear-gradient(135deg, #92400e, #78350f),
              radial-gradient(circle at 30% 30%, rgba(252, 211, 77, 0.3) 0%, transparent 50%),
              repeating-linear-gradient(45deg, 
                rgba(120, 53, 15, 0.1) 0px, 
                rgba(120, 53, 15, 0.1) 2px, 
                transparent 2px, 
                transparent 8px
              ),
              repeating-linear-gradient(-45deg, 
                rgba(146, 64, 14, 0.1) 0px, 
                rgba(146, 64, 14, 0.1) 1px, 
                transparent 1px, 
                transparent 6px
              )
            `
          }}
        >
          <Settings className="w-6 h-6 text-white drop-shadow-lg relative z-10" />
        </button>
      </div>
    </div>
  );
}