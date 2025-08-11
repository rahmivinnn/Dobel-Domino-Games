import { useState, useEffect } from "react";
import { Sparkles, Crown, Coins, Gift } from "lucide-react";

interface DobelDominoLoadingProps {
  onComplete: () => void;
}

export default function DobelDominoLoading({ onComplete }: DobelDominoLoadingProps) {
  const [progress, setProgress] = useState(0);
  const [currentTip, setCurrentTip] = useState(0);
  const [spinAngle, setSpinAngle] = useState(0);

  const loadingTips = [
    "🎯 Seret kartu domino ke tengah meja untuk bermain",
    "🏆 Menangkan XP dan naik level di Mode Kasual",
    "💎 Kumpulkan koin dan gems untuk upgrade karakter",
    "⭐ Mainkan setiap hari untuk bonus harian",
    "🎲 Dobel Domino - Permainan tradisional Indonesia modern"
  ];

  // Spinning animation
  useEffect(() => {
    const spinInterval = setInterval(() => {
      setSpinAngle(prev => (prev + 8) % 360);
    }, 50);

    return () => clearInterval(spinInterval);
  }, []);

  // Loading progress
  useEffect(() => {
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setTimeout(() => onComplete(), 1000);
          return 100;
        }
        return prev + 3; // Faster loading
      });
    }, 80); // Faster interval

    return () => clearInterval(progressInterval);
  }, [onComplete]);

  // Tip rotation
  useEffect(() => {
    const tipInterval = setInterval(() => {
      setCurrentTip(prev => (prev + 1) % loadingTips.length);
    }, 2000);

    return () => clearInterval(tipInterval);
  }, []);

  return (
    <div 
      className="w-full h-screen relative overflow-hidden flex items-center justify-center"
      style={{
        background: 'linear-gradient(135deg, #1e3a8a 0%, #3730a3 50%, #581c87 100%)'
      }}
    >
      {/* Background Pattern */}
      <div 
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.3'%3E%3Crect width='6' height='6' x='27' y='27'/%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px'
        }}
      />

      {/* Main Content */}
      <div className="relative z-10 text-center">
        
        {/* Game Logo */}
        <div className="mb-8">
          <h1 className="text-6xl font-bold text-white mb-2 tracking-wider drop-shadow-2xl">
            DOBEL DOMINO
          </h1>
          <div className="flex items-center justify-center gap-2 text-yellow-300">
            <Crown className="w-6 h-6" />
            <span className="text-xl font-semibold">Permainan Tradisional Indonesia</span>
            <Crown className="w-6 h-6" />
          </div>
        </div>

        {/* Character Avatar */}
        <div className="relative mb-8">
          <div className="w-48 h-48 mx-auto relative">
            
            {/* Character Container */}
            <div className="absolute inset-4 rounded-full bg-gradient-to-b from-amber-200 to-amber-400 shadow-2xl overflow-hidden border-4 border-yellow-300">
              
              {/* Character Image Background */}
              <div className="w-full h-full bg-gradient-to-b from-amber-100 to-amber-300 flex items-end justify-center relative">
                
                {/* Character SVG */}
                <div className="w-32 h-32 relative">
                  <svg viewBox="0 0 100 120" className="w-full h-full">
                    {/* Body */}
                    <ellipse cx="50" cy="85" rx="25" ry="30" fill="#8B4513" />
                    
                    {/* Head */}
                    <circle cx="50" cy="35" r="20" fill="#D4A574" />
                    
                    {/* Hair */}
                    <path d="M30 25 Q50 15 70 25 Q70 35 50 30 Q30 35 30 25" fill="#654321" />
                    
                    {/* Eyes */}
                    <circle cx="44" cy="32" r="2" fill="#000" />
                    <circle cx="56" cy="32" r="2" fill="#000" />
                    
                    {/* Smile */}
                    <path d="M42 40 Q50 45 58 40" stroke="#000" strokeWidth="1.5" fill="none" />
                    
                    {/* Arms */}
                    <ellipse cx="30" cy="70" rx="8" ry="20" fill="#8B4513" transform="rotate(-20 30 70)" />
                    <ellipse cx="70" cy="70" rx="8" ry="20" fill="#8B4513" transform="rotate(20 70 70)" />
                    
                    {/* Hands holding domino */}
                    <circle cx="25" cy="85" r="5" fill="#D4A574" />
                    <circle cx="75" cy="85" r="5" fill="#D4A574" />
                    
                    {/* Domino in hands */}
                    <rect x="20" y="82" width="10" height="6" rx="1" fill="#fff" stroke="#000" strokeWidth="0.5" />
                    <circle cx="23" cy="84" r="0.8" fill="#000" />
                    <circle cx="27" cy="84" r="0.8" fill="#000" />
                  </svg>
                </div>
                
                {/* Character Glow */}
                <div className="absolute inset-0 bg-gradient-to-t from-transparent via-yellow-200/20 to-transparent animate-pulse"></div>
              </div>
            </div>

            {/* Spinning Ring */}
            <div 
              className="absolute inset-0 border-4 border-transparent border-t-yellow-400 border-r-yellow-400 rounded-full animate-spin"
              style={{
                transform: `rotate(${spinAngle}deg)`,
                transition: 'none'
              }}
            ></div>
            
            {/* Outer Glow Ring */}
            <div className="absolute -inset-2 border-2 border-transparent border-t-white/30 border-r-white/30 rounded-full animate-pulse"></div>
            
            {/* Floating Particles */}
            <div className="absolute inset-0">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-2 h-2 bg-yellow-300 rounded-full animate-bounce"
                  style={{
                    left: `${20 + i * 12}%`,
                    top: `${10 + (i % 2) * 20}%`,
                    animationDelay: `${i * 0.3}s`,
                    animationDuration: '2s'
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="w-80 mx-auto bg-gray-800/50 rounded-full h-3 backdrop-blur-sm border border-gray-600/50">
            <div 
              className="h-full bg-gradient-to-r from-yellow-400 via-yellow-500 to-amber-500 rounded-full transition-all duration-300 ease-out relative overflow-hidden"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"></div>
            </div>
          </div>
          <div className="text-white/80 text-sm mt-2 font-mono">
            Memuat... {progress}%
          </div>
        </div>

        {/* Loading Tips */}
        <div className="mb-8">
          <div className="h-12 flex items-center justify-center">
            <div className="text-center transition-all duration-500 ease-in-out">
              <div className="text-cyan-300 text-lg font-medium">
                {loadingTips[currentTip]}
              </div>
            </div>
          </div>
        </div>

        {/* Game Features */}
        <div className="grid grid-cols-3 gap-6 max-w-md mx-auto">
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div className="text-white/80 text-sm font-medium">XP System</div>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-yellow-500 to-yellow-700 rounded-full flex items-center justify-center">
              <Coins className="w-6 h-6 text-white" />
            </div>
            <div className="text-white/80 text-sm font-medium">Koin & Gems</div>
          </div>
          
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-2 bg-gradient-to-br from-purple-500 to-purple-700 rounded-full flex items-center justify-center">
              <Gift className="w-6 h-6 text-white" />
            </div>
            <div className="text-white/80 text-sm font-medium">Daily Rewards</div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-white/60 text-sm">
          <div>🇮🇩 Made with Love in Indonesia</div>
          <div className="mt-1">Versi 1.0 - Dobel Domino Classic</div>
        </div>
      </div>

      {/* Loading Animation Overlay */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-yellow-400 to-transparent animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse"></div>
      </div>
    </div>
  );
}