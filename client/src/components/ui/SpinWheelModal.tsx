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

  // Wheel segments with rewards
  const segments = [
    { id: 1, label: "100 XP", color: "#3B82F6", reward: { type: "xp", amount: 100 } },
    { id: 2, label: "50 Koin", color: "#EAB308", reward: { type: "coins", amount: 50 } },
    { id: 3, label: "10 Gems", color: "#8B5CF6", reward: { type: "gems", amount: 10 } },
    { id: 4, label: "200 XP", color: "#10B981", reward: { type: "xp", amount: 200 } },
    { id: 5, label: "100 Koin", color: "#F59E0B", reward: { type: "coins", amount: 100 } },
    { id: 6, label: "5 Gems", color: "#EC4899", reward: { type: "gems", amount: 5 } },
    { id: 7, label: "300 XP", color: "#6366F1", reward: { type: "xp", amount: 300 } },
    { id: 8, label: "25 Gems", color: "#84CC16", reward: { type: "gems", amount: 25 } }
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="relative w-96 max-w-sm mx-4">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute -top-4 -right-4 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Content */}
        <div className="bg-gradient-to-b from-blue-900 via-purple-900 to-blue-900 rounded-2xl p-6 border-4 border-yellow-400 shadow-2xl">
          
          {/* Title */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white mb-2 flex items-center justify-center gap-2">
              <Crown className="w-6 h-6 text-yellow-400" />
              LUCKY SPIN
              <Crown className="w-6 h-6 text-yellow-400" />
            </h2>
            <p className="text-blue-200 text-sm">Putar roda untuk mendapat hadiah!</p>
          </div>

          {/* Spin Wheel Container */}
          <div className="relative w-64 h-64 mx-auto mb-6">
            
            {/* Wheel Base */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 shadow-2xl border-4 border-yellow-500"></div>
            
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
                        fontSize="10"
                        fontWeight="bold"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${textAngle} ${textX} ${textY})`}
                      >
                        {segment.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Center Hub */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full shadow-xl border-4 border-white flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
            </div>

            {/* Pointer */}
            <div className="absolute top-2 left-1/2 transform -translate-x-1/2 z-10">
              <div className="w-0 h-0 border-l-4 border-r-4 border-b-8 border-transparent border-b-red-500 drop-shadow-lg"></div>
            </div>

            {/* Spinning Glow Effect */}
            {isSpinning && (
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-transparent via-yellow-400/30 to-transparent animate-spin"></div>
            )}
          </div>

          {/* Result Display */}
          {wonReward && (
            <div className="text-center mb-4 p-4 bg-green-600/20 rounded-xl border border-green-400/30">
              <div className="text-yellow-300 text-lg font-bold mb-2">🎉 SELAMAT! 🎉</div>
              <div className="text-white text-xl font-bold">{wonReward.label}</div>
              <div className="text-green-300 text-sm mt-1">Hadiah telah ditambahkan ke akun Anda!</div>
            </div>
          )}

          {/* Spin Button */}
          <div className="text-center">
            {!hasSpun ? (
              <UnityButton
                onClick={handleSpin}
                disabled={isSpinning}
                variant="primary"
                size="lg"
                className={`
                  ${isSpinning 
                    ? 'bg-gray-600 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 shadow-xl hover:shadow-yellow-500/30'
                  }
                  transform transition-all duration-200 hover:scale-105
                `}
              >
                {isSpinning ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    BERPUTAR...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    PUTAR SEKARANG!
                    <Sparkles className="w-5 h-5" />
                  </div>
                )}
              </UnityButton>
            ) : (
              <UnityButton
                onClick={handleClaim}
                variant="primary"
                size="lg"
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 shadow-xl hover:shadow-green-500/30 transform transition-all duration-200 hover:scale-105"
              >
                <div className="flex items-center gap-2">
                  <Gift className="w-5 h-5" />
                  KLAIM & LANJUT
                  <Gift className="w-5 h-5" />
                </div>
              </UnityButton>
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