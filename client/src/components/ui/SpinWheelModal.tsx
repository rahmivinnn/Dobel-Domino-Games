import { useState } from "react";

interface SpinWheelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (reward: any) => void;
}

export default function SpinWheelModal({ isOpen, onClose, onComplete }: SpinWheelModalProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinAngle, setSpinAngle] = useState(0);
  const [hasSpun, setHasSpun] = useState(false);
  const [wonReward, setWonReward] = useState<any>(null);

  // Wheel segments with rewards
  const segments = [
    { id: 1, label: "500 XP", reward: { type: "xp", amount: 500 } },
    { id: 2, label: "100 Koin", reward: { type: "coins", amount: 100 } },
    { id: 3, label: "25 Berlian", reward: { type: "gems", amount: 25 } },
    { id: 4, label: "1000 XP", reward: { type: "xp", amount: 1000 } },
    { id: 5, label: "250 Koin", reward: { type: "coins", amount: 250 } },
    { id: 6, label: "10 Berlian", reward: { type: "gems", amount: 10 } },
    { id: 7, label: "JACKPOT!", reward: { type: "special", amount: 2000 } },
    { id: 8, label: "50 Berlian", reward: { type: "gems", amount: 50 } }
  ];

  const segmentAngle = 360 / segments.length; // 45 degrees per segment

  const handleSpin = () => {
    if (isSpinning || hasSpun) return;

    setIsSpinning(true);
    
    // Random spin: 5-8 full rotations + random segment
    const fullRotations = 5 + Math.random() * 3;
    const randomSegment = Math.floor(Math.random() * segments.length);
    const finalAngle = (fullRotations * 360) + (randomSegment * segmentAngle) + (segmentAngle / 2);
    
    setSpinAngle(finalAngle);

    // After spinning, determine the reward
    setTimeout(() => {
      setIsSpinning(false);
      setHasSpun(true);
      const reward = segments[randomSegment];
      setWonReward(reward);
    }, 3000);
  };

  const handleClaim = () => {
    if (wonReward) {
      onComplete(wonReward.reward);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        backgroundImage: 'url(/images/new-bg.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40"></div>
      
      {/* Character positioned for landscape */}
      <div className="absolute left-4 bottom-4 z-10 lg:left-8 lg:bottom-8">
        <img 
          src="/images/w8.png" 
          alt="Spin Character"
          className="h-32 lg:h-48 w-auto drop-shadow-2xl"
          onError={(e) => {
            e.currentTarget.src = "/images/w2.png";
          }}
        />
      </div>
      
      {/* GREEN-themed landscape-optimized container */}
      <div className="relative w-full max-w-6xl mx-auto z-20 rounded-2xl p-4 lg:p-6 shadow-2xl flex items-center justify-center" style={{
        background: 'rgba(5, 150, 105, 0.95)',
        border: '2px solid rgba(34, 197, 94, 0.8)',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)'
      }}>
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 lg:top-4 lg:right-4 w-10 h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center text-white transition-all duration-300 hover:scale-110 border-2 hover:bg-red-600"
          style={{
            background: 'rgba(239, 68, 68, 0.9)',
            borderColor: 'rgba(34, 197, 94, 0.8)',
            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
          }}
        >
          <span className="text-lg lg:text-xl font-bold">×</span>
        </button>

        {/* Landscape Layout */}
        <div className="w-full flex flex-col lg:flex-row items-center justify-center gap-4 lg:gap-8">
          
          {/* Left side - Wheel */}
          <div className="flex-1 flex flex-col items-center">
            {/* Title */}
            <h2 className="text-2xl lg:text-3xl font-bold mb-4 lg:mb-6 tracking-wide text-white" style={{
              textShadow: '0 2px 4px rgba(0,0,0,0.8)',
              fontFamily: 'Arial, sans-serif'
            }}>
              PUTAR BERHADIAH
            </h2>

            {/* NEW Spin Wheel Image */}
            <div 
              className={`relative mx-auto mb-4 lg:mb-6 cursor-pointer w-48 h-48 lg:w-64 lg:h-64 ${
                isSpinning 
                  ? 'animate-spin' 
                  : 'hover:scale-105 transition-transform duration-300'
              }`}
              style={{
                animationDuration: isSpinning ? '3s' : '0s',
                animationTimingFunction: 'cubic-bezier(0.25, 0.1, 0.25, 1)'
              }}
              onClick={!hasSpun && !isSpinning ? handleSpin : undefined}
            >
              {/* Glow effect when spinning */}
              {isSpinning && (
                <div className="absolute -inset-4 rounded-full" style={{
                  background: 'radial-gradient(circle, rgba(34, 197, 94, 0.6), rgba(34, 197, 94, 0.3), transparent)',
                  filter: 'blur(8px)',
                  opacity: 0.8
                }}></div>
              )}
              
              {/* Spin Wheel Image */}
              <img 
                src="/images/spin-wheel.png" 
                alt="Spin Wheel"
                className="w-full h-full object-contain drop-shadow-2xl relative z-10"
                style={{ 
                  transform: `rotate(${spinAngle}deg)`,
                  transition: isSpinning ? 'transform 3s cubic-bezier(0.25, 0.1, 0.25, 1)' : 'none'
                }}
              />
              
              {/* Center Button Overlay */}
              <div className="absolute inset-0 flex items-center justify-center z-20">
                <div 
                  className={`w-16 h-16 lg:w-20 lg:h-20 rounded-full shadow-lg border-3 flex items-center justify-center relative
                    ${!hasSpun && !isSpinning ? 'cursor-pointer hover:scale-110' : ''}
                    transition-transform duration-200
                  `}
                  style={{
                    background: 'rgba(249, 115, 22, 0.95)',
                    border: '3px solid rgba(255, 255, 255, 0.8)',
                    boxShadow: '0 6px 16px rgba(249, 115, 22, 0.4)'
                  }}
                >
                  <div 
                    className="text-white font-bold text-sm lg:text-base tracking-wider"
                    style={{
                      fontFamily: 'Arial, sans-serif',
                      textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
                    }}
                  >
                    {isSpinning ? 'SPIN!' : 'FREE'}
                  </div>
                </div>
              </div>

              {/* Pointer - positioned at the top */}
              <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 z-30">
                <div className="w-0 h-0 border-l-4 border-r-4 border-b-8 border-transparent" style={{
                  borderBottomColor: 'rgba(239, 68, 68, 0.9)',
                  filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))'
                }}></div>
              </div>
            </div>
          </div>
          
          {/* Right side - Results */}
          <div className="flex-1 flex flex-col items-center justify-center min-w-0">
            {/* Result Display */}
            {wonReward && (
              <div className="text-center mb-4 lg:mb-6 p-4 lg:p-6 rounded-xl border-2 shadow-lg" style={{
                background: 'rgba(34, 197, 94, 0.9)',
                borderColor: 'rgba(34, 197, 94, 0.8)'
              }}>
                <div className="text-white font-bold text-xl lg:text-2xl mb-2" style={{
                  textShadow: '1px 1px 3px rgba(0,0,0,0.8)',
                  fontFamily: 'Arial, sans-serif'
                }}>
                  🎉 SELAMAT! 🎉
                </div>
                <div className="text-yellow-100 font-bold text-lg lg:text-xl" style={{
                  textShadow: '1px 1px 3px rgba(0,0,0,0.8)',
                  fontFamily: 'Arial, sans-serif'
                }}>
                  {wonReward.label}
                </div>
              </div>
            )}

            {/* Claim Button */}
            <div className="text-center">
              {hasSpun && (
                <button
                  onClick={handleClaim}
                  className="text-white font-bold py-3 px-6 lg:py-4 lg:px-8 rounded-xl border-2 shadow-lg transition-all duration-300 hover:scale-105"
                  style={{
                    background: 'rgba(34, 197, 94, 0.9)',
                    borderColor: 'rgba(34, 197, 94, 0.8)',
                    textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
                    fontFamily: 'Arial, sans-serif',
                    fontSize: '16px'
                  }}
                >
                  AMBIL HADIAH
                </button>
              )}
            </div>

            {/* Instruction */}
            {!hasSpun && !isSpinning && (
              <div className="text-center mt-4">
                <p className="text-amber-300 text-sm lg:text-base font-medium" style={{
                  fontFamily: 'Arial, sans-serif'
                }}>
                  Klik wheel untuk memulai!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}