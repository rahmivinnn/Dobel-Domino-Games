import { useState } from "react";
import UnityButton from "../ui/UnityButton";
import { Play, Trophy, Gift, Settings, Star, Coins, Gem, Users, Clock } from "lucide-react";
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
        backgroundRepeat: 'no-repeat'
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

      {/* Main Content - Centered Layout */}
      <div className="flex items-center justify-center min-h-screen p-6">
        <div className="text-center max-w-4xl w-full">
          
          {/* Game Title */}
          <div className="mb-12">
            <h1 className="text-6xl font-bold text-white mb-4 drop-shadow-2xl tracking-wider">
              DOBEL DOMINO
            </h1>
            <p className="text-xl text-white/80 font-medium">
              Master the Classic Domino Game
            </p>
          </div>

          {/* Main Game Modes - Grid Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            
            {/* Casual Play */}
            <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 hover:bg-white/15 transition-all duration-300 shadow-xl">
              <div className="mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Play className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Casual Play</h3>
                <p className="text-white/70 text-lg mb-6">Relax and enjoy domino games at your own pace</p>
              </div>
              <UnityButton
                onClick={() => handleStartGame('casual')}
                variant="primary"
                size="lg"
                className="w-full py-4 text-xl font-bold"
              >
                Play Now
              </UnityButton>
            </div>

            {/* Ranked Match */}
            <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 hover:bg-white/15 transition-all duration-300 shadow-xl">
              <div className="mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Trophy className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Ranked Match</h3>
                <p className="text-white/70 text-lg mb-6">Compete for XP and climb the leaderboards</p>
              </div>
              <UnityButton
                onClick={() => handleStartGame('ranked')}
                variant="secondary"
                size="lg"
                className="w-full py-4 text-xl font-bold"
              >
                Join Ranked
              </UnityButton>
            </div>
          </div>

          {/* Bottom Action Bar */}
          <div className="flex justify-center items-center space-x-4">
            
            {/* Daily Rewards */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl px-6 py-4 border border-white/20 hover:bg-white/15 transition-all cursor-pointer shadow-lg">
              <div className="flex items-center">
                <Gift className="w-6 h-6 text-yellow-400 mr-3" />
                <div className="text-left">
                  <div className="font-bold text-white">Daily Bonus</div>
                  <div className="text-white/60 text-sm">Ready to claim</div>
                </div>
              </div>
            </div>

            {/* Leaderboard */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl px-6 py-4 border border-white/20 hover:bg-white/15 transition-all cursor-pointer shadow-lg">
              <div className="flex items-center">
                <Star className="w-6 h-6 text-purple-400 mr-3" />
                <div className="text-left">
                  <div className="font-bold text-white">Leaderboard</div>
                  <div className="text-white/60 text-sm">Rank #{profile.totalWins + 1}</div>
                </div>
              </div>
            </div>

            {/* Online Players */}
            <div className="bg-white/10 backdrop-blur-md rounded-2xl px-6 py-4 border border-white/20 shadow-lg">
              <div className="flex items-center">
                <Users className="w-6 h-6 text-green-400 mr-3" />
                <div className="text-left">
                  <div className="font-bold text-white">Online</div>
                  <div className="text-white/60 text-sm">1,247 players</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}