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
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-amber-800 via-orange-700 to-amber-900">
      {/* Background pattern */}
      <div 
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `radial-gradient(circle at 30% 20%, rgba(255, 193, 7, 0.3) 0%, transparent 50%), 
                           radial-gradient(circle at 70% 80%, rgba(255, 152, 0, 0.3) 0%, transparent 50%),
                           linear-gradient(45deg, rgba(139, 69, 19, 0.1) 25%, transparent 25%, transparent 75%, rgba(139, 69, 19, 0.1) 75%)`
        }}
      ></div>
      
      {/* Overlay gradasi */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/30"></div>
      
      {/* Partikel mengambang */}
      <div className="absolute inset-0">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-amber-400 rounded-full opacity-60 animate-bounce"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`
            }}
          ></div>
        ))}
      </div>

      {/* Konten utama */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-8">
        
        {/* Karakter Higgs */}
        <div 
          className={`transition-all duration-1000 transform ${
            isCharacterVisible 
              ? 'translate-y-0 opacity-100 scale-100' 
              : 'translate-y-20 opacity-0 scale-75'
          }`}
        >
          <div className="relative">
            {/* Efek glow di belakang karakter */}
            <div className="absolute inset-0 bg-amber-400 rounded-full blur-3xl opacity-30 scale-110 animate-pulse"></div>
            
            {/* Karakter utama */}
            <div className="relative w-64 h-80 mx-auto mb-8">
              <img
                src="/images/higgs-character.png"
                alt="Higgs Character"
                className="w-full h-full object-contain drop-shadow-2xl animate-float"
              />
              
              {/* Efek berkilau */}
              <div className="absolute top-4 right-8 w-3 h-3 bg-yellow-300 rounded-full animate-ping"></div>
              <div className="absolute top-12 left-6 w-2 h-2 bg-white rounded-full animate-pulse"></div>
              <div className="absolute bottom-20 right-4 w-2 h-2 bg-amber-300 rounded-full animate-bounce"></div>
            </div>
          </div>
        </div>

        {/* Teks sambutan */}
        <div 
          className={`text-center mb-8 transition-all duration-1000 ${
            showTitle ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
        >
          <Card className="bg-gradient-to-br from-amber-800/90 to-orange-900/90 backdrop-blur-xl border-4 border-amber-500/50 shadow-2xl px-8 py-6">
            <div className="text-white">
              <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-amber-200 to-yellow-100 bg-clip-text text-transparent">
                Selamat Datang Kembali!
              </h1>
              <div className="text-xl mb-2">
                Halo, <span className="text-amber-300 font-bold">{profile.username}</span>! 👋
              </div>
              <div className="text-amber-200 text-lg">
                Siap untuk bermain Domino hari ini?
              </div>
              
              {/* Info singkat player */}
              <div className="flex justify-center items-center space-x-6 mt-4 text-sm">
                <div className="bg-amber-700/50 rounded-lg px-3 py-1">
                  Level {XPSystem.calculateLevelFromXP(profile.xp)}
                </div>
                <div className="bg-yellow-600/50 rounded-lg px-3 py-1">
                  🪙 {profile.coins.toLocaleString()}
                </div>
                <div className="bg-purple-600/50 rounded-lg px-3 py-1">
                  💎 {profile.gems}
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Tombol aksi */}
        <div 
          className={`flex flex-col items-center space-y-4 transition-all duration-1000 ${
            showButtons ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
          }`}
        >
          <Button
            onClick={handleStart}
            className="bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white px-12 py-4 rounded-2xl shadow-2xl border-3 border-amber-400/50 text-xl font-bold transform hover:scale-110 transition-all duration-300 animate-pulse"
          >
            🎯 MULAI BERMAIN
          </Button>
          
          <div className="text-amber-200 text-sm animate-bounce">
            Klik untuk masuk ke menu utama
          </div>
          
          {/* Motivasi hari ini */}
          <Card className="bg-black/40 backdrop-blur-lg border-2 border-amber-600/30 px-6 py-3 mt-6">
            <div className="text-center text-amber-100">
              <div className="text-sm opacity-80">Motivasi Hari Ini:</div>
              <div className="text-base font-medium italic">
                "Setiap permainan adalah kesempatan untuk belajar!"
              </div>
            </div>
          </Card>
        </div>

        {/* Hint untuk interaksi */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2">
          <div className="text-amber-300 text-sm text-center animate-pulse">
            ✨ Tap karakter untuk efek spesial ✨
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