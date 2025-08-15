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
      {/* Character positioned like in reference */}
      <div className="absolute left-8 bottom-8 z-10">
        <img 
          src="/images/w8.png" 
          alt="Spin Character"
          className="h-48 w-auto drop-shadow-2xl"
          onError={(e) => {
            e.currentTarget.src = "/images/w2.png";
          }}
        />
      </div>
      
      <div className="relative w-96 max-w-[90vw] mx-auto z-20 rounded-3xl p-8 shadow-2xl" style={{
        background: 'linear-gradient(135deg, #1e293b, #334155)',
        border: '3px solid #f59e0b',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.8), inset 0 1px 2px rgba(255, 255, 255, 0.1)'
      }}>
        
        {/* Modern Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-12 h-12 rounded-full flex items-center justify-center text-white transition-all duration-300 hover:scale-110 border-2 hover:bg-red-600"
          style={{
            background: 'linear-gradient(135deg, #ef4444, #dc2626)',
            borderColor: '#f59e0b',
            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.5)'
          }}
        >
          <span className="text-xl font-bold">×</span>
        </button>

        {/* Centered Content */}
        <div className="text-center">
          {/* Professional Title */}
          <h2 className="text-4xl font-bold mb-8 tracking-wide text-white" style={{
            textShadow: '0 4px 8px rgba(0,0,0,0.8)',
            fontFamily: 'Arial Black, sans-serif'
          }}>
            PUTAR BERHADIAH
          </h2>
          
          {/* Subtitle */}
          <p className="text-amber-300 text-lg mb-6 font-medium">
            Dapatkan hadiah menarik!
          </p>

          {/* Professional Spin Wheel */}
          <div 
            className={`relative mx-auto mb-8 cursor-pointer w-48 h-48 ${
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
            {/* Premium glow effect */}
            {isSpinning && (
              <div className="absolute -inset-4 rounded-full" style={{
                background: 'conic-gradient(from 0deg, #f59e0b, #fbbf24, #eab308, #f59e0b)',
                filter: 'blur(4px)',
                opacity: 0.7
              }}></div>
            )}
            
            {/* Modern Wheel Base */}
            <div className="absolute inset-0 rounded-full border-4 bg-gradient-to-br from-slate-700 to-slate-900 shadow-2xl" style={{
              borderColor: '#f59e0b',
              boxShadow: '0 10px 30px rgba(0, 0, 0, 0.8), inset 0 2px 4px rgba(245, 158, 11, 0.3)'
            }}></div>
            
            {/* Professional Wheel Segments */}
            <div 
              className="absolute inset-3 rounded-full overflow-hidden"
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
                      <defs>
                        <linearGradient id={`gradient-${segment.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor={segment.color} />
                          <stop offset="100%" stopColor={segment.color} stopOpacity="0.8" />
                        </linearGradient>
                      </defs>
                      <path
                        d={pathData}
                        fill={`url(#gradient-${segment.id})`}
                        stroke="#f59e0b"
                        strokeWidth="1.5"
                      />
                      <text
                        x={textX}
                        y={textY}
                        fill="white"
                        fontSize="10"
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

            {/* Modern Center Button */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div 
                className={`w-16 h-16 rounded-full shadow-2xl border-4 border-amber-400 flex items-center justify-center relative
                  ${!hasSpun && !isSpinning ? 'cursor-pointer hover:scale-110' : ''}
                  transition-transform duration-200
                `}
                style={{
                  background: 'linear-gradient(135deg, #f59e0b, #eab308)',
                  boxShadow: '0 6px 20px rgba(245, 158, 11, 0.6), inset 0 2px 4px rgba(255,255,255,0.3)'
                }}
              >
                <div 
                  className="text-white font-bold text-sm tracking-wider"
                  style={{
                    fontFamily: 'Arial Black, sans-serif',
                    textShadow: '1px 1px 3px rgba(0,0,0,0.8)'
                  }}
                >
                  {isSpinning ? 'SPIN!' : 'PUTAR'}
                </div>
              </div>
            </div>
            

            {/* Premium Pointer */}
            <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 z-30">
              <div className="relative">
                <div className="w-0 h-0 border-l-8 border-r-8 border-b-16 border-transparent border-b-amber-400 filter drop-shadow-lg"></div>
                <div className="absolute top-2 left-1/2 w-0 h-0 border-l-4 border-r-4 border-b-8 border-transparent border-b-amber-200 transform -translate-x-1/2"></div>
              </div>
            </div>

          </div>

          {/* Modern Result Display */}
          {wonReward && (
            <div className="text-center mb-8 p-6 rounded-2xl border-2 shadow-2xl" style={{
              background: 'linear-gradient(135deg, #059669, #10b981)',
              borderColor: '#f59e0b'
            }}>
              <div className="text-white font-bold text-2xl mb-3" style={{
                textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                fontFamily: 'Arial Black, sans-serif'
              }}>
                🎉 SELAMAT! 🎉
              </div>
              <div className="text-yellow-100 font-bold text-2xl" style={{
                textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
                fontFamily: 'Arial, sans-serif'
              }}>
                {wonReward.label}
              </div>
            </div>
          )}

          {/* Modern Claim Button */}
          <div className="text-center">
            {hasSpun && (
              <button
                onClick={handleClaim}
                className="text-white font-bold py-4 px-8 rounded-2xl border-3 shadow-2xl transition-all duration-300 hover:scale-105 hover:shadow-3xl"
                style={{
                  background: 'linear-gradient(135deg, #f59e0b, #eab308)',
                  borderColor: '#fbbf24',
                  textShadow: '1px 1px 3px rgba(0,0,0,0.8)',
                  fontFamily: 'Arial Black, sans-serif',
                  fontSize: '18px'
                }}
              >
                AMBIL HADIAH
              </button>
            )}
          </div>

          {/* Modern instruction */}
          {!hasSpun && !isSpinning && (
            <div className="text-center mt-6">
              <p className="text-amber-300 text-lg font-medium" style={{
                fontFamily: 'Arial, sans-serif'
              }}>
                Klik PUTAR untuk memulai!
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}