import { useState } from "react";
import UnityButton from "../ui/UnityButton";
import { Play, Trophy, Gift, Settings, Star, Coins, Gem, Users, Clock, Zap } from "lucide-react";
import { useDominoGame } from "../../lib/stores/useDominoGame";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import PlayerProfile from "./PlayerProfile";
import CasualModeSelect from "./CasualModeSelect";
import RealisticCasualGameBoard from "./RealisticCasualGameBoard";
import SpinWheelModal from "./SpinWheelModal";
// import XPSystem from "../../lib/domino/xpSystem";

export default function CleanMainMenu() {
  const { gameState, startGame } = useDominoGame();
  const { profile } = usePlayerData();
  const [showProfile, setShowProfile] = useState(false);
  const [currentView, setCurrentView] = useState<'menu' | 'casual-select' | 'playing'>('menu');
  const [showSpinWheel, setShowSpinWheel] = useState(false);

  const handleStartGame = (mode: 'casual' | 'ranked') => {
    if (mode === 'casual') {
      setCurrentView('casual-select');
    } else {
      startGame(mode);
    }
  };

  // Handle game state changes
  if (gameState === 'playing') {
    return <RealisticCasualGameBoard />;
  }

  if (currentView === 'casual-select') {
    return <CasualModeSelect onBack={() => setCurrentView('menu')} />;
  }

  return (
    <div 
      className="w-full h-screen relative overflow-hidden"
      style={{
        backgroundImage: 'url(/images/village-background.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        minWidth: '1600px',
        aspectRatio: '1600/720'
      }}
    >
      {/* Clean dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/40"></div>

      {/* Profile Modal */}
      {showProfile && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center">
          <PlayerProfile onClose={() => setShowProfile(false)} />
        </div>
      )}

      {/* Top Header - Clean and Modern */}
      <div className="absolute top-0 left-0 right-0 p-4 z-40">
        <div className="flex justify-between items-center">
          {/* Left - Player Info */}
          <div 
            onClick={() => setShowProfile(true)}
            className="flex items-center bg-white/10 backdrop-blur-md rounded-2xl px-5 py-3 cursor-pointer hover:bg-white/15 transition-all duration-200 border border-white/20 shadow-lg"
          >
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl mr-4 border-2 border-white/30 shadow-md">
              {profile.username.charAt(0).toUpperCase()}
            </div>
            <div className="text-left">
              <div className="font-bold text-white text-lg">{profile.username}</div>
              <div className="text-white/70 text-sm flex items-center">
                Level {profile.level} • {profile.xp} XP
              </div>
            </div>
          </div>

          {/* Right - Currency and Settings */}
          <div className="flex items-center space-x-3">
            {/* Coins */}
            <div className="flex items-center bg-white/10 backdrop-blur-md rounded-xl px-4 py-2 border border-white/20 shadow-lg">
              <Coins className="w-5 h-5 text-yellow-400 mr-2" />
              <span className="font-bold text-white">{profile.coins.toLocaleString()}</span>
            </div>

            {/* Gems */}
            <div className="flex items-center bg-white/10 backdrop-blur-md rounded-xl px-4 py-2 border border-white/20 shadow-lg">
              <Gem className="w-5 h-5 text-purple-400 mr-2" />
              <span className="font-bold text-white">{profile.gems.toLocaleString()}</span>
            </div>

            {/* Settings */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/20 hover:bg-white/15 transition-all cursor-pointer shadow-lg">
              <Settings className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Split Layout for 1600x720 */}
      <div className="flex min-h-screen p-4">
        
        {/* Left Side - Domino Preview (Fixed Width) */}
        <div className="w-64 flex items-center justify-start pl-2">
          <div className="relative flex items-center gap-3">
            {/* Domino Preview - Realistic Style */}
            <div className="relative">
              {/* Wooden Table Base */}
              <div className="bg-gradient-to-br from-amber-700 to-amber-900 rounded-2xl p-4 border-4 shadow-2xl" style={{ borderColor: '#8B4513' }}>
                <div className="text-center mb-3">
                  <h3 className="text-amber-100 font-bold text-base mb-2 drop-shadow-lg">Live Domino Preview</h3>
                </div>
                
                {/* Green Felt Table */}
                <div className="bg-gradient-to-br from-green-700 via-green-800 to-green-900 rounded-xl p-4 relative overflow-hidden shadow-inner border-2 border-green-600">
                  {/* Felt texture overlay */}
                  <div className="absolute inset-0 opacity-30" style={{
                    backgroundImage: `repeating-radial-gradient(circle at 0 0, transparent 0, rgba(34, 197, 94, 0.1) 2px, transparent 4px)`
                  }}></div>
                  
                  {/* Domino Chain Layout */}
                  <div className="relative">
                    {/* Center domino line */}
                    <div className="flex items-center justify-center space-x-1 mb-2">
                      {/* Domino [6|4] */}
                      <div className="bg-gradient-to-b from-gray-50 to-gray-200 rounded-lg w-8 h-12 border-2 border-gray-400 flex flex-col items-center justify-between py-1 shadow-lg transform rotate-3">
                        <div className="flex-1 flex items-center justify-center">
                          <div className="grid grid-cols-2 gap-0.5">
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                          </div>
                        </div>
                        <div className="w-full h-px bg-gray-400"></div>
                        <div className="flex-1 flex items-center justify-center">
                          <div className="grid grid-cols-2 gap-0.5">
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Domino [4|2] */}
                      <div className="bg-gradient-to-b from-gray-50 to-gray-200 rounded-lg w-8 h-12 border-2 border-gray-400 flex flex-col items-center justify-between py-1 shadow-lg">
                        <div className="flex-1 flex items-center justify-center">
                          <div className="grid grid-cols-2 gap-0.5">
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                          </div>
                        </div>
                        <div className="w-full h-px bg-gray-400"></div>
                        <div className="flex-1 flex items-center justify-center">
                          <div className="grid grid-cols-1 gap-0.5">
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                          </div>
                        </div>
                      </div>

                      {/* Domino [2|5] */}
                      <div className="bg-gradient-to-b from-gray-50 to-gray-200 rounded-lg w-8 h-12 border-2 border-gray-400 flex flex-col items-center justify-between py-1 shadow-lg transform -rotate-2">
                        <div className="flex-1 flex items-center justify-center">
                          <div className="grid grid-cols-1 gap-0.5">
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                          </div>
                        </div>
                        <div className="w-full h-px bg-gray-400"></div>
                        <div className="flex-1 flex items-center justify-center">
                          <div className="grid grid-cols-2 gap-0.5">
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                            <div className="w-1 h-1 bg-black rounded-full"></div>
                            <div className="w-1 h-1 bg-black rounded-full ml-1"></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Player's hand preview */}
                    <div className="flex items-center justify-center space-x-1 mt-3">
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
            
            {/* Character on the Right */}
            <div className="relative">
              <img 
                src="/images/character-higgs.png"
                alt="Higgs Character"
                className="w-32 h-40 object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-300"
              />
              {/* Character name badge */}
              <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-purple-600 to-purple-700 text-white px-2 py-1 rounded-full text-xs font-bold shadow-lg">
                Higgs
              </div>
            </div>
          </div>
        </div>

        {/* Center - Game Options */}
        <div className="flex-1 flex flex-col justify-center items-center px-16">
          <div className="w-full max-w-lg mx-auto" style={{marginLeft: '4rem'}}>
            {/* Game Title - Compact for landscape */}
            <div className="mb-4 text-center">
              <h1 className="text-3xl font-bold text-white mb-2 drop-shadow-2xl tracking-wider">
                DOBEL DOMINO
              </h1>
              <p className="text-base text-white/80 font-medium">
                Master the Classic Domino Game
              </p>
            </div>

            {/* Main Game Modes - 4 Options in 2x2 grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              {/* Casual Play - Indonesian Theme */}
              <div className="bg-gradient-to-br from-red-700/20 to-amber-700/20 backdrop-blur-md rounded-xl p-4 border border-amber-500/30 hover:from-red-700/30 hover:to-amber-700/30 transition-all duration-300 shadow-lg">
                <div className="text-center">
                  <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-amber-600 rounded-lg flex items-center justify-center mx-auto mb-3 shadow-md">
                    <Play className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">🇮🇩 Mode Kasual</h3>
                  <p className="text-white/70 text-sm mb-3">Domino santai khas Nusantara</p>
                  <UnityButton
                    onClick={() => handleStartGame('casual')}
                    variant="primary"
                    size="sm"
                    className="w-full py-2 text-sm font-bold bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-700 hover:to-amber-700"
                  >
                    Main Sekarang
                  </UnityButton>
                </div>
              </div>

              {/* Tournament */}
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 hover:bg-white/15 transition-all duration-300 shadow-lg">
                <div className="text-center">
                  <div className="w-14 h-14 bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg flex items-center justify-center mx-auto mb-3 shadow-md">
                    <Trophy className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">Tournament</h3>
                  <p className="text-white/70 text-sm mb-3">Join weekly tournaments</p>
                  <UnityButton
                    variant="primary"
                    size="sm"
                    className="w-full py-2 text-sm font-bold"
                  >
                    Enter
                  </UnityButton>
                </div>
              </div>

              {/* Ranked Match */}
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 hover:bg-white/15 transition-all duration-300 shadow-lg">
                <div className="text-center">
                  <div className="w-14 h-14 bg-gradient-to-br from-orange-400 to-red-500 rounded-lg flex items-center justify-center mx-auto mb-3 shadow-md">
                    <Trophy className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">Ranked Match</h3>
                  <p className="text-white/70 text-sm mb-3">Compete for XP</p>
                  <UnityButton
                    onClick={() => handleStartGame('ranked')}
                    variant="secondary"
                    size="sm"
                    className="w-full py-2 text-sm font-bold"
                  >
                    Join Ranked
                  </UnityButton>
                </div>
              </div>

              {/* Store */}
              <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 hover:bg-white/15 transition-all duration-300 shadow-lg">
                <div className="text-center">
                  <div className="w-14 h-14 bg-gradient-to-br from-emerald-400 to-green-600 rounded-lg flex items-center justify-center mx-auto mb-3 shadow-md">
                    <Gift className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">Store</h3>
                  <p className="text-white/70 text-sm mb-3">Buy items & upgrades</p>
                  <UnityButton
                    variant="primary"
                    size="sm"
                    className="w-full py-2 text-sm font-bold"
                  >
                    Shop
                  </UnityButton>
                </div>
              </div>
            </div>

            {/* Bottom Status Bar - Compact for landscape */}
            <div className="flex justify-center items-center space-x-3 mt-4">
              {/* Daily Rewards */}
              <div className="bg-white/10 backdrop-blur-md rounded-lg px-3 py-2 border border-white/20 hover:bg-white/15 transition-all cursor-pointer shadow-lg">
                <div className="flex items-center">
                  <Gift className="w-4 h-4 text-yellow-400 mr-1" />
                  <div className="text-left">
                    <div className="font-bold text-white text-xs">Daily Bonus</div>
                    <div className="text-white/60 text-xs">Ready</div>
                  </div>
                </div>
              </div>

              {/* Leaderboard */}
              <div className="bg-white/10 backdrop-blur-md rounded-lg px-3 py-2 border border-white/20 hover:bg-white/15 transition-all cursor-pointer shadow-lg">
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-purple-400 mr-1" />
                  <div className="text-left">
                    <div className="font-bold text-white text-xs">Leaderboard</div>
                    <div className="text-white/60 text-xs">Rank #{profile.totalWins + 1}</div>
                  </div>
                </div>
              </div>

              {/* Online Players */}
              <div className="bg-white/10 backdrop-blur-md rounded-lg px-3 py-2 border border-white/20 shadow-lg">
                <div className="flex items-center">
                  <Users className="w-4 h-4 text-green-400 mr-1" />
                  <div className="text-left">
                    <div className="font-bold text-white text-xs">Online</div>
                    <div className="text-white/60 text-xs">1,247 players</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
      </div>

      {/* Spin Wheel Modal */}
      <SpinWheelModal
        isOpen={showSpinWheel}
        onClose={() => setShowSpinWheel(false)}
        onComplete={(reward) => {
          console.log("Daily spin reward:", reward);
          setShowSpinWheel(false);
        }}
      />

      {/* Test Spin Button - Temporary untuk demo */}
      <div className="absolute bottom-4 left-4">
        <UnityButton
          onClick={() => setShowSpinWheel(true)}
          variant="primary"
          size="sm"
          className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-400 hover:to-red-500"
        >
          🎡 Demo Spin Wheel
        </UnityButton>
      </div>
    </div>
  );
}