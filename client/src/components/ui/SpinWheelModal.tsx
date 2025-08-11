import { useState, useEffect } from "react";
import { Sparkles, Crown, Coins, Gift, X } from "lucide-react";
import UnityButton from "./UnityButton";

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm">
      <div className="relative w-80 max-w-xs mx-2 landscape:w-72 landscape:max-w-sm">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute -top-4 -right-4 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Content */}
        <div className="bg-gradient-to-b from-amber-900 via-orange-900 to-red-900 rounded-xl p-4 border-3 border-yellow-400 shadow-2xl relative overflow-hidden landscape:p-3">
          
          {/* Indonesian Batik Pattern Background */}
          <div 
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23D97706' fill-opacity='0.3'%3E%3Cpath d='M40 40c13.807 0 25-11.193 25-25S53.807 0 40 0 15 11.193 15 25s11.193 25 25 25zm0 40c13.807 0 25-11.193 25-25S53.807 40 40 40s-25 11.193-25 25 11.193 25 25 25z'/%3E%3C/g%3E%3C/svg%3E")`
            }}
          ></div>
          
          {/* Unity-style Title */}
          <div className="text-center mb-4 landscape:mb-3">
            <h2 
              className="text-2xl font-black text-yellow-200 mb-2 tracking-wider landscape:text-xl" 
              style={{
                fontFamily: 'Impact, Arial Black, sans-serif', 
                textShadow: '2px 2px 0px #8B4513, -1px -1px 0px #8B4513, 1px -1px 0px #8B4513, -1px 1px 0px #8B4513, 0 0 8px rgba(251, 191, 36, 0.8)',
                WebkitTextStroke: '1px #D97706'
              }}
            >
              RODA KEBERUNTUNGAN
            </h2>
            <div className="bg-gradient-to-r from-orange-600 to-yellow-600 rounded-full px-3 py-1 mx-auto max-w-fit border-2 border-yellow-400 shadow-lg landscape:px-2">
              <p 
                className="text-white text-xs font-bold landscape:text-xs" 
                style={{
                  fontFamily: 'Arial Black, sans-serif',
                  textShadow: '1px 1px 2px rgba(0,0,0,0.8)'
                }}
              >
                Putar & Menangkan Hadiah Harian!
              </p>
            </div>
          </div>

          {/* Spin Wheel Container */}
          <div className="relative w-48 h-48 mx-auto mb-4 landscape:w-40 landscape:h-40 landscape:mb-3">
            
            {/* Unity-style Wheel Base with metallic effect */}
            <div 
              className="absolute inset-0 rounded-full shadow-2xl border-4 border-yellow-400"
              style={{
                background: 'radial-gradient(circle at 30% 30%, #4A5568 0%, #2D3748 40%, #1A202C 100%)',
                boxShadow: '0 0 30px rgba(251, 191, 36, 0.5), inset 0 4px 8px rgba(255,255,255,0.1), inset 0 -4px 8px rgba(0,0,0,0.3)'
              }}
            ></div>
            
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
                        style={{fontFamily: 'Arial Black, sans-serif', textShadow: '1px 1px 2px rgba(0,0,0,0.8)'}}
                      >
                        {segment.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Unity-style Center Hub */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div 
                className="w-12 h-12 rounded-full shadow-xl border-3 border-yellow-300 flex items-center justify-center relative landscape:w-10 landscape:h-10"
                style={{
                  background: 'radial-gradient(circle at 30% 30%, #F59E0B 0%, #D97706 50%, #92400E 100%)',
                  boxShadow: '0 6px 15px rgba(0,0,0,0.4), inset 0 2px 4px rgba(255,255,255,0.3), inset 0 -2px 4px rgba(0,0,0,0.2)'
                }}
              >
                <div 
                  className="text-white font-black text-xs tracking-wider landscape:text-xs"
                  style={{
                    fontFamily: 'Impact, Arial Black, sans-serif',
                    textShadow: '1px 1px 0px #92400E, -1px -1px 0px #92400E, 1px -1px 0px #92400E, -1px 1px 0px #92400E'
                  }}
                >
                  SPIN
                </div>
                {/* Unity-style inner ring */}
                <div className="absolute inset-1 border border-yellow-200 rounded-full opacity-60"></div>
                {/* Metallic highlight */}
                <div className="absolute top-0.5 left-0.5 w-2 h-2 bg-white/40 rounded-full blur-sm"></div>
              </div>
            </div>

            {/* Unity-style Pointer */}
            <div className="absolute top-1 left-1/2 transform -translate-x-1/2 z-10">
              <div 
                className="w-0 h-0 border-l-6 border-r-6 border-b-12 border-transparent border-b-red-600 drop-shadow-xl relative"
                style={{
                  filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))',
                }}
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

          {/* Unity-style Result Display */}
          {wonReward && (
            <div className="text-center mb-4 landscape:mb-3 relative">
              {/* Main result container with Unity game style */}
              <div 
                className="relative p-5 rounded-2xl border-4 border-yellow-300 shadow-2xl overflow-hidden landscape:p-4"
                style={{
                  background: 'linear-gradient(135deg, #FBBF24 0%, #F59E0B 25%, #D97706 50%, #B45309 75%, #92400E 100%)',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.4), inset 0 4px 8px rgba(255,255,255,0.2), inset 0 -4px 8px rgba(0,0,0,0.2)'
                }}
              >
                
                {/* Unity-style radial glow */}
                <div 
                  className="absolute inset-0 rounded-2xl"
                  style={{
                    background: 'radial-gradient(circle at center, rgba(255,255,255,0.3) 0%, transparent 60%)'
                  }}
                ></div>
                
                {/* Unity geometric pattern */}
                <div 
                  className="absolute inset-0 opacity-15"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23FFFFFF' fill-opacity='0.4'%3E%3Cpolygon points='20,5 30,15 20,25 10,15'/%3E%3C/g%3E%3C/svg%3E")`
                  }}
                ></div>
                
                {/* Celebration header with Unity game style */}
                <div className="relative z-10">
                  <div 
                    className="text-white text-3xl font-black mb-3 tracking-wider drop-shadow-lg landscape:text-2xl landscape:mb-2"
                    style={{
                      fontFamily: 'Impact, Arial Black, sans-serif', 
                      textShadow: '4px 4px 0px #8B4513, -2px -2px 0px #8B4513, 2px -2px 0px #8B4513, -2px 2px 0px #8B4513, 0 0 15px rgba(255,255,255,0.7)',
                      WebkitTextStroke: '2px #D97706'
                    }}
                  >
                    SELAMAT!
                  </div>
                  
                  {/* Reward amount with Unity styling */}
                  <div 
                    className="bg-white/95 rounded-xl px-6 py-3 mb-4 border-3 border-yellow-500 shadow-xl landscape:px-4 landscape:py-2 landscape:mb-3"
                    style={{
                      boxShadow: '0 8px 16px rgba(0,0,0,0.3), inset 0 2px 4px rgba(255,255,255,0.5)'
                    }}
                  >
                    <div 
                      className="text-orange-800 text-2xl font-black landscape:text-xl"
                      style={{
                        fontFamily: 'Arial Black, sans-serif',
                        textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                      }}
                    >
                      {wonReward.label}
                    </div>
                  </div>
                  
                  {/* Success message */}
                  <div 
                    className="text-yellow-100 text-base font-bold landscape:text-sm"
                    style={{
                      fontFamily: 'Arial Black, sans-serif',
                      textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
                    }}
                  >
                    Hadiah telah ditambahkan ke akun Anda!
                  </div>
                </div>
                
                {/* Unity-style corner gems */}
                <div className="absolute top-2 left-2 w-4 h-4 bg-gradient-to-br from-yellow-200 to-yellow-400 rounded-full opacity-90 shadow-lg"></div>
                <div className="absolute top-2 right-2 w-4 h-4 bg-gradient-to-br from-yellow-200 to-yellow-400 rounded-full opacity-90 shadow-lg"></div>
                <div className="absolute bottom-2 left-2 w-4 h-4 bg-gradient-to-br from-yellow-200 to-yellow-400 rounded-full opacity-90 shadow-lg"></div>
                <div className="absolute bottom-2 right-2 w-4 h-4 bg-gradient-to-br from-yellow-200 to-yellow-400 rounded-full opacity-90 shadow-lg"></div>
              </div>
            </div>
          )}

          {/* Spin Button */}
          <div className="text-center">
            {!hasSpun ? (
              <div className="relative">
                <UnityButton
                  onClick={handleSpin}
                  disabled={isSpinning}
                  variant="primary"
                  size="lg"
                  className={`
                    relative border-4 shadow-2xl transform transition-all duration-300 hover:scale-110 active:scale-95
                    ${isSpinning 
                      ? 'bg-gradient-to-b from-gray-500 to-gray-700 border-gray-400 cursor-not-allowed' 
                      : 'bg-gradient-to-b from-yellow-400 via-yellow-500 to-orange-600 border-yellow-300 hover:from-yellow-300 hover:via-yellow-400 hover:to-orange-500 hover:shadow-yellow-400/50'
                    }
                  `}
                  style={{
                    boxShadow: isSpinning 
                      ? '0 8px 25px rgba(107, 114, 128, 0.4), inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -1px 0 rgba(0,0,0,0.3)'
                      : '0 8px 25px rgba(251, 191, 36, 0.4), inset 0 1px 0 rgba(255,255,255,0.3), inset 0 -1px 0 rgba(0,0,0,0.2)'
                  }}
                >
                  {/* Button inner glow effect */}
                  <div className="absolute inset-1 bg-gradient-to-b from-white/20 to-transparent rounded-lg pointer-events-none"></div>
                  
                  {isSpinning ? (
                    <div 
                      className="relative flex items-center justify-center gap-2 px-2 py-1"
                      style={{fontFamily: 'Arial Black, sans-serif'}}
                    >
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <div 
                        className="text-white font-black text-base tracking-wide"
                        style={{
                          textShadow: '2px 2px 0px #374151, -1px -1px 0px #374151, 1px -1px 0px #374151, -1px 1px 0px #374151'
                        }}
                      >
                        MEMUTAR RODA...
                      </div>
                    </div>
                  ) : (
                    <div 
                      className="relative flex items-center justify-center gap-2 px-2 py-1"
                      style={{fontFamily: 'Impact, Arial Black, sans-serif'}}
                    >
                      <div 
                        className="text-white font-black text-base tracking-wide drop-shadow-lg"
                        style={{
                          textShadow: '2px 2px 0px #EA580C, -1px -1px 0px #EA580C, 1px -1px 0px #EA580C, -1px 1px 0px #EA580C'
                        }}
                      >
                        PUTAR RODA KEBERUNTUNGAN!
                      </div>
                    </div>
                  )}
                </UnityButton>
                
                {/* Unity-style button shine animation */}
                {!isSpinning && (
                  <div className="absolute inset-0 rounded-lg overflow-hidden pointer-events-none">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent transform -skew-x-12 animate-pulse"></div>
                  </div>
                )}
              </div>
            ) : (
              <div className="relative">
                {/* Unity-style claim button with enhanced styling */}
                <UnityButton
                  onClick={handleClaim}
                  variant="primary"
                  size="lg"
                  className="relative bg-gradient-to-b from-green-400 via-green-500 to-green-700 hover:from-green-300 hover:via-green-400 hover:to-green-600 border-4 border-green-300 shadow-2xl hover:shadow-green-400/50 transform transition-all duration-300 hover:scale-110 active:scale-95"
                  style={{
                    boxShadow: '0 8px 25px rgba(34, 197, 94, 0.4), inset 0 1px 0 rgba(255,255,255,0.3), inset 0 -1px 0 rgba(0,0,0,0.2)'
                  }}
                >
                  {/* Button inner glow effect */}
                  <div className="absolute inset-1 bg-gradient-to-b from-white/20 to-transparent rounded-lg pointer-events-none"></div>
                  
                  <div 
                    className="relative flex items-center justify-center gap-2 px-2 py-1"
                    style={{fontFamily: 'Impact, Arial Black, sans-serif'}}
                  >
                    <div 
                      className="text-white font-black text-lg tracking-wide drop-shadow-lg"
                      style={{
                        textShadow: '2px 2px 0px #166534, -1px -1px 0px #166534, 1px -1px 0px #166534, -1px 1px 0px #166534'
                      }}
                    >
                      TERIMA HADIAH & MAIN
                    </div>
                  </div>
                </UnityButton>
                
                {/* Unity-style button shine animation */}
                <div className="absolute inset-0 rounded-lg overflow-hidden pointer-events-none">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent transform -skew-x-12 animate-pulse"></div>
                </div>
              </div>
            )}
          </div>

          {/* Skip Option */}
          {!hasSpun && (
            <div className="text-center mt-3">
              <button
                onClick={onClose}
                className="text-gray-400 text-sm hover:text-white transition-colors"
              >
                Lewati spin wheel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}