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
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-b from-stone-800 via-amber-900 to-orange-900">
      {/* Unity-style wood texture background */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(ellipse at top, rgba(139, 69, 19, 0.4) 0%, transparent 70%),
            linear-gradient(180deg, rgba(101, 67, 33, 0.8) 0%, rgba(120, 53, 15, 0.6) 50%, rgba(92, 51, 23, 0.9) 100%),
            repeating-linear-gradient(
              90deg,
              rgba(139, 69, 19, 0.1) 0px,
              rgba(160, 82, 45, 0.1) 2px,
              rgba(139, 69, 19, 0.1) 4px
            )
          `,
          backgroundBlendMode: 'multiply'
        }}
      ></div>
      
      {/* Wood grain texture overlay */}
      <div className="absolute inset-0 opacity-30" 
        style={{
          backgroundImage: `repeating-linear-gradient(
            0deg,
            rgba(101, 67, 33, 0.3) 0px,
            rgba(139, 69, 19, 0.1) 1px,
            rgba(101, 67, 33, 0.3) 2px
          )`
        }}
      ></div>
      
      {/* Unity-style floating particles */}
      <div className="absolute inset-0">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute opacity-40 animate-pulse"
            style={{
              left: `${20 + Math.random() * 60}%`,
              top: `${20 + Math.random() * 60}%`,
              animationDelay: `${Math.random() * 4}s`,
              animationDuration: `${3 + Math.random() * 2}s`
            }}
          >
            <div className="w-1 h-1 bg-yellow-600 rounded-full shadow-lg"></div>
          </div>
        ))}
      </div>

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
            {/* Unity-style character backdrop */}
            <div className="absolute -inset-8 bg-gradient-radial from-amber-700/20 via-transparent to-transparent rounded-full"></div>
            
            {/* Character platform shadow */}
            <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-32 h-8 bg-black/20 rounded-full blur-md"></div>
            
            {/* Karakter utama */}
            <div className="relative w-56 h-72 mx-auto mb-6">
              <img
                src="/images/higgs-character.png"
                alt="Higgs Character"
                className="w-full h-full object-contain filter drop-shadow-lg animate-float"
                style={{ filter: 'drop-shadow(4px 8px 12px rgba(0,0,0,0.4))' }}
              />
              
              {/* Subtle sparkles */}
              <div className="absolute top-8 right-12 w-1 h-1 bg-yellow-400 rounded-full animate-ping opacity-60"></div>
              <div className="absolute top-16 left-8 w-1 h-1 bg-amber-300 rounded-full animate-pulse opacity-40"></div>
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
            {/* Unity-style wooden panel background */}
            <div 
              className="relative bg-gradient-to-b from-amber-900 to-yellow-900 p-6 border-4 shadow-2xl"
              style={{
                borderColor: '#8B4513',
                borderStyle: 'ridge',
                backgroundColor: '#A0522D',
                backgroundImage: `linear-gradient(45deg, rgba(139,69,19,0.3) 25%, transparent 25%, transparent 75%, rgba(139,69,19,0.3) 75%)`
              }}
            >
              {/* Corner decorations */}
              <div className="absolute top-1 left-1 w-3 h-3 border-l-2 border-t-2 border-yellow-600"></div>
              <div className="absolute top-1 right-1 w-3 h-3 border-r-2 border-t-2 border-yellow-600"></div>
              <div className="absolute bottom-1 left-1 w-3 h-3 border-l-2 border-b-2 border-yellow-600"></div>
              <div className="absolute bottom-1 right-1 w-3 h-3 border-r-2 border-b-2 border-yellow-600"></div>
              
              <div className="relative z-10">
                <h1 className="text-2xl font-bold mb-3 text-yellow-100 drop-shadow-lg">
                  Selamat Datang Kembali!
                </h1>
                <div className="text-lg mb-2 text-amber-100">
                  Halo, <span className="text-yellow-200 font-bold">{profile.username}</span>!
                </div>
                <div className="text-amber-200 mb-4">
                  Siap untuk bermain Domino hari ini?
                </div>
                
                {/* Player info with Unity-style badges */}
                <div className="flex justify-center items-center space-x-3 text-sm">
                  <div 
                    className="px-3 py-1 text-yellow-100 font-medium border-2"
                    style={{
                      backgroundColor: '#8B4513',
                      borderColor: '#CD853F',
                      borderStyle: 'inset'
                    }}
                  >
                    Level {XPSystem.calculateLevelFromXP(profile.xp)}
                  </div>
                  <div 
                    className="px-3 py-1 text-yellow-100 font-medium border-2"
                    style={{
                      backgroundColor: '#DAA520',
                      borderColor: '#FFD700',
                      borderStyle: 'inset'
                    }}
                  >
                    {profile.coins.toLocaleString()}
                  </div>
                  <div 
                    className="px-3 py-1 text-purple-100 font-medium border-2"
                    style={{
                      backgroundColor: '#663399',
                      borderColor: '#9966CC',
                      borderStyle: 'inset'
                    }}
                  >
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
              style={{
                background: 'linear-gradient(to bottom, #8B4513 0%, #A0522D 50%, #8B4513 100%)',
                border: '3px ridge #CD853F',
                padding: '12px 40px',
                fontSize: '18px',
                fontWeight: 'bold',
                color: '#FFF8DC',
                textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                borderRadius: '8px',
                boxShadow: '0 6px 12px rgba(0,0,0,0.6), inset 0 1px 2px rgba(255,255,255,0.2)',
                transition: 'all 0.2s ease'
              }}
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
            
            {/* Button glow effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-yellow-600 to-amber-600 rounded-lg opacity-20 group-hover:opacity-30 blur"></div>
          </div>
          
          <div className="text-amber-200 text-sm">
            Klik untuk masuk ke menu utama
          </div>
          
          {/* Unity-style quote panel */}
          <div 
            className="max-w-sm p-4 border-2 bg-gradient-to-b from-stone-800 to-stone-900 text-center"
            style={{
              borderColor: '#8B4513',
              borderStyle: 'groove'
            }}
          >
            <div className="text-amber-200 text-sm mb-1">Motivasi Hari Ini:</div>
            <div className="text-yellow-100 font-medium italic">
              "Setiap permainan adalah kesempatan untuk belajar!"
            </div>
          </div>
        </div>

        {/* Unity-style interaction hint */}
        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2">
          <div 
            className="px-4 py-2 text-sm text-center border-2 bg-gradient-to-r from-stone-700 to-stone-800 animate-pulse"
            style={{
              borderColor: '#8B4513',
              borderStyle: 'inset',
              color: '#DEB887'
            }}
          >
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