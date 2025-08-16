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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{
      background: 'radial-gradient(circle at center, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.98) 100%)'
    }}>
      
      {/* Professional container */}
      <div className="relative z-20 flex items-center justify-center">
        
        {/* Professional Close Button - Fixed positioning */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110 z-50"
          style={{
            background: 'linear-gradient(145deg, #333333 0%, #1a1a1a 100%)',
            boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.1), inset 0 -1px 2px rgba(0,0,0,0.3), 0 4px 8px rgba(0,0,0,0.6)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#ffffff'
          }}
        >
          <span className="text-xl font-bold" style={{
            textShadow: '1px 1px 2px rgba(0,0,0,0.8)'
          }}>×</span>
        </button>

        {/* Just the wheel - centered */}
        <div className="flex flex-col items-center">
          {/* NEW Spin Wheel Image */}
            <div 
              className={`relative mx-auto mb-4 lg:mb-6 cursor-pointer w-80 h-80 lg:w-96 lg:h-96 ${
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
              {/* Professional glow effect when spinning */}
              {isSpinning && (
                <div className="absolute -inset-8 rounded-full" style={{
                  background: 'radial-gradient(circle, rgba(255, 215, 0, 0.6) 0%, rgba(255, 215, 0, 0.3) 50%, transparent 100%)',
                  filter: 'blur(16px)',
                  opacity: 0.9
                }}></div>
              )}
              
              {/* Static professional aura */}
              <div className="absolute -inset-4 rounded-full" style={{
                background: 'radial-gradient(circle, rgba(255, 215, 0, 0.2) 0%, transparent 70%)',
                filter: 'blur(6px)'
              }}></div>
              
              {/* Professional Spin Wheel Image */}
              <img 
                src="/images/spin-wheel-new.png" 
                alt="Spin Wheel"
                className="w-full h-full object-contain relative z-10"
                style={{ 
                  transform: `rotate(${spinAngle}deg)`,
                  transition: isSpinning ? 'transform 3s cubic-bezier(0.25, 0.1, 0.25, 1)' : 'none',
                  filter: 'drop-shadow(0 8px 25px rgba(0,0,0,0.8)) drop-shadow(0 0 15px rgba(255,215,0,0.3))'
                }}
              />
              
              {/* Center Button Overlay */}
              <div className="absolute inset-0 flex items-center justify-center z-20">
                <div 
                  className={`w-20 h-20 lg:w-24 lg:h-24 rounded-full flex items-center justify-center relative
                    ${!hasSpun && !isSpinning ? 'cursor-pointer hover:scale-110' : ''}
                    transition-transform duration-200
                  `}
                  style={{
                    background: 'linear-gradient(145deg, #b8860b 0%, #daa520 30%, #ffd700 60%, #ffed4a 100%)',
                    border: '3px solid rgba(255, 255, 255, 0.9)',
                    boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.3), inset 0 -2px 4px rgba(0,0,0,0.2), 0 8px 20px rgba(255,215,0,0.5)'
                  }}
                >
                  <div 
                    className="font-bold text-base lg:text-lg tracking-wider"
                    style={{
                      fontFamily: 'Arial, sans-serif',
                      color: '#1a1a1a',
                      textShadow: '1px 1px 2px rgba(255,255,255,0.3)'
                    }}
                  >
                    {isSpinning ? 'SPIN!' : 'FREE'}
                  </div>
                </div>
              </div>

              {/* Professional Pointer - positioned at the top */}
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-30">
                <div className="relative">
                  {/* Main pointer */}
                  <div className="w-0 h-0 border-l-6 border-r-6 border-b-12 border-transparent" style={{
                    borderBottomColor: '#dc2626',
                    filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.7))'
                  }}></div>
                  {/* Inner highlight */}
                  <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-2 border-r-2 border-b-4 border-transparent" style={{
                    borderBottomColor: '#f87171'
                  }}></div>
                  {/* Center dot */}
                  <div className="absolute top-3 left-1/2 transform -translate-x-1/2 w-2 h-2 rounded-full" style={{
                    background: 'radial-gradient(circle at center, #fbbf24 0%, #f59e0b 100%)',
                    boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.3), 0 1px 2px rgba(0,0,0,0.4)'
                  }}></div>
                </div>
              </div>
            </div>
          
          {/* Professional Result Display */}
          {wonReward && (
            <div className="absolute top-full mt-6 text-center px-8 py-6 rounded-2xl" style={{
              background: 'linear-gradient(145deg, rgba(22,163,74,0.95) 0%, rgba(34,197,94,0.95) 50%, rgba(74,222,128,0.95) 100%)',
              boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.2), inset 0 -2px 4px rgba(0,0,0,0.2), 0 12px 30px rgba(34,197,94,0.6)',
              border: '2px solid rgba(255,255,255,0.3)'
            }}>
              {/* Success glow */}
              <div className="absolute inset-0 rounded-2xl" style={{
                background: 'radial-gradient(circle at center, rgba(255,255,255,0.1) 0%, transparent 70%)'
              }}></div>
              
              <div className="relative z-10">
                <div className="font-bold text-xl mb-2" style={{
                  color: '#ffffff',
                  textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
                }}>🎉 SELAMAT! 🎉</div>
                <div className="font-semibold text-lg mb-4" style={{
                  color: '#fef3c7',
                  textShadow: '1px 1px 3px rgba(0,0,0,0.8)'
                }}>{wonReward.label}</div>
                <button
                  onClick={handleClaim}
                  className="font-bold py-3 px-6 rounded-xl transition-all duration-200 hover:scale-105"
                  style={{
                    background: 'linear-gradient(145deg, #b8860b 0%, #daa520 30%, #ffd700 60%, #ffed4a 100%)',
                    boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.3), inset 0 -1px 2px rgba(0,0,0,0.2), 0 4px 12px rgba(255,215,0,0.4)',
                    color: '#1a1a1a',
                    textShadow: '1px 1px 2px rgba(255,255,255,0.3)',
                    border: '1px solid rgba(255,215,0,0.6)'
                  }}
                >
                  AMBIL HADIAH
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}