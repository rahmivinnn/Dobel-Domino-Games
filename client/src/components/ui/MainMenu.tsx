import { useState } from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Play, Trophy, Gift, Settings, Star, Coins, Gem, Crown, Zap } from "lucide-react";
import { useDominoGame } from "../../lib/stores/useDominoGame";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import PlayerProfile from "./PlayerProfile";

export default function MainMenu() {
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
      {/* Profile Modal */}
      {showProfile && (
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <PlayerProfile onClose={() => setShowProfile(false)} />
        </div>
      )}

      {/* Unity-style gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40"></div>
      
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-40">
        {/* Player Info */}
        <div className="flex items-center space-x-3">
          <Button
            onClick={() => setShowProfile(true)}
            className="flex items-center bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-3 rounded-2xl shadow-lg border-2 border-white/20 transition-all duration-200 hover:scale-105"
          >
            <div 
              className="w-12 h-12 mr-3 rounded-xl bg-cover bg-center border-2 border-white/80 shadow-md"
              style={{
                backgroundImage: 'url(/images/character-avatar.png)'
              }}
            ></div>
            <div className="text-left">
              <div className="font-bold text-lg">{profile.username}</div>
              <div className="text-xs opacity-80">Level {profile.level}</div>
            </div>
          </Button>
        </div>

        {/* Currency Display */}
        <div className="flex items-center space-x-2">
          <Card className="bg-gradient-to-r from-yellow-500 to-yellow-600 border-2 border-yellow-300/50 px-4 py-2 shadow-lg">
            <div className="flex items-center space-x-2 text-white">
              <Coins className="w-5 h-5" />
              <span className="font-bold text-lg">{profile.coins.toLocaleString()}</span>
            </div>
          </Card>
          
          <Card className="bg-gradient-to-r from-purple-500 to-purple-600 border-2 border-purple-300/50 px-4 py-2 shadow-lg">
            <div className="flex items-center space-x-2 text-white">
              <Gem className="w-5 h-5" />
              <span className="font-bold text-lg">{profile.gems}</span>
            </div>
          </Card>
          
          <Button className="bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white p-3 rounded-xl shadow-lg border-2 border-orange-300/50 transition-all duration-200 hover:scale-105">
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="h-full flex flex-col items-center justify-center px-6 pt-24 pb-8">
        
        {/* Game Logo */}
        <div className="mb-8">
          <div className="relative">
            <Card className="bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-600 p-6 rounded-3xl shadow-2xl border-4 border-white/30">
              <img 
                src="/images/logo.png"
                alt="Dobel Domino"
                className="w-24 h-24 object-contain"
              />
            </Card>
            <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold animate-pulse">
              NEW!
            </div>
          </div>
        </div>

        {/* Main Menu Buttons */}
        <div className="w-full max-w-md space-y-4 mb-8">
          
          {/* Play Casual Button */}
          <Button
            onClick={() => handleStartGame('casual')}
            className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white py-6 rounded-2xl shadow-xl border-3 border-green-300/50 transition-all duration-200 hover:scale-105 group"
          >
            <div className="flex items-center justify-center space-x-4 text-xl font-bold">
              <Play className="w-8 h-8 group-hover:animate-pulse" />
              <div className="text-left">
                <div>MAIN KASUAL</div>
                <div className="text-sm opacity-80 font-normal">Berlatih tanpa risiko</div>
              </div>
            </div>
          </Button>

          {/* Play Ranked Button */}
          <Button
            onClick={() => handleStartGame('ranked')}
            className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-6 rounded-2xl shadow-xl border-3 border-red-300/50 transition-all duration-200 hover:scale-105 group"
          >
            <div className="flex items-center justify-center space-x-4 text-xl font-bold">
              <Trophy className="w-8 h-8 group-hover:animate-bounce" />
              <div className="text-left">
                <div>MAIN RANKED</div>
                <div className="text-sm opacity-80 font-normal">Kompetisi berhadiah</div>
              </div>
            </div>
          </Button>
          
          {/* Tournament Button */}
          <Button
            className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white py-6 rounded-2xl shadow-xl border-3 border-purple-300/50 transition-all duration-200 hover:scale-105 group"
          >
            <div className="flex items-center justify-center space-x-4 text-xl font-bold">
              <Crown className="w-8 h-8 group-hover:animate-pulse" />
              <div className="text-left">
                <div>TURNAMEN</div>
                <div className="text-sm opacity-80 font-normal">Hadiah besar menanti</div>
              </div>
            </div>
          </Button>
        </div>

        {/* Feature Cards */}
        <div className="w-full max-w-4xl grid grid-cols-2 md:grid-cols-4 gap-3">
          
          {/* Daily Rewards */}
          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-4 rounded-2xl shadow-lg border-2 border-blue-300/50 hover:scale-105 transition-transform cursor-pointer">
            <div className="text-center">
              <Gift className="w-8 h-8 mx-auto mb-2" />
              <div className="font-bold text-sm">HADIAH</div>
              <div className="text-xs opacity-80">HARIAN</div>
            </div>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-ping"></div>
          </Card>

          {/* Leaderboard */}
          <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-4 rounded-2xl shadow-lg border-2 border-orange-300/50 hover:scale-105 transition-transform cursor-pointer">
            <div className="text-center">
              <Star className="w-8 h-8 mx-auto mb-2" />
              <div className="font-bold text-sm">PAPAN</div>
              <div className="text-xs opacity-80">SKOR</div>
            </div>
          </Card>

          {/* Shop */}
          <Card className="bg-gradient-to-br from-pink-500 to-pink-600 text-white p-4 rounded-2xl shadow-lg border-2 border-pink-300/50 hover:scale-105 transition-transform cursor-pointer">
            <div className="text-center">
              <Gem className="w-8 h-8 mx-auto mb-2" />
              <div className="font-bold text-sm">TOKO</div>
              <div className="text-xs opacity-80">PREMIUM</div>
            </div>
          </Card>

          {/* Events */}
          <Card className="bg-gradient-to-br from-cyan-500 to-cyan-600 text-white p-4 rounded-2xl shadow-lg border-2 border-cyan-300/50 hover:scale-105 transition-transform cursor-pointer">
            <div className="text-center">
              <Zap className="w-8 h-8 mx-auto mb-2" />
              <div className="font-bold text-sm">EVENT</div>
              <div className="text-xs opacity-80">SPESIAL</div>
            </div>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full animate-pulse"></div>
          </Card>
        </div>
      </div>

      {/* Bottom Banner */}
      <div className="absolute bottom-0 left-0 right-0 p-4">
        <Card className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white p-4 rounded-2xl shadow-2xl border-2 border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-bold text-lg">🎉 Event Spesial!</div>
              <div className="text-sm opacity-90">Double XP Weekend - Main sekarang!</div>
            </div>
            <Button className="bg-white/20 hover:bg-white/30 text-white px-6 py-2 rounded-xl font-bold border border-white/30">
              MAIN
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}