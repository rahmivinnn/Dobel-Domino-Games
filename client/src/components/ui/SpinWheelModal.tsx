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

  // Wheel segments with Indonesian themed rewards
  const segments = [
    { id: 1, label: "500 XP", color: "#DC2626", reward: { type: "xp", amount: 500 } },
    { id: 2, label: "100 Koin", color: "#F59E0B", reward: { type: "coins", amount: 100 } },
    { id: 3, label: "25 Berlian", color: "#7C3AED", reward: { type: "gems", amount: 25 } },
    { id: 4, label: "1000 XP", color: "#059669", reward: { type: "xp", amount: 1000 } },
    { id: 5, label: "250 Koin", color: "#D97706", reward: { type: "coins", amount: 250 } },
    { id: 6, label: "10 Berlian", color: "#BE185D", reward: { type: "gems", amount: 10 } },
    { id: 7, label: "JACKPOT!", color: "#7C2D12", reward: { type: "special", amount: 2000 } },
    { id: 8, label: "50 Berlian", color: "#1E40AF", reward: { type: "gems", amount: 50 } }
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
      <div className="relative w-72 max-w-[90vw] mx-auto z-10 bg-gradient-to-br from-amber-900 to-orange-900 rounded-2xl p-4 border-4 border-yellow-600 shadow-2xl">
        
        {/* Simple Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 w-8 h-8 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white transition-colors"
        >
          ✕
        </button>

        {/* Leaderboard Style Content */}
        <div className="flex items-start gap-4">
          
          {/* Character on Left */}
          <div className="flex-shrink-0">
            <img 
              src="/attached_assets/w4_1755232842974.png" 
              alt="Character"
              className="w-20 h-24 object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
          
          {/* Main Content */}
          <div className="flex-1 text-center">
            {/* Leaderboard Style Title */}
            <h2 className="text-yellow-300 text-2xl font-bold mb-4 tracking-wide" style={{
              textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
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
            
            {/* Fire Ring Effect */}
            {isSpinning && (
              <div className="absolute -inset-4 rounded-full fire-ring" style={{
                background: 'conic-gradient(from 0deg, #ff4500, #ff8c00, #ffd700, #ff4500)',
                filter: 'blur(2px)',
                opacity: 0.8
              }}></div>
            )}
            
            {/* Fire Sparks - Flying Particles */}
            {isSpinning && (
              <>
                {/* Multiple sparks flying in different directions */}
                <div className="absolute top-1/2 right-0 w-1 h-1 bg-orange-500 rounded-full fire-spark-right" style={{
                  animationDelay: '0s',
                  boxShadow: '0 0 4px #ff4500'
                }}></div>
                <div className="absolute top-1/2 right-1 w-1.5 h-1.5 bg-red-500 rounded-full fire-spark-right" style={{
                  animationDelay: '0.3s',
                  boxShadow: '0 0 6px #ff0000'
                }}></div>
                <div className="absolute top-1/2 left-0 w-1 h-1 bg-yellow-500 rounded-full fire-spark-left" style={{
                  animationDelay: '0.7s',
                  boxShadow: '0 0 4px #ffd700'
                }}></div>
                <div className="absolute top-1/2 left-1 w-1.5 h-1.5 bg-orange-400 rounded-full fire-spark-left" style={{
                  animationDelay: '1s',
                  boxShadow: '0 0 5px #ff8c00'
                }}></div>
                <div className="absolute top-0 left-1/2 w-1 h-1 bg-red-400 rounded-full fire-spark-up" style={{
                  animationDelay: '0.2s',
                  boxShadow: '0 0 4px #ff6347'
                }}></div>
                <div className="absolute top-1 left-1/2 w-1.5 h-1.5 bg-orange-600 rounded-full fire-spark-up" style={{
                  animationDelay: '0.8s',
                  boxShadow: '0 0 6px #ff4500'
                }}></div>
                <div className="absolute bottom-0 left-1/2 w-1 h-1 bg-yellow-400 rounded-full fire-spark-down" style={{
                  animationDelay: '0.5s',
                  boxShadow: '0 0 4px #ffff00'
                }}></div>
                <div className="absolute bottom-1 left-1/2 w-1.5 h-1.5 bg-red-600 rounded-full fire-spark-down" style={{
                  animationDelay: '1.2s',
                  boxShadow: '0 0 5px #dc143c'
                }}></div>
              </>
            )}
            
            {/* Domino Style Wheel Base with Enhanced Glow */}
            <div className={`absolute inset-0 rounded-full border-4 border-yellow-400 bg-gray-800 shadow-lg ${
              isSpinning ? 'shadow-yellow-400/50 shadow-2xl' : ''
            }`} style={{
              boxShadow: isSpinning 
                ? '0 0 40px rgba(255, 69, 0, 0.8), 0 0 80px rgba(255, 140, 0, 0.6), 0 0 120px rgba(255, 215, 0, 0.4)' 
                : '0 10px 25px rgba(0, 0, 0, 0.3)'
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
                  background: 'radial-gradient(circle at 30% 30%, #F59E0B 0%, #D97706 50%, #92400E 100%)',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.4), inset 0 1px 2px rgba(255,255,255,0.3), inset 0 -1px 2px rgba(0,0,0,0.2)'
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
                <div className="absolute inset-1 border border-yellow-200 rounded-full opacity-60"></div>
                {/* Metallic highlight */}
                <div className="absolute top-0.5 left-0.5 w-1.5 h-1.5 bg-white/40 rounded-full blur-sm"></div>
              </div>
            </div>
            
            {/* Interactive glow animation for clickable state */}
            {!hasSpun && !isSpinning && (
              <div className="absolute inset-0 rounded-full border-2 border-yellow-400 opacity-0 animate-pulse" 
                style={{
                  animation: 'pulse 2s infinite'
                }}
              />
            )}

            {/* Unity-style Pointer */}
            <div className="absolute top-1 left-1/2 transform -translate-x-1/2 z-10">
              <div 
                className="w-0 h-0 border-l-6 border-r-6 border-b-12 border-transparent border-b-red-600 relative"
              >
                {/* Unity metallic highlight on pointer */}
                <div className="absolute top-1 left-1/2 w-0 h-0 border-l-2 border-r-2 border-b-4 border-transparent border-b-red-400 transform -translate-x-1/2"></div>
              </div>
            </div>

            {/* Spinning Glow Effect */}
            {isSpinning && (
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-yellow-400/30 to-transparent animate-spin"></div>
            )}
          </div>

          {/* Dark Brown Style Result Display */}
          {wonReward && (
            <div className="text-center mb-4 p-4 bg-gradient-to-br from-amber-900 to-orange-900 rounded-lg border-2 border-yellow-600 shadow-lg">
              <div className="text-white font-bold text-lg mb-2" style={{
                textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
              }}>
                Selamat!
              </div>
              <div className="text-yellow-300 font-bold text-xl" style={{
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
                className="bg-gradient-to-br from-amber-900 to-orange-900 hover:from-amber-800 hover:to-orange-800 text-white font-bold py-3 px-6 rounded-lg border-2 border-yellow-600 shadow-lg transition-all duration-300 hover:scale-105"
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
              <p className="text-yellow-300 text-sm">
                Klik untuk putar
              </p>
            </div>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}