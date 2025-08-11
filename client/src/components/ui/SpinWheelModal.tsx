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
        <div className="bg-gradient-to-b from-amber-900 via-orange-900 to-red-900 rounded-2xl p-6 border-4 border-yellow-500 shadow-2xl relative overflow-hidden">
          
          {/* Indonesian Batik Pattern Background */}
          <div 
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23D97706' fill-opacity='0.3'%3E%3Cpath d='M40 40c13.807 0 25-11.193 25-25S53.807 0 40 0 15 11.193 15 25s11.193 25 25 25zm0 40c13.807 0 25-11.193 25-25S53.807 40 40 40s-25 11.193-25 25 11.193 25 25 25z'/%3E%3C/g%3E%3C/svg%3E")`
            }}
          ></div>
          
          {/* Title */}
          <div className="text-center mb-6">
            <h2 className="text-3xl font-black text-amber-200 mb-2 tracking-wide" style={{fontFamily: 'Impact, Arial Black, sans-serif', textShadow: '3px 3px 0px #8B4513, -1px -1px 0px #8B4513, 1px -1px 0px #8B4513, -1px 1px 0px #8B4513'}}>
              RODA KEBERUNTUNGAN
            </h2>
            <div className="flex items-center justify-center gap-2 text-yellow-300">
              <span className="text-2xl">🎲</span>
              <p className="text-base font-bold" style={{fontFamily: 'Arial, sans-serif'}}>Putar & Menangkan Hadiah Harian!</p>
              <span className="text-2xl">🎲</span>
            </div>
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

            {/* Center Hub - Indonesian Style */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-16 h-16 bg-gradient-to-br from-amber-600 via-yellow-500 to-orange-600 rounded-full shadow-xl border-4 border-amber-200 flex items-center justify-center relative">
                <div className="text-2xl">🏛️</div>
                {/* Traditional pattern around center */}
                <div className="absolute inset-1 border-2 border-amber-300 rounded-full opacity-50"></div>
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

          {/* Result Display - Indonesian Style */}
          {wonReward && (
            <div className="text-center mb-4 p-5 bg-gradient-to-r from-amber-600/30 to-yellow-600/30 rounded-xl border-2 border-yellow-400/50 relative overflow-hidden">
              <div 
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23F59E0B'%3E%3Ccircle cx='20' cy='20' r='3'/%3E%3C/g%3E%3C/svg%3E")`
                }}
              ></div>
              <div className="text-amber-200 text-2xl font-black mb-2" style={{fontFamily: 'Impact, Arial Black, sans-serif', textShadow: '2px 2px 0px #8B4513'}}>
                🎊 HORE! BERHASIL! 🎊
              </div>
              <div className="text-white text-2xl font-black mb-2" style={{fontFamily: 'Arial Black, sans-serif', textShadow: '2px 2px 4px rgba(0,0,0,0.8)'}}>
                {wonReward.label}
              </div>
              <div className="text-yellow-200 text-base font-bold" style={{fontFamily: 'Arial, sans-serif'}}>
                Hadiah sudah masuk ke akun Anda!
              </div>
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
                  <div className="flex items-center gap-2" style={{fontFamily: 'Arial Black, sans-serif'}}>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    MEMUTAR RODA...
                  </div>
                ) : (
                  <div className="flex items-center gap-2" style={{fontFamily: 'Arial Black, sans-serif'}}>
                    <span className="text-xl">🎯</span>
                    PUTAR RODA KEBERUNTUNGAN!
                    <span className="text-xl">🎯</span>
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
                <div className="flex items-center gap-2" style={{fontFamily: 'Arial Black, sans-serif'}}>
                  <span className="text-xl">🎁</span>
                  TERIMA HADIAH & MAIN
                  <span className="text-xl">🎁</span>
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