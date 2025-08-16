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
                    background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 25%, #CD853F 50%, #D2691E 75%, #DEB887 100%)',
                    boxShadow: '0 6px 20px rgba(139,69,19,0.4), inset 0 1px 0 rgba(255,255,255,0.2)'
                  }}
                  onClick={() => handleGameMode('casual')}
                >
                  {/* Bright border effect */}
                  <div className="absolute inset-0 rounded-lg border-2" style={{
                    borderImage: 'linear-gradient(45deg, rgba(255,215,0,0.6), rgba(255,140,0,0.6)) 1'
                  }}></div>
                  
                  {/* Bright domino icon */}
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                    <div className="w-10 h-10 rounded-md flex items-center justify-center" style={{
                      background: 'linear-gradient(145deg, #FFFFFF 0%, #F5F5F5 50%, #E0E0E0 100%)',
                      boxShadow: '0 3px 8px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.8)'
                    }}>
                      <div className="grid grid-cols-2 gap-1">
                        <div className="w-2 h-2 bg-black rounded-full shadow-sm"></div>
                        <div className="w-2 h-2 bg-black rounded-full shadow-sm"></div>
                        <div className="w-2 h-2 bg-black rounded-full shadow-sm"></div>
                        <div className="w-2 h-2 bg-black rounded-full shadow-sm"></div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Bright text styling */}
                  <div className="absolute bottom-4 left-0 right-0 text-center">
                    <div className="text-white font-bold text-sm leading-tight" style={{
                      textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
                    }}>
                      ROOM<br/>PAIRING
                    </div>
                  </div>
                  
                  {/* Hover effect */}
                  <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/10"></div>
                </button>
              </div>

              {/* Ranked Mode */}
              <div className="relative group">
                <button 
                  className="w-full h-36 rounded-lg relative overflow-hidden transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: 'linear-gradient(135deg, #1E40AF 0%, #3B82F6 25%, #60A5FA 50%, #93C5FD 75%, #DBEAFE 100%)',
                    boxShadow: '0 6px 20px rgba(59,130,246,0.4), inset 0 1px 0 rgba(255,255,255,0.2)'
                  }}
                  onClick={() => handleGameMode('ranked')}
                >
                  {/* Bright border effect */}
                  <div className="absolute inset-0 rounded-lg border-2" style={{
                    borderImage: 'linear-gradient(45deg, rgba(147,197,253,0.8), rgba(59,130,246,0.8)) 1'
                  }}></div>
                  
                  {/* Trophy icon for ranked */}
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                    <div className="w-10 h-10 rounded-md flex items-center justify-center" style={{
                      background: 'linear-gradient(145deg, #FEF3C7 0%, #FDE68A 50%, #F59E0B 100%)',
                      boxShadow: '0 3px 8px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.8)'
                    }}>
                      <div className="text-amber-900 text-lg font-bold">🏆</div>
                    </div>
                  </div>
                  
                  {/* Bright text styling */}
                  <div className="absolute bottom-4 left-0 right-0 text-center">
                    <div className="text-white font-bold text-sm leading-tight" style={{
                      textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
                    }}>
                      RANKED
                    </div>
                  </div>
                  
                  {/* Hover effect */}
                  <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/10"></div>
                </button>
              </div>

              {/* Tournament Mode */}
              <div className="relative group">
                <button 
                  className="w-full h-36 rounded-lg relative overflow-hidden transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: 'linear-gradient(135deg, #7C2D92 0%, #9333EA 25%, #A855F7 50%, #C084FC 75%, #E9D5FF 100%)',
                    boxShadow: '0 6px 20px rgba(147,51,234,0.4), inset 0 1px 0 rgba(255,255,255,0.2)'
                  }}
                  onClick={() => handleGameMode('tournament')}
                >
                  {/* Bright border effect */}
                  <div className="absolute inset-0 rounded-lg border-2" style={{
                    borderImage: 'linear-gradient(45deg, rgba(192,132,252,0.8), rgba(147,51,234,0.8)) 1'
                  }}></div>
                  
                  {/* Crown icon for tournament */}
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                    <div className="w-10 h-10 rounded-md flex items-center justify-center" style={{
                      background: 'linear-gradient(145deg, #FEF3C7 0%, #FDE68A 50%, #F59E0B 100%)',
                      boxShadow: '0 3px 8px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.8)'
                    }}>
                      <div className="text-amber-900 text-lg font-bold">👑</div>
                    </div>
                  </div>
                  
                  {/* Bright text styling */}
                  <div className="absolute bottom-4 left-0 right-0 text-center">
                    <div className="text-white font-bold text-sm leading-tight" style={{
                      textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
                    }}>
                      ROOM<br/>TOURNAMENT
                    </div>
                  </div>
                  
                  {/* Hover effect */}
                  <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/10"></div>
                </button>
              </div>

              {/* Training Mode */}
              <div className="relative group">
                <button 
                  className="w-full h-36 rounded-lg relative overflow-hidden transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: 'linear-gradient(135deg, #059669 0%, #10B981 25%, #34D399 50%, #6EE7B7 75%, #D1FAE5 100%)',
                    boxShadow: '0 6px 20px rgba(16,185,129,0.4), inset 0 1px 0 rgba(255,255,255,0.2)'
                  }}
                  onClick={() => handleGameMode('training')}
                >
                  {/* Bright border effect */}
                  <div className="absolute inset-0 rounded-lg border-2" style={{
                    borderImage: 'linear-gradient(45deg, rgba(110,231,183,0.8), rgba(16,185,129,0.8)) 1'
                  }}></div>
                  
                  {/* Book/Study icon for training */}
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                    <div className="w-10 h-10 rounded-md flex items-center justify-center" style={{
                      background: 'linear-gradient(145deg, #FFFFFF 0%, #F5F5F5 50%, #E0E0E0 100%)',
                      boxShadow: '0 3px 8px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.8)'
                    }}>
                      <div className="text-gray-700 text-lg font-bold">📚</div>
                    </div>
                  </div>
                  
                  {/* Bright text styling */}
                  <div className="absolute bottom-4 left-0 right-0 text-center">
                    <div className="text-white font-bold text-sm leading-tight" style={{
                      textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
                    }}>
                      TRAINING
                    </div>
                  </div>
                  
                  {/* Hover effect */}
                  <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/10"></div>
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