import React, { useState, useEffect } from 'react';
import { Button } from './button';
import { Card } from './card';
import { useDominoGame } from '../../lib/stores/useDominoGame';
import { usePlayerData } from '../../lib/stores/usePlayerData';
import XPSystem from '../../lib/domino/xpSystem';

interface OpeningScreenProps {
  onComplete: () => void;
}

export default function OpeningScreen({ onComplete }: OpeningScreenProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isCharacterVisible, setIsCharacterVisible] = useState(false);
  const [showTitle, setShowTitle] = useState(false);
  const [showButtons, setShowButtons] = useState(false);
  const { profile } = usePlayerData();
  const { setGameState } = useDominoGame();

  useEffect(() => {
    const sequence = [
      () => setIsCharacterVisible(true),
      () => setShowTitle(true), 
      () => setShowButtons(true)
    ];

    const timer = setTimeout(() => {
      if (currentStep < sequence.length) {
        sequence[currentStep]();
        setCurrentStep(prev => prev + 1);
      }
    }, currentStep === 0 ? 500 : 800);

    return () => clearTimeout(timer);
  }, [currentStep]);

  const handleStart = () => {
    setGameState('menu');
    onComplete();
  };

  return (
    <div 
      className="min-h-screen w-full relative overflow-hidden"
      style={{
        backgroundImage: 'url(/images/village-background-bright.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Overlay untuk contrast */}
      <div className="absolute inset-0 bg-black/30"></div>

      {/* Konten utama */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-8">
        
        {/* Karakter Higgs dengan Unity-style presentation */}
        <div 
          className={`transition-all duration-1200 transform ${
            isCharacterVisible 
              ? 'translate-y-0 opacity-100 scale-100' 
              : 'translate-y-16 opacity-0 scale-90'
          }`}
        >
          <div className="relative">
            {/* Character platform shadow */}
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-32 h-8 bg-black/20 rounded-full blur-md"></div>
            
            {/* Karakter utama */}
            <div className="relative w-56 h-72 mx-auto mb-6">
              <img
                src="/images/higgs-character.png"
                alt="Higgs Character"
                className="w-full h-full object-contain"
                style={{ filter: 'drop-shadow(4px 8px 12px rgba(0,0,0,0.4))' }}
              />
            </div>
          </div>
        </div>

        {/* Unity-style welcome panel */}
        <div 
          className={`text-center mb-8 transition-all duration-1200 ${
            showTitle ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          {/* Main welcome panel with Unity-style border */}
          <div className="relative max-w-md mx-auto">
            <div className="relative bg-gray-900/95 p-6 border border-gray-600 shadow-xl rounded-lg backdrop-blur-sm">
              
              <div className="relative z-10">
                <h1 className="text-2xl font-semibold mb-3 text-gray-200">
                  Selamat Datang Kembali!
                </h1>
                <div className="text-lg mb-2 text-gray-200">
                  Halo, <span className="text-white font-semibold">{profile.username}</span>!
                </div>
                <div className="text-gray-300 mb-4">
                  Siap untuk bermain Domino hari ini?
                </div>
                
                {/* Player info with Unity-style badges */}
                <div className="flex justify-center items-center space-x-3 text-sm">
                  <div className="px-3 py-1 bg-gray-800/50 border border-gray-600 rounded text-gray-200 font-medium">
                    Level {XPSystem.calculateLevelFromXP(profile.xp)}
                  </div>
                  <div className="px-3 py-1 bg-gray-800/50 border border-gray-600 rounded text-gray-200 font-medium">
                    {profile.coins.toLocaleString()}
                  </div>
                  <div className="px-3 py-1 bg-gray-800/50 border border-gray-600 rounded text-gray-200 font-medium">
                    {profile.gems}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Unity-style action button */}
        <div 
          className={`flex flex-col items-center space-y-6 transition-all duration-1200 ${
            showButtons ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          {/* Main Unity-style button */}
          <div className="relative">
            <button
              onClick={handleStart}
              className="relative group"
              className="bg-blue-600 hover:bg-blue-700 border border-blue-500 px-10 py-3 text-lg font-semibold text-white rounded transition-all duration-200 shadow-lg"
              onMouseDown={(e) => {
                e.currentTarget.style.transform = 'translateY(2px)';
                e.currentTarget.style.boxShadow = '0 2px 6px rgba(0,0,0,0.6), inset 0 1px 2px rgba(255,255,255,0.2)';
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.6), inset 0 1px 2px rgba(255,255,255,0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 6px 12px rgba(0,0,0,0.6), inset 0 1px 2px rgba(255,255,255,0.2)';
              }}
            >
              MULAI BERMAIN
            </button>
          </div>
          
          <div className="text-gray-400 text-sm">
            Klik untuk masuk ke menu utama
          </div>
          
          {/* Unity-style quote panel */}
          <div className="max-w-sm p-4 bg-gray-900/95 border border-gray-600 rounded-lg text-center backdrop-blur-sm">
            <div className="text-gray-400 text-sm mb-1">Motivasi Hari Ini:</div>
            <div className="text-gray-200 font-medium italic">
              "Setiap permainan adalah kesempatan untuk belajar!"
            </div>
          </div>
        </div>

        {/* Unity-style interaction hint */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2">
          <div className="px-4 py-2 text-sm text-center bg-gray-900/95 border border-gray-600 rounded text-gray-400 backdrop-blur-sm">
            Tap karakter untuk efek spesial
          </div>
        </div>
      </div>

      {/* Karakter yang bisa diklik untuk efek */}
      {isCharacterVisible && (
        <div 
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-80 cursor-pointer z-20"
          onClick={() => {
            // Efek klik - buat konfetti atau animasi
            const colors = ['#F59E0B', '#EAB308', '#F97316', '#DC2626'];
            for (let i = 0; i < 12; i++) {
              setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.style.cssText = `
                  position: absolute;
                  width: 8px;
                  height: 8px;
                  background: ${colors[Math.floor(Math.random() * colors.length)]};
                  border-radius: 50%;
                  pointer-events: none;
                  z-index: 9999;
                  left: 50%;
                  top: 40%;
                  transform: translate(-50%, -50%);
                  animation: confettiFall ${1 + Math.random()}s ease-out forwards;
                `;
                
                document.body.appendChild(confetti);
                setTimeout(() => confetti.remove(), 2000);
              }, i * 100);
            }
          }}
        >
        </div>
      )}

      {/* CSS untuk animasi */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            25% { transform: translateY(-10px) rotate(1deg); }
            50% { transform: translateY(-5px) rotate(-1deg); }
            75% { transform: translateY(-15px) rotate(0.5deg); }
          }
          
          @keyframes confettiFall {
            0% {
              transform: translate(-50%, -50%) rotate(0deg);
              opacity: 1;
            }
            100% {
              transform: translate(-100px, 200px) rotate(720deg);
              opacity: 0;
            }
          }
          
          .animate-float {
            animation: float 4s ease-in-out infinite;
          }
        `
      }} />
    </div>
  );
}