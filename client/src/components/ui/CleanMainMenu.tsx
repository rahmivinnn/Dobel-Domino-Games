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

      {/* Main Content - Optimized for 1600x720 */}
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="text-center max-w-7xl w-full">
          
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