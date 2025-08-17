import { useState } from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import UnityButton from "../ui/UnityButton";
import { Play, Trophy, Gift, Settings, Star, Coins, Gem, Crown, Zap } from "lucide-react";
import { useGame } from "../../lib/stores/useGame";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import PlayerProfile from "./PlayerProfile";
import { getLevelFromXP } from "../../lib/gameSystem";

export default function MainMenu() {
  const { start } = useGame();
  const { profile } = usePlayerData();
  const [showProfile, setShowProfile] = useState(false);

  const handleStartGame = (mode: 'casual' | 'ranked') => {
    start();
  };

  return (
    <div 
      className="w-full h-screen relative overflow-hidden flex"
      style={{
        backgroundImage: 'url(/images/tropical-bg.svg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Clean overlay */}
      <div className="absolute inset-0 bg-black/20"></div>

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
      
      {/* Unity-style Top Bar */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-40">
        {/* Player Info */}
        <div className="flex items-center space-x-3">
          <div
            onClick={() => setShowProfile(true)}
            className="flex items-center px-4 py-2 cursor-pointer bg-gray-900/95 hover:bg-gray-800/95 transition-all duration-200 rounded-lg border border-gray-600 shadow-lg backdrop-blur-sm"
          >
            <div className="w-10 h-10 mr-3 rounded border border-gray-600 bg-gray-800 flex items-center justify-center shadow-md">
              <span className="text-white font-semibold">
                {profile.username.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="text-left text-gray-200">
              <div className="font-semibold text-base">{profile.username}</div>
              <div className="text-xs text-gray-400">Level {getLevelFromXP(profile.xp)}</div>
            </div>
          </div>
        </div>

        {/* Unity-style Currency Display */}
        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-2 px-3 py-2 bg-gray-800/50 border border-gray-600 rounded">
            <Coins className="w-4 h-4 text-yellow-400" />
            <span className="font-semibold text-gray-200">{profile.coins.toLocaleString()}</span>
          </div>
          
          <div className="flex items-center space-x-2 px-3 py-2 bg-gray-800/50 border border-gray-600 rounded">
            <Gem className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold text-gray-200">{profile.gems}</span>
          </div>
          
          <UnityButton variant="secondary" size="sm">
            <Settings className="w-4 h-4" />
          </UnityButton>
        </div>
      </div>

      {/* Main Content */}
      <div className="h-full flex flex-col items-center justify-center px-6 pt-24 pb-8">
        
        {/* Unity-style Game Logo */}
        <div className="mb-8">
          <div className="relative">
            <div className="p-6 bg-gray-900/95 border border-gray-600 shadow-xl rounded-lg backdrop-blur-sm">
              <div className="w-32 h-32 bg-transparent rounded-lg flex items-center justify-center">
                <img 
                  src="/images/new-logo.png" 
                  alt="eSDI Logo" 
                  className="w-full h-full object-contain"
                  style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}
                />
              </div>
            </div>
          </div>
          
          <div className="mt-4 text-center">
            <h1 className="text-3xl font-semibold text-gray-200">
              <img src="/images/new-logo.png" alt="eSDI Logo" className="h-8 w-auto mx-auto" />
            </h1>
          </div>
        </div>

        {/* Unity-style Main Menu Buttons */}
        <div className="w-full max-w-md space-y-4 mb-8">
          
          {/* Play Casual Button */}
          <UnityButton
            onClick={() => handleStartGame('casual')}
            variant="success"
            size="lg"
            className="w-full flex items-center justify-center space-x-4 group"
          >
            <Play className="w-8 h-8 group-hover:animate-pulse" />
            <div className="text-left">
              <div className="text-xl font-bold">MAIN KASUAL</div>
              <div className="text-sm opacity-80 font-normal">Berlatih tanpa risiko</div>
            </div>
          </UnityButton>

          {/* Play Ranked Button */}
          <UnityButton
            onClick={() => handleStartGame('ranked')}
            variant="danger"
            size="lg"
            className="w-full flex items-center justify-center space-x-4 group"
          >
            <Trophy className="w-8 h-8 group-hover:animate-bounce" />
            <div className="text-left">
              <div className="text-xl font-bold">MAIN RANKED</div>
              <div className="text-sm opacity-80 font-normal">Kompetisi berhadiah</div>
            </div>
          </UnityButton>
          
          {/* Tournament Button */}
          <UnityButton
            variant="warning"
            size="lg"
            className="w-full flex items-center justify-center space-x-4 group"
          >
            <Crown className="w-8 h-8 group-hover:animate-pulse" />
            <div className="text-left">
              <div className="text-xl font-bold">TURNAMEN</div>
              <div className="text-sm opacity-80 font-normal">Hadiah besar menanti</div>
            </div>
          </UnityButton>
        </div>

        {/* Unity-style Feature Cards */}
        <div className="w-full max-w-4xl grid grid-cols-2 md:grid-cols-4 gap-3">
          
          {/* Daily Rewards */}
          <div className="relative p-4 text-center cursor-pointer transition-transform hover:scale-105 bg-gray-900/95 border border-gray-600 rounded-lg shadow-lg backdrop-blur-sm">
            <Gift className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <div className="font-medium text-sm text-gray-200">HADIAH</div>
            <div className="text-xs text-gray-400">HARIAN</div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border border-gray-600"></div>
          </div>

          {/* Leaderboard */}
          <div className="p-4 text-center cursor-pointer transition-transform hover:scale-105 bg-gray-900/95 border border-gray-600 rounded-lg shadow-lg backdrop-blur-sm">
            <Star className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <div className="font-medium text-sm text-gray-200">PAPAN</div>
            <div className="text-xs text-gray-400">SKOR</div>
          </div>

          {/* Shop */}
          <div className="p-4 text-center cursor-pointer transition-transform hover:scale-105 bg-gray-900/95 border border-gray-600 rounded-lg shadow-lg backdrop-blur-sm">
            <Gem className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <div className="font-medium text-sm text-gray-200">TOKO</div>
            <div className="text-xs text-gray-400">PREMIUM</div>
          </div>

          {/* Events */}
          <div className="relative p-4 text-center cursor-pointer transition-transform hover:scale-105 bg-gray-900/95 border border-gray-600 rounded-lg shadow-lg backdrop-blur-sm">
            <Zap className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <div className="font-medium text-sm text-gray-200">EVENT</div>
            <div className="text-xs text-gray-400">SPESIAL</div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border border-gray-600"></div>
          </div>
        </div>
      </div>

      {/* Unity-style Bottom Banner */}
      <div className="absolute bottom-0 left-0 right-0 p-4">
        <div className="p-4 bg-gray-900/95 border border-gray-600 shadow-xl rounded-lg backdrop-blur-sm">
          <div className="flex items-center justify-between text-gray-200">
            <div>
              <div className="font-medium text-lg">Event Spesial</div>
              <div className="text-sm text-gray-400">Double XP Weekend - Main sekarang!</div>
            </div>
            <UnityButton variant="secondary" size="md">
              MAIN
            </UnityButton>
          </div>
        </div>
      </div>
    </div>
  );
}