import { useState } from "react";
import UnityButton from "../ui/UnityButton";
import { Play, Trophy, Gift, Settings, Star, Coins, Gem, Users, Clock, Zap } from "lucide-react";
import { useDominoGame } from "../../lib/stores/useDominoGame";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import PlayerProfile from "./PlayerProfile";
import XPSystem from "../../lib/domino/xpSystem";

export default function CleanMainMenu() {
  const { startGame } = useDominoGame();
  const { profile } = usePlayerData();
  const [showProfile, setShowProfile] = useState(false);

  const handleStartGame = (mode: 'casual' | 'ranked') => {
    startGame(mode);
  };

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
              <div className="text-white/70 text-sm">Level {XPSystem.calculateLevelFromXP(profile.xp)} • {profile.totalWins || 0} Wins</div>
            </div>
          </div>

          {/* Right - Currencies & Settings */}
          <div className="flex items-center space-x-3">
            {/* Coins */}
            <div className="flex items-center bg-gradient-to-r from-yellow-400/20 to-yellow-600/20 backdrop-blur-md rounded-xl px-4 py-3 border border-yellow-400/30 shadow-lg">
              <Coins className="w-6 h-6 text-yellow-400 mr-2" />
              <span className="font-bold text-white text-lg">{profile.coins.toLocaleString()}</span>
            </div>
            
            {/* Gems */}
            <div className="flex items-center bg-gradient-to-r from-purple-400/20 to-purple-600/20 backdrop-blur-md rounded-xl px-4 py-3 border border-purple-400/30 shadow-lg">
              <Gem className="w-6 h-6 text-purple-400 mr-2" />
              <span className="font-bold text-white text-lg">{profile.gems.toLocaleString()}</span>
            </div>

            {/* Settings */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/20 hover:bg-white/15 transition-all cursor-pointer shadow-lg">
              <Settings className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Split Layout for 1600x720 */}
      <div className="flex items-center justify-between min-h-screen p-4">
        
        {/* Left Side - Preview Area with Character and Domino */}
        <div className="flex-1 flex items-center justify-center pr-8">
          <div className="relative">
            {/* Character with Animation */}
            <div className="mb-6">
              <div className="relative">
                <img 
                  src="/images/character-higgs.png"
                  alt="Higgs Character"
                  className="w-40 h-52 object-contain mx-auto drop-shadow-2xl hover:scale-105 transition-transform duration-300"
                />
                {/* Character name badge */}
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-purple-600 to-purple-700 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                  Higgs
                </div>
              </div>
            </div>
            
            {/* Domino Preview - Realistic Style */}
            <div className="relative">
              {/* Wooden Table Base */}
              <div className="bg-gradient-to-br from-amber-700 to-amber-900 rounded-2xl p-6 border-4 shadow-2xl" style={{ borderColor: '#8B4513' }}>
                <div className="text-center mb-4">
                  <h3 className="text-amber-100 font-bold text-lg mb-2 drop-shadow-lg">Live Domino Preview</h3>
                </div>
                
                {/* Green Felt Table */}
                <div className="bg-gradient-to-br from-green-700 via-green-800 to-green-900 rounded-xl p-6 relative overflow-hidden shadow-inner border-2 border-green-600">
                  {/* Felt texture overlay */}
                  <div className="absolute inset-0 opacity-30" style={{
                    backgroundImage: `repeating-radial-gradient(circle at 0 0, transparent 0, rgba(34, 197, 94, 0.1) 2px, transparent 4px)`
                  }}></div>
                  
                  {/* Domino Chain Layout */}
                  <div className="relative">
                    {/* Center domino line */}
                    <div className="flex items-center justify-center space-x-1 mb-2">
                      {/* Domino [6|4] */}
                      <div className="bg-gradient-to-b from-gray-50 to-gray-200 rounded-lg w-10 h-16 border-2 border-gray-400 flex flex-col items-center justify-between py-1 shadow-lg transform rotate-3">
                        <div className="flex-1 flex items-center justify-center">
                          <div className="grid grid-cols-2 gap-1">
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                          </div>
                        </div>
                        <div className="w-full h-px bg-gray-400"></div>
                        <div className="flex-1 flex items-center justify-center">
                          <div className="grid grid-cols-2 gap-1">
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Domino [4|2] */}
                      <div className="bg-gradient-to-b from-gray-50 to-gray-200 rounded-lg w-10 h-16 border-2 border-gray-400 flex flex-col items-center justify-between py-1 shadow-lg">
                        <div className="flex-1 flex items-center justify-center">
                          <div className="grid grid-cols-2 gap-1">
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                          </div>
                        </div>
                        <div className="w-full h-px bg-gray-400"></div>
                        <div className="flex-1 flex items-center justify-center">
                          <div className="grid grid-cols-1 gap-1">
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                          </div>
                        </div>
                      </div>

                      {/* Domino [2|5] */}
                      <div className="bg-gradient-to-b from-gray-50 to-gray-200 rounded-lg w-10 h-16 border-2 border-gray-400 flex flex-col items-center justify-between py-1 shadow-lg transform -rotate-2">
                        <div className="flex-1 flex items-center justify-center">
                          <div className="grid grid-cols-1 gap-1">
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                          </div>
                        </div>
                        <div className="w-full h-px bg-gray-400"></div>
                        <div className="flex-1 flex items-center justify-center">
                          <div className="grid grid-cols-2 gap-1">
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-black rounded-full"></div>
                            <div className="w-1.5 h-1.5 bg-black rounded-full ml-1"></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Player's hand preview */}
                    <div className="flex items-center justify-center space-x-1 mt-4">
                      <div className="text-xs text-green-200 opacity-75">Your Hand:</div>
                      {/* Mini dominos */}
                      {[1,2,3,4].map((i) => (
                        <div key={i} className="bg-gradient-to-b from-gray-100 to-gray-300 rounded w-6 h-8 border border-gray-400 shadow-sm transform hover:scale-110 transition-transform cursor-pointer"></div>
                      ))}
                    </div>
                  </div>
                </div>
                
                {/* Decorative corner gems */}
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-full animate-pulse shadow-lg"></div>
                <div className="absolute -bottom-1 -left-1 w-3 h-3 bg-gradient-to-br from-red-400 to-red-600 rounded-full animate-pulse shadow-lg"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Game Options */}
        <div className="flex-1 text-center max-w-4xl">
          
          {/* Game Title - More Compact for landscape */}
          <div className="mb-4">
            <h1 className="text-3xl font-bold text-white mb-1 drop-shadow-2xl tracking-wider">
              DOBEL DOMINO
            </h1>
            <p className="text-base text-white/80 font-medium">
              Master the Classic Domino Game
            </p>
          </div>

          {/* Main Game Modes - 8 Options in 2 rows */}
          <div className="grid grid-cols-4 gap-4 mb-6 max-w-6xl mx-auto">
            
            {/* Casual Play */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-all duration-300 shadow-lg">
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-xl flex items-center justify-center mx-auto mb-2 shadow-md">
                  <Play className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-base font-bold text-white mb-1">Casual Play</h3>
                <p className="text-white/70 text-xs mb-3">Relax and enjoy domino games</p>
                <UnityButton
                  onClick={() => handleStartGame('casual')}
                  variant="primary"
                  size="sm"
                  className="w-full py-1 text-xs font-bold"
                >
                  Play Now
                </UnityButton>
              </div>
            </div>

            {/* Ranked Match */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-all duration-300 shadow-lg">
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-red-500 rounded-xl flex items-center justify-center mx-auto mb-2 shadow-md">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-base font-bold text-white mb-1">Ranked Match</h3>
                <p className="text-white/70 text-xs mb-3">Compete for XP and climb leaderboards</p>
                <UnityButton
                  onClick={() => handleStartGame('ranked')}
                  variant="secondary"
                  size="sm"
                  className="w-full py-1 text-xs font-bold"
                >
                  Join Ranked
                </UnityButton>
              </div>
            </div>

            {/* Tournament */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-all duration-300 shadow-lg">
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-2 shadow-md">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-base font-bold text-white mb-1">Tournament</h3>
                <p className="text-white/70 text-xs mb-3">Join weekly tournaments</p>
                <UnityButton
                  variant="primary"
                  size="sm"
                  className="w-full py-1 text-xs font-bold"
                >
                  Enter
                </UnityButton>
              </div>
            </div>

            {/* Mini Games */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-all duration-300 shadow-lg">
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-2 shadow-md">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-base font-bold text-white mb-1">Mini Games</h3>
                <p className="text-white/70 text-xs mb-3">Quick bonus games</p>
                <UnityButton
                  variant="secondary"
                  size="sm"
                  className="w-full py-1 text-xs font-bold"
                >
                  Play
                </UnityButton>
              </div>
            </div>

            {/* Practice Mode */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-all duration-300 shadow-lg">
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center mx-auto mb-2 shadow-md">
                  <Star className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-base font-bold text-white mb-1">Practice</h3>
                <p className="text-white/70 text-xs mb-3">Improve your skills</p>
                <UnityButton
                  variant="primary"
                  size="sm"
                  className="w-full py-1 text-xs font-bold"
                >
                  Train
                </UnityButton>
              </div>
            </div>

            {/* Friends */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-all duration-300 shadow-lg">
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-red-500 rounded-xl flex items-center justify-center mx-auto mb-2 shadow-md">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-base font-bold text-white mb-1">Friends</h3>
                <p className="text-white/70 text-xs mb-3">Play with friends</p>
                <UnityButton
                  variant="secondary"
                  size="sm"
                  className="w-full py-1 text-xs font-bold"
                >
                  Invite
                </UnityButton>
              </div>
            </div>

            {/* Store */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-all duration-300 shadow-lg">
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-green-600 rounded-xl flex items-center justify-center mx-auto mb-2 shadow-md">
                  <Gift className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-base font-bold text-white mb-1">Store</h3>
                <p className="text-white/70 text-xs mb-3">Buy items & upgrades</p>
                <UnityButton
                  variant="primary"
                  size="sm"
                  className="w-full py-1 text-xs font-bold"
                >
                  Shop
                </UnityButton>
              </div>
            </div>

            {/* Events */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20 hover:bg-white/15 transition-all duration-300 shadow-lg">
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-indigo-400 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-2 shadow-md">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-base font-bold text-white mb-1">Events</h3>
                <p className="text-white/70 text-xs mb-3">Special limited events</p>
                <UnityButton
                  variant="secondary"
                  size="sm"
                  className="w-full py-1 text-xs font-bold"
                >
                  Join
                </UnityButton>
              </div>
            </div>
          </div>

          {/* Bottom Status Bar - Compact for landscape */}
          <div className="flex justify-center items-center space-x-3">
            
            {/* Daily Rewards */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl px-4 py-3 border border-white/20 hover:bg-white/15 transition-all cursor-pointer shadow-lg">
              <div className="flex items-center">
                <Gift className="w-5 h-5 text-yellow-400 mr-2" />
                <div className="text-left">
                  <div className="font-bold text-white text-sm">Daily Bonus</div>
                  <div className="text-white/60 text-xs">Ready to claim</div>
                </div>
              </div>
            </div>

            {/* Leaderboard */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl px-4 py-3 border border-white/20 hover:bg-white/15 transition-all cursor-pointer shadow-lg">
              <div className="flex items-center">
                <Star className="w-5 h-5 text-purple-400 mr-2" />
                <div className="text-left">
                  <div className="font-bold text-white text-sm">Leaderboard</div>
                  <div className="text-white/60 text-xs">Rank #{profile.totalWins + 1}</div>
                </div>
              </div>
            </div>

            {/* Online Players */}
            <div className="bg-white/10 backdrop-blur-md rounded-xl px-4 py-3 border border-white/20 shadow-lg">
              <div className="flex items-center">
                <Users className="w-5 h-5 text-green-400 mr-2" />
                <div className="text-left">
                  <div className="font-bold text-white text-sm">Online</div>
                  <div className="text-white/60 text-xs">1,247 players</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}