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

  // Wheel segments with muted colors
  const segments = [
    { id: 1, label: "500 XP", color: "#7c2d2d", reward: { type: "xp", amount: 500 } },
    { id: 2, label: "100 Koin", color: "#7c5d2d", reward: { type: "coins", amount: 100 } },
    { id: 3, label: "25 Berlian", color: "#4c3d7c", reward: { type: "gems", amount: 25 } },
    { id: 4, label: "1000 XP", color: "#2d5a2d", reward: { type: "xp", amount: 1000 } },
    { id: 5, label: "250 Koin", color: "#6b4d2d", reward: { type: "coins", amount: 250 } },
    { id: 6, label: "10 Berlian", color: "#5a2d4c", reward: { type: "gems", amount: 10 } },
    { id: 7, label: "JACKPOT!", color: "#3d2d1a", reward: { type: "special", amount: 2000 } },
    { id: 8, label: "50 Berlian", color: "#2d3d5a", reward: { type: "gems", amount: 50 } }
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
      <div className="relative w-72 max-w-[90vw] mx-auto z-10 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-4 border-2 border-gray-600 shadow-2xl">
        
        {/* Simple Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 w-8 h-8 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white transition-colors"
        >
          ✕
        </button>

        {/* Centered Content */}
        <div className="text-center">
          {/* Title */}
          <h2 className="text-gray-300 text-2xl font-bold mb-6 tracking-wide" style={{
            textShadow: '1px 1px 2px rgba(0,0,0,0.5)'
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
            
            {/* Subtle spinning effect */}
            {isSpinning && (
              <div className="absolute -inset-2 rounded-full" style={{
                background: 'conic-gradient(from 0deg, #4a5568, #2d3748, #4a5568)',
                filter: 'blur(1px)',
                opacity: 0.5
              }}></div>
            )}
            
            
            {/* Wheel Base */}
            <div className="absolute inset-0 rounded-full border-2 border-gray-500 bg-gray-800 shadow-lg" style={{
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.5)'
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
                  background: 'radial-gradient(circle at 30% 30%, #4a5568 0%, #2d3748 50%, #1a202c 100%)',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.4)'
                }}
              >
                <div 
                  className="text-white font-bold text-xs tracking-wider landscape:text-xs"
                  style={{
                    fontFamily: 'Impact, Arial Black, sans-serif',
                    fontSize: '10px',
                    fontWeight: 'bold'
                  }}
                >
                  {isSpinning ? '...' : 'SPIN'}
                </div>
                {/* Unity-style inner ring */}
                <div className="absolute inset-1 border border-gray-400 rounded-full opacity-40"></div>
              </div>
            </div>
            

            {/* Pointer */}
            <div className="absolute top-1 left-1/2 transform -translate-x-1/2 z-10">
              <div className="w-0 h-0 border-l-4 border-r-4 border-b-8 border-transparent border-b-gray-300"></div>
            </div>

          </div>

          {/* Dark Brown Style Result Display */}
          {wonReward && (
            <div className="text-center mb-4 p-4 bg-gradient-to-br from-gray-700 to-gray-800 rounded-lg border-2 border-gray-500 shadow-lg">
              <div className="text-white font-bold text-lg mb-2" style={{
                textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
              }}>
                Selamat!
              </div>
              <div className="text-gray-300 font-bold text-xl" style={{
                textShadow: '1px 1px 2px rgba(0,0,0,0.8)'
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
                className="bg-gradient-to-br from-gray-700 to-gray-800 hover:from-gray-600 hover:to-gray-700 text-white font-bold py-3 px-6 rounded-lg border-2 border-gray-500 shadow-lg transition-all duration-300 hover:scale-105"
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
              <p className="text-gray-300 text-sm">
                Klik untuk putar
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}