import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useEconomy } from '../../lib/stores/useEconomy';
import DominoGameReference from '../domino/DominoGameReference';

interface SimpleDominoGameProps {
  onBack: () => void;
}

const SimpleDominoGame: React.FC<SimpleDominoGameProps> = ({ onBack }) => {
  const { coins, gems, addCoins, addXP } = useEconomy();
  const [gameInProgress, setGameInProgress] = useState(false);
  const [showSpinner, setShowSpinner] = useState(true);
  const [loadingText, setLoadingText] = useState('Menyiapkan permainan...');
  
  // Simple player data
  const playerData = {
    id: 'player_' + Date.now(),
    username: 'ANDA',
    level: 15,
    xp: 2450,
    rank: 'Gold III',
    coins: coins,
    gems: gems,
  };

  // Loading sequence with spin animation
  useEffect(() => {
    const loadingSteps = [
      { text: 'Menyiapkan meja domino...', delay: 800 },
      { text: 'Mengacak kartu domino...', delay: 1000 },
      { text: 'Menunggu pemain lain...', delay: 1200 },
      { text: 'Memulai permainan...', delay: 800 }
    ];
    
    let currentStep = 0;
    
    const runLoadingSequence = () => {
      if (currentStep < loadingSteps.length) {
        setLoadingText(loadingSteps[currentStep].text);
        setTimeout(() => {
          currentStep++;
          runLoadingSequence();
        }, loadingSteps[currentStep].delay);
      } else {
        // Complete loading and start game
        setTimeout(() => {
          setShowSpinner(false);
          setGameInProgress(true);
          toast.success('Game dimulai!');
        }, 500);
      }
    };
    
    runLoadingSequence();
  }, []);

  const startGame = () => {
    setGameInProgress(true);
    toast.success('Memulai game CASUAL melawan 3 bot AI!');
  };

  const handleGameEnd = (result: 'win' | 'lose' | 'draw', xpGained: number) => {
    if (result === 'win') {
      addCoins(50);
      addXP(xpGained);
      toast.success(`Menang! +${xpGained} XP, +50 koin`);
    } else {
      addXP(xpGained);
      toast.info(`+${xpGained} XP`);
    }
    setGameInProgress(false);
  };

  // Show spinning loader
  if (showSpinner) {
    return (
      <div className="w-full h-screen relative overflow-hidden"
           style={{
             background: 'linear-gradient(135deg, #1a5f3f 0%, #0d4f37 25%, #1a5f3f 50%, #0d4f37 75%, #1a5f3f 100%)',
             backgroundSize: '400% 400%',
             animation: 'gradientShift 8s ease infinite'
           }}>
        {/* Green table texture overlay */}
        <div className="absolute inset-0 opacity-60"
             style={{
               backgroundImage: `
                 repeating-linear-gradient(
                   45deg,
                   rgba(34, 197, 94, 0.1) 0px,
                   rgba(34, 197, 94, 0.1) 2px,
                   transparent 2px,
                   transparent 20px
                 ),
                 repeating-linear-gradient(
                   -45deg,
                   rgba(22, 163, 74, 0.1) 0px,
                   rgba(22, 163, 74, 0.1) 2px,
                   transparent 2px,
                   transparent 20px
                 )
               `
             }}>
        </div>
        
        {/* Subtle fabric texture */}
        <div className="absolute inset-0 opacity-30"
             style={{
               backgroundImage: `
                 radial-gradient(circle at 25% 25%, rgba(34, 197, 94, 0.1) 0%, transparent 50%),
                 radial-gradient(circle at 75% 75%, rgba(22, 163, 74, 0.1) 0%, transparent 50%)
               `
             }}>
        </div>

        {/* Header with back button */}
        <div className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-r from-orange-500 to-red-600 px-4 py-3 shadow-2xl">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <button
                onClick={onBack}
                className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors border border-white/30"
              >
                <ArrowLeft className="w-6 h-6 text-white" />
              </button>
              <div className="text-white text-2xl font-black">DOMINO GAME</div>
            </div>
            
            <div className="flex items-center gap-4 text-white">
              <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full">
                <span className="text-yellow-300">🪙</span>
                <span className="font-bold">{coins.toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full">
                <span className="text-blue-300">💎</span>
                <span className="font-bold">{gems.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Spinning loader content */}
        <div className="flex flex-col items-center justify-center z-10 pt-20">
          {/* Spinning domino icon */}
          <div className="relative mb-8">
            <div className="w-24 h-24 bg-white rounded-xl shadow-2xl flex items-center justify-center animate-spin">
              <div className="text-4xl">🀫</div>
            </div>
            {/* Glow effect */}
            <div className="absolute inset-0 w-24 h-24 bg-white/20 rounded-xl blur-xl animate-pulse"></div>
          </div>
          
          {/* Loading text */}
          <div className="text-center">
            <div className="text-2xl font-bold text-white mb-2">
              {loadingText}
            </div>
            <div className="text-white/70">
              Mohon tunggu sebentar...
            </div>
          </div>
          
          {/* Loading dots animation */}
          <div className="flex space-x-2 mt-6">
            <div className="w-3 h-3 bg-white/60 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
            <div className="w-3 h-3 bg-white/60 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
            <div className="w-3 h-3 bg-white/60 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
          </div>
        </div>
      </div>
    );
  }

  if (gameInProgress) {
    return (
      <DominoGameReference
        playerData={playerData}
        onGameEnd={handleGameEnd}
        onBack={() => {
          setGameInProgress(false);
        }}
      />
    );
  }

  return (
    <div className="w-full h-screen bg-gradient-to-br from-orange-500 via-red-500 to-pink-600 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-20">
        <div 
          className="w-full h-full"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 50%, rgba(255, 255, 255, 0.3) 0%, transparent 50%), 
                             radial-gradient(circle at 80% 50%, rgba(255, 255, 255, 0.2) 0%, transparent 50%)`
          }}
        />
      </div>

      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-r from-orange-500 to-red-600 px-4 py-3 shadow-2xl">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="bg-white/20 hover:bg-white/30 p-2 rounded-lg transition-colors border border-white/30"
            >
              <ArrowLeft className="w-6 h-6 text-white" />
            </button>
            <div className="text-white text-2xl font-black">DOMINO GAME</div>
          </div>
          
          <div className="flex items-center gap-4 text-white">
            <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full">
              <span className="text-yellow-300">🪙</span>
              <span className="font-bold">{coins.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full">
              <span className="text-blue-300">💎</span>
              <span className="font-bold">{gems.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-col items-center justify-center z-10 pt-20 pb-10">
        {/* Game Mode Card - CASUAL Only */}
        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border-2 border-white/20 shadow-2xl max-w-md w-full mx-4">
          <div className="text-center mb-6">
            <div className="text-8xl mb-4">🎮</div>
            <div className="text-4xl font-black text-white mb-2">CASUAL</div>
            <div className="text-lg text-white/90 mb-4">Game Domino vs 3 Bot AI</div>
            <div className="text-sm text-white/80 bg-white/20 rounded-full px-4 py-2 inline-block">
              Mode offline - Tidak perlu internet
            </div>
          </div>

          <div className="space-y-3 mb-6">
            <div className="flex justify-between items-center bg-white/10 rounded-lg p-3">
              <span className="text-white/90">Lawan:</span>
              <span className="text-white font-bold">3 Bot AI Pintar</span>
            </div>
            <div className="flex justify-between items-center bg-white/10 rounded-lg p-3">
              <span className="text-white/90">Reward Menang:</span>
              <span className="text-yellow-300 font-bold">+60 XP + 50 Koin</span>
            </div>
            <div className="flex justify-between items-center bg-white/10 rounded-lg p-3">
              <span className="text-white/90">Reward Kalah:</span>
              <span className="text-blue-300 font-bold">+15 XP</span>
            </div>
            <div className="flex justify-between items-center bg-white/10 rounded-lg p-3">
              <span className="text-white/90">Biaya Main:</span>
              <span className="text-green-300 font-bold">GRATIS</span>
            </div>
          </div>

          <button
            onClick={startGame}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 text-white font-black text-xl py-4 px-6 rounded-2xl shadow-xl border-2 border-green-300/50 transition-all duration-300 active:scale-95 hover:scale-105"
          >
            <span className="flex items-center justify-center gap-3">
              <span>🚀</span>
              <span>MULAI BERMAIN</span>
            </span>
          </button>
        </div>

        {/* Bot Info Cards */}
        <div className="mt-8 grid grid-cols-3 gap-4 max-w-4xl">
          <div className="bg-lime-500/20 backdrop-blur-sm rounded-2xl p-4 border border-lime-400/30 text-center">
            <div className="text-3xl mb-2">🤖</div>
            <div className="text-white font-bold text-sm mb-1">Bot Pintar</div>
            <div className="text-white/80 text-xs">Cerdas & Adaptif</div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 border border-white/30 text-center">
            <div className="text-3xl mb-2">🎯</div>
            <div className="text-white font-bold text-sm mb-1">Master AI</div>
            <div className="text-white/80 text-xs">Strategis & Kuat</div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 border border-white/30 text-center">
            <div className="text-3xl mb-2">⚡</div>
            <div className="text-white font-bold text-sm mb-1">Pro Bot</div>
            <div className="text-white/80 text-xs">Cepat & Efisien</div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mt-8 bg-black/20 backdrop-blur-sm rounded-2xl p-6 border border-white/20 text-center">
          <div className="text-white/80 text-sm mb-2">Status Pemain</div>
          <div className="grid grid-cols-3 gap-6 text-white">
            <div>
              <div className="text-2xl font-bold">{playerData.level}</div>
              <div className="text-xs opacity-80">Level</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{playerData.rank}</div>
              <div className="text-xs opacity-80">Rank</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{playerData.xp.toLocaleString()}</div>
              <div className="text-xs opacity-80">Total XP</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleDominoGame;