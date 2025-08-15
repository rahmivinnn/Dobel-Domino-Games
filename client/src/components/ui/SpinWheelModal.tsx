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

  // Wheel segments with casino colors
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">      
      <div className="relative w-80 max-w-[90vw] mx-auto z-10 rounded-2xl p-6 border-2 shadow-2xl" style={{
        background: 'linear-gradient(145deg, #654321, #8b4513)',
        borderColor: '#cd853f',
        boxShadow: '0 12px 32px rgba(101, 67, 33, 0.6), inset 0 2px 4px rgba(255, 255, 255, 0.1)'
      }}>
        
        {/* Simple Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 w-10 h-10 rounded-xl flex items-center justify-center text-white transition-all duration-300 hover:scale-110 border-2"
          style={{
            background: 'linear-gradient(145deg, #dc2626, #991b1b)',
            borderColor: '#fca5a5',
            boxShadow: '0 4px 12px rgba(220, 38, 38, 0.4)'
          }}
        >
          ✕
        </button>

        {/* Centered Content */}
        <div className="text-center">
          {/* Title */}
          <h2 className="text-3xl font-bold mb-6 tracking-wide" style={{
            background: 'linear-gradient(145deg, #ffd700, #daa520)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 2px 4px rgba(0,0,0,0.8)'
          }}>
            Spin Wheel
          </h2>

          {/* Domino Game Style Wheel Container with Fire Effect */}
          <div 
            className={`relative mx-auto mb-4 cursor-pointer w-32 h-32 ${
              isSpinning 
                ? 'domino-spin-animation' 
                : 'hover:scale-105 transition-transform duration-300'
            }`}
            onClick={!hasSpun && !isSpinning ? handleSpin : undefined}
          >
            
            {/* Casino glow effect */}
            {isSpinning && (
              <div className="absolute -inset-2 rounded-full" style={{
                background: 'conic-gradient(from 0deg, #fbbf24, #f59e0b, #d97706, #fbbf24)',
                filter: 'blur(2px)',
                opacity: 0.8
              }}></div>
            )}
            
            
            {/* Wheel Base */}
            <div className="absolute inset-0 rounded-full border-3 border-yellow-400 bg-red-900 shadow-lg" style={{
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.6), inset 0 2px 4px rgba(255, 215, 0, 0.3)'
            }}></div>
            
            {/* Wheel Segments */}
            <div 
              className="absolute inset-2 rounded-full overflow-hidden transition-transform duration-3000 ease-out"
              style={{ 
                transform: `rotate(${spinAngle}deg)`,
                transitionTimingFunction: isSpinning ? 'cubic-bezier(0.25, 0.1, 0.25, 1)' : 'ease-out'
              }}
            >
              <svg viewBox="0 0 200 200" className="w-full h-full">
                {segments.map((segment, index) => {
                  const startAngle = (index * segmentAngle) - 90; // Start from top
                  const endAngle = startAngle + segmentAngle;
                  
                  const startX = 100 + 80 * Math.cos((startAngle * Math.PI) / 180);
                  const startY = 100 + 80 * Math.sin((startAngle * Math.PI) / 180);
                  const endX = 100 + 80 * Math.cos((endAngle * Math.PI) / 180);
                  const endY = 100 + 80 * Math.sin((endAngle * Math.PI) / 180);
                  
                  const largeArcFlag = segmentAngle > 180 ? 1 : 0;
                  
                  const pathData = [
                    `M 100 100`,
                    `L ${startX} ${startY}`,
                    `A 80 80 0 ${largeArcFlag} 1 ${endX} ${endY}`,
                    'Z'
                  ].join(' ');

                  // Text position
                  const textAngle = startAngle + segmentAngle / 2;
                  const textX = 100 + 50 * Math.cos((textAngle * Math.PI) / 180);
                  const textY = 100 + 50 * Math.sin((textAngle * Math.PI) / 180);

                  return (
                    <g key={segment.id}>
                      <path
                        d={pathData}
                        fill={segment.color}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                      <text
                        x={textX}
                        y={textY}
                        fill="white"
                        fontSize="9"
                        fontWeight="900"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${textAngle} ${textX} ${textY})`}
                        style={{
                          fontFamily: 'Arial Black, sans-serif',
                          fontWeight: 'bold',
                          fontSize: '11px'
                        }}
                      >
                        {segment.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Unity-style Center Hub - Interactive */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div 
                className={`w-8 h-8 rounded-full shadow-xl border-2 border-yellow-300 flex items-center justify-center relative landscape:w-6 landscape:h-6 
                  ${!hasSpun && !isSpinning ? 'cursor-pointer' : ''}
                `}
                style={{
                  background: 'radial-gradient(circle at 30% 30%, #fbbf24 0%, #f59e0b 50%, #d97706 100%)',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.3)'
                }}
              >
                <div 
                  className="text-white font-medium text-xs tracking-wider landscape:text-xs"
                  style={{
                    fontFamily: 'Georgia, serif',
                    fontSize: '10px',
                    fontWeight: '500'
                  }}
                >
                  {isSpinning ? '...' : 'SPIN'}
                </div>
                {/* Unity-style inner ring */}
                <div className="absolute inset-1 border border-yellow-200 rounded-full opacity-60"></div>
                <div className="absolute top-0.5 left-0.5 w-1.5 h-1.5 bg-white/40 rounded-full blur-sm"></div>
              </div>
            </div>
            

            {/* Pointer */}
            <div className="absolute top-1 left-1/2 transform -translate-x-1/2 z-10">
              <div className="w-0 h-0 border-l-6 border-r-6 border-b-12 border-transparent border-b-yellow-400 relative">
                <div className="absolute top-1 left-1/2 w-0 h-0 border-l-2 border-r-2 border-b-4 border-transparent border-b-yellow-200 transform -translate-x-1/2"></div>
              </div>
            </div>

          </div>

          {/* Dark Brown Style Result Display */}
          {wonReward && (
            <div className="text-center mb-4 p-4 bg-gradient-to-br from-yellow-600 to-yellow-700 rounded-lg border-2 border-yellow-400 shadow-lg">
              <div className="text-white font-semibold text-lg mb-2" style={{
                textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
              }}>
                Selamat!
              </div>
              <div className="text-yellow-100 font-semibold text-xl" style={{
                textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
              }}>
                {wonReward.label}
              </div>
            </div>
          )}

          {/* Dark Brown Style Claim Button */}
          <div className="text-center">
            {hasSpun && (
              <button
                onClick={handleClaim}
                className="bg-gradient-to-br from-yellow-600 to-yellow-700 hover:from-yellow-500 hover:to-yellow-600 text-white font-semibold py-3 px-6 rounded-lg border-2 border-yellow-400 shadow-lg transition-all duration-300 hover:scale-105"
                style={{
                  textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
                }}
              >
                Terima Hadiah
              </button>
            )}
          </div>

          {/* Simple instruction */}
          {!hasSpun && !isSpinning && (
            <div className="text-center mt-4">
              <p className="text-yellow-200 text-sm">
                Klik untuk putar
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}