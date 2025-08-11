import { useState } from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import UnityButton from "../ui/UnityButton";
import { Play, Trophy, Gift, Settings, Star, Coins, Gem, Crown, Zap } from "lucide-react";
import { useDominoGame } from "../../lib/stores/useDominoGame";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import PlayerProfile from "./PlayerProfile";
import XPSystem from "../../lib/domino/xpSystem";

export default function MainMenu() {
  const { startGame } = useDominoGame();
  const { profile } = usePlayerData();
  const [showProfile, setShowProfile] = useState(false);

  const handleStartGame = (mode: 'casual' | 'ranked') => {
    startGame(mode);
  };

  return (
    <div className="w-full h-screen relative overflow-hidden bg-gradient-to-b from-stone-800 via-amber-900 to-orange-900">
      {/* Unity-style wood texture background */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(ellipse at center, rgba(139, 69, 19, 0.3) 0%, transparent 70%),
            linear-gradient(180deg, rgba(101, 67, 33, 0.6) 0%, rgba(120, 53, 15, 0.4) 50%, rgba(92, 51, 23, 0.7) 100%),
            repeating-linear-gradient(
              90deg,
              rgba(139, 69, 19, 0.1) 0px,
              rgba(160, 82, 45, 0.1) 3px,
              rgba(139, 69, 19, 0.1) 6px
            )
          `,
          backgroundBlendMode: 'multiply'
        }}
      ></div>
      
      {/* Wood grain texture overlay */}
      <div className="absolute inset-0 opacity-20" 
        style={{
          backgroundImage: `repeating-linear-gradient(
            0deg,
            rgba(101, 67, 33, 0.2) 0px,
            rgba(139, 69, 19, 0.1) 1px,
            rgba(101, 67, 33, 0.2) 2px
          )`
        }}
      ></div>

      {/* Profile Modal */}
      {showProfile && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center">
          <PlayerProfile onClose={() => setShowProfile(false)} />
        </div>
      )}
      
      {/* Unity-style Top Bar */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-40">
        {/* Player Info */}
        <div className="flex items-center space-x-3">
          <div
            onClick={() => setShowProfile(true)}
            className="flex items-center px-4 py-2 cursor-pointer border-3 bg-gradient-to-b from-amber-800 to-amber-900 hover:from-amber-700 hover:to-amber-800 transition-all duration-200"
            style={{
              borderColor: '#CD853F',
              borderStyle: 'ridge',
              borderRadius: '8px',
              boxShadow: '0 4px 8px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.1)'
            }}
          >
            <div 
              className="w-10 h-10 mr-3 rounded border-2 bg-cover bg-center shadow-md"
              style={{
                backgroundColor: '#8B4513',
                borderColor: '#CD853F'
              }}
            >
              <div className="w-full h-full rounded bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center text-white font-bold">
                {profile.username.charAt(0).toUpperCase()}
              </div>
            </div>
            <div className="text-left text-amber-100">
              <div className="font-bold text-base">{profile.username}</div>
              <div className="text-xs opacity-80">Level {XPSystem.calculateLevelFromXP(profile.xp)}</div>
            </div>
          </div>
        </div>

        {/* Unity-style Currency Display */}
        <div className="flex items-center space-x-2">
          <div 
            className="flex items-center space-x-2 px-3 py-2 border-2"
            style={{
              backgroundColor: '#DAA520',
              borderColor: '#FFD700',
              borderStyle: 'inset',
              borderRadius: '6px'
            }}
          >
            <Coins className="w-4 h-4 text-yellow-100" />
            <span className="font-bold text-yellow-100">{profile.coins.toLocaleString()}</span>
          </div>
          
          <div 
            className="flex items-center space-x-2 px-3 py-2 border-2"
            style={{
              backgroundColor: '#663399',
              borderColor: '#9966CC',
              borderStyle: 'inset',
              borderRadius: '6px'
            }}
          >
            <Gem className="w-4 h-4 text-purple-100" />
            <span className="font-bold text-purple-100">{profile.gems}</span>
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
            <div 
              className="p-6 border-4 shadow-2xl"
              style={{
                background: 'linear-gradient(to bottom, #DAA520 0%, #FFD700 50%, #DAA520 100%)',
                borderColor: '#CD853F',
                borderStyle: 'ridge',
                borderRadius: '16px',
                boxShadow: '0 8px 16px rgba(0,0,0,0.6), inset 0 2px 4px rgba(255,255,255,0.3)'
              }}
            >
              <div className="w-24 h-24 bg-gradient-to-br from-amber-700 to-amber-900 rounded-lg flex items-center justify-center shadow-inner">
                <span className="text-4xl font-bold text-yellow-100">🎲</span>
              </div>
            </div>
            <div 
              className="absolute -top-2 -right-2 px-2 py-1 text-xs font-bold animate-pulse border-2"
              style={{
                background: 'linear-gradient(to bottom, #DC143C 0%, #FF6347 50%, #DC143C 100%)',
                borderColor: '#FFB6C1',
                color: '#FFF0F5',
                borderRadius: '12px'
              }}
            >
              NEW!
            </div>
          </div>
          
          <div className="mt-4 text-center">
            <h1 className="text-3xl font-bold text-yellow-100 drop-shadow-lg">
              DOMINO CHAMPION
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
          <div 
            className="relative p-4 text-center cursor-pointer transition-transform hover:scale-105 border-3"
            style={{
              background: 'linear-gradient(to bottom, #4169E1 0%, #6495ED 50%, #4169E1 100%)',
              borderColor: '#87CEEB',
              borderStyle: 'ridge',
              borderRadius: '12px',
              boxShadow: '0 4px 8px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.2)'
            }}
          >
            <Gift className="w-8 h-8 mx-auto mb-2 text-white" />
            <div className="font-bold text-sm text-white">HADIAH</div>
            <div className="text-xs opacity-80 text-white">HARIAN</div>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full animate-ping border border-white"></div>
          </div>

          {/* Leaderboard */}
          <div 
            className="p-4 text-center cursor-pointer transition-transform hover:scale-105 border-3"
            style={{
              background: 'linear-gradient(to bottom, #FF8C00 0%, #FFA500 50%, #FF8C00 100%)',
              borderColor: '#FFE4B5',
              borderStyle: 'ridge',
              borderRadius: '12px',
              boxShadow: '0 4px 8px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.2)'
            }}
          >
            <Star className="w-8 h-8 mx-auto mb-2 text-white" />
            <div className="font-bold text-sm text-white">PAPAN</div>
            <div className="text-xs opacity-80 text-white">SKOR</div>
          </div>

          {/* Shop */}
          <div 
            className="p-4 text-center cursor-pointer transition-transform hover:scale-105 border-3"
            style={{
              background: 'linear-gradient(to bottom, #DA70D6 0%, #FF69B4 50%, #DA70D6 100%)',
              borderColor: '#FFB6C1',
              borderStyle: 'ridge',
              borderRadius: '12px',
              boxShadow: '0 4px 8px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.2)'
            }}
          >
            <Gem className="w-8 h-8 mx-auto mb-2 text-white" />
            <div className="font-bold text-sm text-white">TOKO</div>
            <div className="text-xs opacity-80 text-white">PREMIUM</div>
          </div>

          {/* Events */}
          <div 
            className="relative p-4 text-center cursor-pointer transition-transform hover:scale-105 border-3"
            style={{
              background: 'linear-gradient(to bottom, #00CED1 0%, #48D1CC 50%, #00CED1 100%)',
              borderColor: '#AFEEEE',
              borderStyle: 'ridge',
              borderRadius: '12px',
              boxShadow: '0 4px 8px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.2)'
            }}
          >
            <Zap className="w-8 h-8 mx-auto mb-2 text-white" />
            <div className="font-bold text-sm text-white">EVENT</div>
            <div className="text-xs opacity-80 text-white">SPESIAL</div>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full animate-pulse border border-white"></div>
          </div>
        </div>
      </div>

      {/* Unity-style Bottom Banner */}
      <div className="absolute bottom-0 left-0 right-0 p-4">
        <div 
          className="p-4 border-3 shadow-2xl"
          style={{
            background: 'linear-gradient(to right, #4B0082 0%, #8A2BE2 50%, #FF69B4 100%)',
            borderColor: '#DDA0DD',
            borderStyle: 'ridge',
            borderRadius: '16px',
            boxShadow: '0 6px 12px rgba(0,0,0,0.6), inset 0 2px 4px rgba(255,255,255,0.2)'
          }}
        >
          <div className="flex items-center justify-between text-white">
            <div>
              <div className="font-bold text-lg">🎉 Event Spesial!</div>
              <div className="text-sm opacity-90">Double XP Weekend - Main sekarang!</div>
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