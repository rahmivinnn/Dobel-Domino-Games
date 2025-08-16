import { useState, useEffect } from "react";
import UnityButton from "../ui/UnityButton";
import { Play, Trophy, Gift, Settings, Star, Coins, Gem, Users, Clock, Zap, X, Crown, ShoppingBag } from "lucide-react";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { useEconomy } from "../../lib/stores/useEconomy";
import PlayerProfile from "./PlayerProfile";
import TopHeaderMenu from "./TopHeaderMenu";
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

  // Array of character poses - 2 different poses
  const characterImages = [
    "/images/w2.png", // Pose 1: thinking pose
    "/images/w6.png"  // Pose 2: welcoming pose with hands up
  ];

  // Auto-rotate between 2 poses every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentCharacterIndex((prevIndex) => 
        (prevIndex + 1) % characterImages.length
      );
    }, 3000); // Change every 3 seconds between 2 poses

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
        character: "/images/w2_new.png",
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
        character: "/images/w6_new.png", 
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
        character: "/images/w2_new.png",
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
        character: "/images/w6_new.png",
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
        backgroundImage: 'url(/images/new-bg.png)',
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
        avatar="/images/w2.png"
        xp={750}
        maxXp={1000}
      />

      {/* Top Header Menu - Top Right */}
      <TopHeaderMenu onMenuClick={handleMenuClick} />

      {/* Profile Modal */}
      {showProfile && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="relative bg-white p-6 rounded-lg">
            <button 
              onClick={() => setShowProfile(false)}
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
            <PlayerProfile />
          </div>
        </div>
      )}





      {/* Game Logo - Top Center */}
      <div className="absolute top-16 left-1/2 transform -translate-x-1/2 z-30">
        <div className="bg-gray-900/90 p-4 rounded-2xl border border-gray-600 shadow-2xl backdrop-blur-sm">
          <img 
            src="/images/new-logo.png" 
            alt="eSDI Logo" 
            className="h-16 w-auto mx-auto"
            style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}
          />
        </div>
      </div>

      {/* Main Content Area - Professional Game Style */}
      <div className="absolute inset-0 flex items-center justify-center pt-20 pb-32">
        <div className="w-full max-w-2xl px-4 z-50">
          {/* Professional Game Mode Buttons - 2x2 Grid Layout */}
          <div className="grid grid-cols-2 gap-4">
              {/* Room Pairing Mode */}
              <div className="relative group">
                <button 
                  className="w-full h-36 rounded-lg relative overflow-hidden transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: 'linear-gradient(145deg, #2a1810 0%, #3d2817 20%, #4a3018 40%, #5c3a1e 60%, #6b4423 80%, #7a4d28 100%)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1), inset 0 -1px 0 rgba(0,0,0,0.3), 0 4px 8px rgba(0,0,0,0.4)'
                  }}
                  onClick={() => handleGameMode('casual')}
                >
                  {/* Gold border effect */}
                  <div className="absolute inset-0 rounded-lg" style={{
                    background: 'linear-gradient(145deg, transparent 0%, rgba(255,215,0,0.1) 50%, transparent 100%)',
                    border: '1px solid rgba(255,215,0,0.3)'
                  }}></div>
                  
                  {/* Realistic domino icon */}
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                    <div className="w-10 h-10 rounded-md flex items-center justify-center" style={{
                      background: 'linear-gradient(145deg, #f8f8f8 0%, #e0e0e0 50%, #d0d0d0 100%)',
                      boxShadow: 'inset 1px 1px 2px rgba(255,255,255,0.8), inset -1px -1px 2px rgba(0,0,0,0.2), 0 2px 4px rgba(0,0,0,0.3)'
                    }}>
                      <div className="grid grid-cols-2 gap-1">
                        <div className="w-2 h-2 bg-gray-800 rounded-full shadow-inner"></div>
                        <div className="w-2 h-2 bg-gray-800 rounded-full shadow-inner"></div>
                        <div className="w-2 h-2 bg-gray-800 rounded-full shadow-inner"></div>
                        <div className="w-2 h-2 bg-gray-800 rounded-full shadow-inner"></div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Professional text styling */}
                  <div className="absolute bottom-4 left-0 right-0 text-center">
                    <div className="text-yellow-100 font-bold text-sm leading-tight" style={{
                      textShadow: '1px 1px 2px rgba(0,0,0,0.8), 0 0 4px rgba(255,215,0,0.3)'
                    }}>
                      ROOM<br/>PAIRING
                    </div>
                  </div>
                  
                  {/* Hover glow effect */}
                  <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{
                    background: 'radial-gradient(circle at center, rgba(255,215,0,0.1) 0%, transparent 70%)'
                  }}></div>
                </button>
              </div>

              {/* Ranked Mode */}
              <div className="relative group">
                <button 
                  className="w-full h-36 rounded-lg relative overflow-hidden transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 20%, #0f3460 40%, #1e3a8a 60%, #3b82f6 80%, #60a5fa 100%)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1), inset 0 -1px 0 rgba(0,0,0,0.3), 0 4px 8px rgba(0,0,0,0.4)'
                  }}
                  onClick={() => handleGameMode('ranked')}
                >
                  {/* Silver border effect */}
                  <div className="absolute inset-0 rounded-lg" style={{
                    background: 'linear-gradient(145deg, transparent 0%, rgba(192,192,192,0.15) 50%, transparent 100%)',
                    border: '1px solid rgba(192,192,192,0.3)'
                  }}></div>
                  
                  {/* Trophy icon for ranked */}
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                    <div className="w-10 h-10 rounded-md flex items-center justify-center" style={{
                      background: 'linear-gradient(145deg, #ffd700 0%, #ffed4e 50%, #fbbf24 100%)',
                      boxShadow: 'inset 1px 1px 2px rgba(255,255,255,0.8), inset -1px -1px 2px rgba(0,0,0,0.2), 0 2px 4px rgba(0,0,0,0.3)'
                    }}>
                      <div className="text-amber-900 text-lg font-bold">🏆</div>
                    </div>
                  </div>
                  
                  {/* Professional text styling */}
                  <div className="absolute bottom-4 left-0 right-0 text-center">
                    <div className="text-blue-100 font-bold text-sm leading-tight" style={{
                      textShadow: '1px 1px 2px rgba(0,0,0,0.8), 0 0 4px rgba(59,130,246,0.4)'
                    }}>
                      RANKED
                    </div>
                  </div>
                  
                  {/* Hover glow effect */}
                  <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{
                    background: 'radial-gradient(circle at center, rgba(59,130,246,0.15) 0%, transparent 70%)'
                  }}></div>
                </button>
              </div>

              {/* Tournament Mode */}
              <div className="relative group">
                <button 
                  className="w-full h-36 rounded-lg relative overflow-hidden transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: 'linear-gradient(145deg, #2d1b69 0%, #4c1d95 20%, #6b21a8 40%, #7c3aed 60%, #8b5cf6 80%, #a78bfa 100%)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1), inset 0 -1px 0 rgba(0,0,0,0.3), 0 4px 8px rgba(0,0,0,0.4)'
                  }}
                  onClick={() => handleGameMode('tournament')}
                >
                  {/* Purple border effect */}
                  <div className="absolute inset-0 rounded-lg" style={{
                    background: 'linear-gradient(145deg, transparent 0%, rgba(168,85,247,0.15) 50%, transparent 100%)',
                    border: '1px solid rgba(168,85,247,0.3)'
                  }}></div>
                  
                  {/* Crown icon for tournament */}
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                    <div className="w-10 h-10 rounded-md flex items-center justify-center" style={{
                      background: 'linear-gradient(145deg, #ffd700 0%, #ffed4e 50%, #fbbf24 100%)',
                      boxShadow: 'inset 1px 1px 2px rgba(255,255,255,0.8), inset -1px -1px 2px rgba(0,0,0,0.2), 0 2px 4px rgba(0,0,0,0.3)'
                    }}>
                      <div className="text-amber-900 text-lg font-bold">👑</div>
                    </div>
                  </div>
                  
                  {/* Professional text styling */}
                  <div className="absolute bottom-4 left-0 right-0 text-center">
                    <div className="text-purple-100 font-bold text-sm leading-tight" style={{
                      textShadow: '1px 1px 2px rgba(0,0,0,0.8), 0 0 4px rgba(168,85,247,0.4)'
                    }}>
                      ROOM<br/>TOURNAMENT
                    </div>
                  </div>
                  
                  {/* Hover glow effect */}
                  <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{
                    background: 'radial-gradient(circle at center, rgba(168,85,247,0.15) 0%, transparent 70%)'
                  }}></div>
                </button>
              </div>

              {/* Training Mode */}
              <div className="relative group">
                <button 
                  className="w-full h-36 rounded-lg relative overflow-hidden transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: 'linear-gradient(145deg, #134e4a 0%, #0f766e 20%, #0d9488 40%, #14b8a6 60%, #2dd4bf 80%, #5eead4 100%)',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1), inset 0 -1px 0 rgba(0,0,0,0.3), 0 4px 8px rgba(0,0,0,0.4)'
                  }}
                  onClick={() => handleGameMode('training')}
                >
                  {/* Teal border effect */}
                  <div className="absolute inset-0 rounded-lg" style={{
                    background: 'linear-gradient(145deg, transparent 0%, rgba(45,212,191,0.15) 50%, transparent 100%)',
                    border: '1px solid rgba(45,212,191,0.3)'
                  }}></div>
                  
                  {/* Book/Study icon for training */}
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                    <div className="w-10 h-10 rounded-md flex items-center justify-center" style={{
                      background: 'linear-gradient(145deg, #f8f8f8 0%, #e0e0e0 50%, #d0d0d0 100%)',
                      boxShadow: 'inset 1px 1px 2px rgba(255,255,255,0.8), inset -1px -1px 2px rgba(0,0,0,0.2), 0 2px 4px rgba(0,0,0,0.3)'
                    }}>
                      <div className="text-gray-700 text-lg font-bold">📚</div>
                    </div>
                  </div>
                  
                  {/* Professional text styling */}
                  <div className="absolute bottom-4 left-0 right-0 text-center">
                    <div className="text-teal-100 font-bold text-sm leading-tight" style={{
                      textShadow: '1px 1px 2px rgba(0,0,0,0.8), 0 0 4px rgba(45,212,191,0.4)'
                    }}>
                      TRAINING
                    </div>
                  </div>
                  
                  {/* Hover glow effect */}
                  <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{
                    background: 'radial-gradient(circle at center, rgba(45,212,191,0.15) 0%, transparent 70%)'
                  }}></div>
                </button>
              </div>
            </div>
        </div>
      </div>

      {/* Rotating Character Image with Shadow - Bottom Center-Left (Raised Position) */}
      <div className="absolute bottom-20 left-16 z-40">
        {/* Buletan pijakan kaki agar tidak melayang */}
        <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-24 h-8 bg-black/30 rounded-full blur-sm" />
        
        <img 
          key={currentCharacterIndex}
          src={characterImages[currentCharacterIndex]}
          alt="Lobby Character"
          className="h-[60vh] w-auto drop-shadow-lg character-fade-transition relative z-10"
          style={{ maxHeight: '60vh', width: 'auto' }}
          onLoad={() => console.log('Character image loaded:', characterImages[currentCharacterIndex])}
          onError={(e) => {
            console.log('Character image failed to load:', characterImages[currentCharacterIndex]);
            console.log('Error:', e);
          }}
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