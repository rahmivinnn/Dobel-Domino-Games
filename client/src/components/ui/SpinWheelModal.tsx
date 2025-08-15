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

  // Wheel segments with clean colors
  const segments = [
    { id: 1, label: "500 XP", color: "#dc2626", reward: { type: "xp", amount: 500 } },
    { id: 2, label: "100 Koin", color: "#d97706", reward: { type: "coins", amount: 100 } },
    { id: 3, label: "25 Berlian", color: "#7c3aed", reward: { type: "gems", amount: 25 } },
    { id: 4, label: "1000 XP", color: "#059669", reward: { type: "xp", amount: 1000 } },
    { id: 5, label: "250 Koin", color: "#ca8a04", reward: { type: "coins", amount: 250 } },
    { id: 6, label: "10 Berlian", color: "#be185d", reward: { type: "gems", amount: 10 } },
    { id: 7, label: "JACKPOT!", color: "#b91c1c", reward: { type: "special", amount: 2000 } },
    { id: 8, label: "50 Berlian", color: "#1d4ed8", reward: { type: "gems", amount: 50 } }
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
      
      {/* Landscape-optimized container */}
      <div className="relative w-full max-w-6xl mx-auto z-20 rounded-2xl p-4 lg:p-6 shadow-2xl flex items-center justify-center" style={{
        background: 'rgba(30, 41, 59, 0.95)',
        border: '2px solid rgba(245, 158, 11, 0.8)',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)'
      }}>
        
        {/* Clean Close Button */}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 lg:top-4 lg:right-4 w-10 h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center text-white transition-all duration-300 hover:scale-110 border-2 hover:bg-red-600"
          style={{
            background: 'rgba(239, 68, 68, 0.9)',
            borderColor: 'rgba(245, 158, 11, 0.8)',
            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
          }}
        >
          <span className="text-lg lg:text-xl font-bold">×</span>
        </button>

        {/* Landscape Layout */}
        <div className="w-full flex flex-col lg:flex-row items-center justify-center gap-4 lg:gap-8">
          
          {/* Left side - Wheel */}
          <div className="flex-1 flex flex-col items-center">
            {/* Clean Title */}
            <h2 className="text-2xl lg:text-3xl font-bold mb-4 lg:mb-6 tracking-wide text-white" style={{
              textShadow: '0 2px 4px rgba(0,0,0,0.8)',
              fontFamily: 'Arial, sans-serif'
            }}>
              PUTAR BERHADIAH
            </h2>

            {/* Clean Spin Wheel */}
            <div 
              className={`relative mx-auto mb-4 lg:mb-6 cursor-pointer w-40 h-40 lg:w-56 lg:h-56 ${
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
              {/* Clean glow effect */}
              {isSpinning && (
                <div className="absolute -inset-2 rounded-full" style={{
                  background: 'conic-gradient(from 0deg, #f59e0b, #fbbf24, #eab308, #f59e0b)',
                  filter: 'blur(2px)',
                  opacity: 0.5
                }}></div>
              )}
              
              {/* Clean Wheel Base */}
              <div className="absolute inset-0 rounded-full border-3 shadow-xl" style={{
                background: 'rgba(51, 65, 85, 0.95)',
                borderColor: 'rgba(245, 158, 11, 0.8)',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.6)'
              }}></div>
              
              {/* Clean Wheel Segments */}
              <div 
                className="absolute inset-2 rounded-full overflow-hidden"
                style={{ 
                  transform: `rotate(${spinAngle}deg)`,
                  transition: isSpinning ? 'transform 3s cubic-bezier(0.25, 0.1, 0.25, 1)' : 'none'
                }}
              >
                <svg viewBox="0 0 200 200" className="w-full h-full">
                  {segments.map((segment, index) => {
                    const startAngle = (index * segmentAngle) - 90;
                    const endAngle = startAngle + segmentAngle;
                    
                    const startX = 100 + 85 * Math.cos((startAngle * Math.PI) / 180);
                    const startY = 100 + 85 * Math.sin((startAngle * Math.PI) / 180);
                    const endX = 100 + 85 * Math.cos((endAngle * Math.PI) / 180);
                    const endY = 100 + 85 * Math.sin((endAngle * Math.PI) / 180);
                    
                    const largeArcFlag = segmentAngle > 180 ? 1 : 0;
                    
                    const pathData = [
                      `M 100 100`,
                      `L ${startX} ${startY}`,
                      `A 85 85 0 ${largeArcFlag} 1 ${endX} ${endY}`,
                      'Z'
                    ].join(' ');

                    const textAngle = startAngle + segmentAngle / 2;
                    const textX = 100 + 55 * Math.cos((textAngle * Math.PI) / 180);
                    const textY = 100 + 55 * Math.sin((textAngle * Math.PI) / 180);

                    return (
                      <g key={segment.id}>
                        <path
                          d={pathData}
                          fill={segment.color}
                          stroke="rgba(255, 255, 255, 0.3)"
                          strokeWidth="1"
                        />
                        <text
                          x={textX}
                          y={textY}
                          fill="white"
                          fontSize="9"
                          fontWeight="bold"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${textAngle} ${textX} ${textY})`}
                          style={{
                            fontFamily: 'Arial, sans-serif',
                            textShadow: '1px 1px 2px rgba(0,0,0,0.8)'
                          }}
                        >
                          {segment.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Clean Center Button */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div 
                  className={`w-12 h-12 lg:w-16 lg:h-16 rounded-full shadow-lg border-2 flex items-center justify-center relative
                    ${!hasSpun && !isSpinning ? 'cursor-pointer hover:scale-110' : ''}
                    transition-transform duration-200
                  `}
                  style={{
                    background: 'rgba(245, 158, 11, 0.9)',
                    borderColor: 'rgba(255, 255, 255, 0.5)',
                    boxShadow: '0 4px 12px rgba(245, 158, 11, 0.4)'
                  }}
                >
                  <div 
                    className="text-white font-bold text-xs lg:text-sm tracking-wider"
                    style={{
                      fontFamily: 'Arial, sans-serif',
                      textShadow: '1px 1px 2px rgba(0,0,0,0.8)'
                    }}
                  >
                    {isSpinning ? 'SPIN!' : 'PUTAR'}
                  </div>
                </div>
              </div>

              {/* Clean Pointer */}
              <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 z-30">
                <div className="w-0 h-0 border-l-6 border-r-6 border-b-12 border-transparent" style={{
                  borderBottomColor: 'rgba(245, 158, 11, 0.9)'
                }}></div>
              </div>
            </div>
          </div>
          
          {/* Right side - Results */}
          <div className="flex-1 flex flex-col items-center justify-center min-w-0">
            {/* Clean Result Display */}
            {wonReward && (
              <div className="text-center mb-4 lg:mb-6 p-4 lg:p-6 rounded-xl border-2 shadow-lg" style={{
                background: 'rgba(5, 150, 105, 0.9)',
                borderColor: 'rgba(245, 158, 11, 0.8)'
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

            {/* Clean Claim Button */}
            <div className="text-center">
              {hasSpun && (
                <button
                  onClick={handleClaim}
                  className="text-white font-bold py-3 px-6 lg:py-4 lg:px-8 rounded-xl border-2 shadow-lg transition-all duration-300 hover:scale-105"
                  style={{
                    background: 'rgba(245, 158, 11, 0.9)',
                    borderColor: 'rgba(251, 191, 36, 0.8)',
                    textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
                    fontFamily: 'Arial, sans-serif',
                    fontSize: '16px'
                  }}
                >
                  AMBIL HADIAH
                </button>
              )}
            </div>

            {/* Clean instruction */}
            {!hasSpun && !isSpinning && (
              <div className="text-center mt-4">
                <p className="text-amber-300 text-sm lg:text-base font-medium" style={{
                  fontFamily: 'Arial, sans-serif'
                }}>
                  Klik PUTAR untuk memulai!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}