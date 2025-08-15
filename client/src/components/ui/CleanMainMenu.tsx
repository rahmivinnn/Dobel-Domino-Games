import { useState, useEffect } from "react";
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
import FriendsMenu from "../social/FriendsMenu";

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
  const [showFriends, setShowFriends] = useState(false);
  const [currentCharacterIndex, setCurrentCharacterIndex] = useState(0);

  // Array of character images - using the ones you provided
  const characterImages = [
    "/images/w1_1755234922892.png",
    "/images/w2_1755234922906.png", 
    "/images/w3_1755234922907.png",
    "/images/w4_1755234922907.png",
    "/images/w5_1755234922907.png",
    "/images/w6_1755234922908.png",
    "/images/w7_1755234922908.png",
    "/images/w8_1755234922908.png"
  ];

  // Auto-rotate character every 4 seconds with smooth fade
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentCharacterIndex((prevIndex) => 
        (prevIndex + 1) % characterImages.length
      );
    }, 4000); // Change every 4 seconds for more comfortable viewing

    return () => clearInterval(interval);
  }, [characterImages.length]);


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
        setShowFriends(true);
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
      {/* Player Profile - Top Left */}
      <PlayerProfile 
        playerName="Vina 1984"
        level={15}
        coins={470228}
        gems={2335}
        avatar="/attached_assets/karakterr1_1755238279624.png"
        xp={750}
        maxXp={1000}
      />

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
              <div className="relative p-6 rounded-3xl shadow-2xl border-4 border-yellow-600 hover:border-yellow-400 transition-all duration-300 group"
                style={{
                  background: 'linear-gradient(to right, #78350f, #ea580c, #78350f)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(to right, #92400e, #f59e0b, #92400e)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(to right, #78350f, #ea580c, #78350f)';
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
              <div className="relative p-6 rounded-3xl shadow-2xl border-4 border-yellow-600 hover:border-yellow-400 transition-all duration-300 group"
                style={{
                  background: 'linear-gradient(to right, #78350f, #ea580c, #78350f)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(to right, #92400e, #f59e0b, #92400e)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(to right, #78350f, #ea580c, #78350f)';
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
              <div className="relative p-6 rounded-3xl shadow-2xl border-4 border-yellow-600 hover:border-yellow-400 transition-all duration-300 group"
                style={{
                  background: 'linear-gradient(to right, #78350f, #ea580c, #78350f)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(to right, #92400e, #f59e0b, #92400e)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(to right, #78350f, #ea580c, #78350f)';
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
              <div className="relative p-6 rounded-3xl shadow-2xl border-4 border-yellow-600 hover:border-yellow-400 transition-all duration-300 group"
                style={{
                  background: 'linear-gradient(to right, #78350f, #ea580c, #78350f)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(to right, #92400e, #f59e0b, #92400e)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'linear-gradient(to right, #78350f, #ea580c, #78350f)';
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

      {/* Rotating Character Image - Bottom Center-Left (Raised Position) */}
      <div className="absolute bottom-20 left-16 z-40">
        <img 
          key={currentCharacterIndex}
          src={characterImages[currentCharacterIndex]}
          alt="Lobby Character"
          className="h-[60vh] w-auto drop-shadow-lg character-fade-transition"
          style={{ maxHeight: '60vh', width: 'auto' }}
          onLoad={() => console.log('Character image loaded:', characterImages[currentCharacterIndex])}
          onError={(e) => {
            console.log('Character image failed to load:', characterImages[currentCharacterIndex]);
            console.log('Error:', e);
          }}
        />
      </div>

      {/* Bottom Menu Bar - Below Character */}
      <div className="absolute bottom-4 left-16 z-50">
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

      {/* Friends Menu */}
      {showFriends && (
        <FriendsMenu
          isOpen={showFriends}
          onClose={() => setShowFriends(false)}
        />
      )}


    </div>
  );
}