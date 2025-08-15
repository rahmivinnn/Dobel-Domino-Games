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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-auto">
      {/* Higgs Domino Style Background with floating elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-10 left-10 w-20 h-20 bg-yellow-400/20 rounded-full animate-bounce"></div>
        <div className="absolute top-32 right-16 w-16 h-16 bg-orange-400/20 rounded-full animate-bounce delay-300"></div>
        <div className="absolute bottom-20 left-20 w-24 h-24 bg-purple-400/20 rounded-full animate-bounce delay-500"></div>
        <div className="absolute bottom-32 right-12 w-12 h-12 bg-pink-400/20 rounded-full animate-bounce delay-700"></div>
        {/* Floating coins */}
        {Array.from({ length: 8 }, (_, i) => (
          <div
            key={i}
            className="absolute text-2xl animate-bounce"
            style={{
              top: `${Math.random() * 80 + 10}%`,
              left: `${Math.random() * 80 + 10}%`,
              animationDelay: `${Math.random() * 2}s`,
              animationDuration: `${2 + Math.random()}s`
            }}
          >
            🪙
          </div>
        ))}
      </div>
      
      <div className="relative w-96 max-w-[90vw] mx-auto z-10 bg-gradient-to-br from-purple-600 via-purple-700 to-indigo-800 rounded-3xl p-8 border-4 border-yellow-400 shadow-2xl">
        
        {/* Character Image at Top */}
        <div className="absolute -top-20 left-1/2 transform -translate-x-1/2">
          <div className="w-32 h-32 bg-gradient-to-br from-yellow-300 to-orange-400 rounded-full border-4 border-white shadow-xl flex items-center justify-center overflow-hidden">
            <img 
              src="/attached_assets/w5_1755232381977.png" 
              alt="Character"
              className="w-28 h-28 object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                e.currentTarget.parentElement!.innerHTML = '<div class="text-6xl">👩‍💼</div>';
              }}
            />
          </div>
        </div>
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-10 h-10 bg-gradient-to-r from-red-600 to-red-700 rounded-full flex items-center justify-center text-white hover:from-red-700 hover:to-red-800 transition-all duration-300 z-30 border-2 border-yellow-400 shadow-xl"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Content - Smaller Size */}
        <div 
          className="rounded-lg p-3 pt-10 border-4 border-amber-600 shadow-xl relative overflow-hidden landscape:p-2 landscape:pt-8"
          style={{
            background: `
              linear-gradient(135deg, #92400e, #78350f),
              radial-gradient(circle at 30% 30%, rgba(252, 211, 77, 0.2) 0%, transparent 50%),
              repeating-linear-gradient(45deg, 
                rgba(120, 53, 15, 0.1) 0px, 
                rgba(120, 53, 15, 0.1) 2px, 
                transparent 2px, 
                transparent 8px
              ),
              repeating-linear-gradient(-45deg, 
                rgba(146, 64, 14, 0.1) 0px, 
                rgba(146, 64, 14, 0.1) 1px, 
                transparent 1px, 
                transparent 6px
              )
            `
          }}
        >
          
          {/* Compact Border Glow */}
          <div className="absolute inset-0 rounded-xl border-2 border-yellow-300 animate-pulse opacity-50"></div>
          
          {/* Compact Title */}
          <div className="text-center mb-2 landscape:mb-1">
            <h2 
              className="text-lg font-black text-yellow-300 mb-1 tracking-wide landscape:text-base drop-shadow-lg" 
              style={{
                fontFamily: 'Impact, Arial Black, sans-serif',
                textShadow: '0 0 20px rgba(255, 193, 7, 0.8), 0 0 40px rgba(255, 193, 7, 0.4)'
              }}
            >
              RODA KEBERUNTUNGAN
            </h2>
            <div className="bg-gradient-to-r from-orange-600 via-yellow-600 to-orange-600 rounded-full px-3 py-1 mx-auto max-w-fit border-2 border-yellow-400 shadow-lg">
              <p 
                className="text-white text-xs font-bold" 
                style={{
                  fontFamily: 'Arial Black, sans-serif',
                  textShadow: '0 2px 4px rgba(0,0,0,0.5)'
                }}
              >
                🎰 Putar & Menangkan Hadiah Harian! 🎰
              </p>
            </div>
          </div>

          {/* Smaller Interactive Spin Wheel Container */}
          <div 
            className={`relative w-24 h-24 mx-auto mb-2 landscape:w-20 landscape:h-20 landscape:mb-1 transform transition-all duration-500 
              ${!hasSpun && !isSpinning ? 'hover:scale-110 cursor-pointer animate-bounce' : ''}
              ${isSpinning ? 'animate-pulse' : ''}
            `}
            onClick={!hasSpun && !isSpinning ? handleSpin : undefined}
          >
            
            {/* Enhanced Hover Effect Ring */}
            {!hasSpun && !isSpinning && (
              <div className="absolute -inset-4 rounded-full border-4 border-yellow-400 animate-ping opacity-75"></div>
            )}
            
            {/* Enhanced Wheel Base with Batik Pattern */}
            <div 
              className="absolute inset-0 rounded-full shadow-2xl border-6 border-yellow-400 overflow-hidden"
              style={{
                background: `radial-gradient(circle at 30% 30%, rgba(74, 85, 104, 0.9) 0%, rgba(45, 55, 72, 0.9) 40%, rgba(26, 32, 44, 0.9) 100%), url('/attached_assets/ChatGPT_Image_Aug_11__2025__07_25_49_PM-removebg-preview_1755003893289.png')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundBlendMode: 'overlay',
                boxShadow: '0 0 40px rgba(251, 191, 36, 0.8), inset 0 6px 12px rgba(255,255,255,0.2), inset 0 -6px 12px rgba(0,0,0,0.4)'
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

          {/* Enhanced Interactive Result Display */}
          {wonReward && (
            <div className="text-center mb-3 landscape:mb-2 relative animate-in zoom-in-95 duration-500">
              {/* Confetti Effect */}
              <div className="absolute -inset-8 flex items-center justify-center pointer-events-none">
                {[...Array(12)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-2 h-2 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full animate-bounce"
                    style={{
                      top: `${Math.random() * 100}%`,
                      left: `${Math.random() * 100}%`,
                      animationDelay: `${Math.random() * 2}s`,
                      animationDuration: `${1 + Math.random()}s`
                    }}
                  />
                ))}
              </div>
              
              {/* Enhanced Result Container with Batik Background */}
              <div 
                className="relative p-3 rounded-xl border-3 border-yellow-300 shadow-xl overflow-hidden landscape:p-2 transform hover:scale-105 transition-all duration-300"
                style={{
                  background: `linear-gradient(135deg, rgba(251, 191, 36, 0.95) 0%, rgba(245, 158, 11, 0.95) 50%, rgba(217, 119, 6, 0.95) 100%), url('/attached_assets/ChatGPT_Image_Aug_11__2025__07_25_49_PM-removebg-preview_1755003893289.png')`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundBlendMode: 'overlay',
                  boxShadow: '0 12px 24px rgba(0,0,0,0.4), inset 0 2px 4px rgba(255,255,255,0.3), 0 0 30px rgba(251, 191, 36, 0.5)'
                }}
              >
                
                {/* Enhanced Glow Effects */}
                <div className="absolute inset-0 rounded-2xl border-2 border-white/30 animate-pulse"></div>
                <div className="absolute -inset-2 rounded-2xl border border-yellow-400/50 animate-ping"></div>
                
                <div className="relative z-10 text-center">
                  {/* Victory Banner */}
                  <div className="mb-2">
                    <h3 
                      className="text-white font-black text-lg mb-1 landscape:text-base tracking-wider"
                      style={{
                        fontFamily: 'Impact, Arial Black, sans-serif',
                        textShadow: '0 0 15px rgba(255, 255, 255, 0.8), 0 2px 4px rgba(0,0,0,0.8)'
                      }}
                    >
                      🎉 SELAMAT! 🎉
                    </h3>
                    <div className="w-12 h-0.5 bg-gradient-to-r from-yellow-300 to-orange-400 mx-auto rounded-full"></div>
                  </div>
                  
                  {/* Reward Display */}
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    {/* Compact Reward Icon */}
                    <div className="flex-shrink-0 relative">
                      <div className="w-10 h-10 rounded-full flex items-center justify-center relative overflow-hidden"
                        style={{
                          background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.1) 100%)',
                          backdropFilter: 'blur(10px)',
                          border: '2px solid rgba(255,255,255,0.3)'
                        }}
                      >
                        {wonReward.reward.type === 'coins' && <Coins className="w-5 h-5 text-yellow-300 animate-spin" />}
                        {wonReward.reward.type === 'gems' && <Sparkles className="w-5 h-5 text-blue-300 animate-pulse" />}
                        {wonReward.reward.type === 'xp' && <Crown className="w-5 h-5 text-purple-300 animate-bounce" />}
                        {wonReward.reward.type === 'special' && <Gift className="w-5 h-5 text-red-300 animate-ping" />}
                      </div>
                    </div>
                    
                    {/* Compact Reward Text */}
                    <div className="text-center">
                      <p 
                        className="text-yellow-200 font-black text-lg landscape:text-base"
                        style={{
                          fontFamily: 'Impact, Arial Black, sans-serif',
                          textShadow: '0 0 10px rgba(255, 193, 7, 0.8), 0 2px 4px rgba(0,0,0,0.8)'
                        }}
                      >
                        {wonReward.label}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Enhanced Interactive Claim Button */}
          <div className="text-center">
            {hasSpun && (
              <div className="relative animate-in fade-in-50 duration-700 delay-500">
                {/* Glowing button aura */}
                <div className="absolute -inset-4 bg-gradient-to-r from-green-400/20 via-yellow-400/20 to-green-400/20 rounded-full blur-xl animate-pulse"></div>
                
                {/* Enhanced Unity-style claim button */}
                <UnityButton
                  onClick={handleClaim}
                  variant="primary"
                  size="lg"
                  className="relative bg-gradient-to-b from-green-400 via-green-500 to-green-700 hover:from-green-300 hover:via-green-400 hover:to-green-600 border-4 border-green-300 shadow-2xl hover:shadow-green-400/50 transform transition-all duration-300 hover:scale-110 active:scale-95 animate-pulse"
                  style={{
                    boxShadow: '0 12px 30px rgba(34, 197, 94, 0.5), inset 0 2px 4px rgba(255,255,255,0.4), inset 0 -2px 4px rgba(0,0,0,0.3)',
                    background: `linear-gradient(135deg, rgba(34, 197, 94, 0.95) 0%, rgba(21, 128, 61, 0.95) 50%, rgba(20, 83, 45, 0.95) 100%), url('/attached_assets/ChatGPT_Image_Aug_11__2025__07_25_49_PM-removebg-preview_1755003893289.png')`,
                    backgroundSize: 'cover',
                    backgroundBlendMode: 'overlay'
                  }}
                >
                  {/* Enhanced button inner effects */}
                  <div className="absolute inset-1 bg-gradient-to-b from-white/30 to-transparent rounded-lg pointer-events-none"></div>
                  <div className="absolute inset-0 rounded-lg border-2 border-green-200/30 pointer-events-none"></div>
                  
                  <div 
                    className="relative flex items-center justify-center gap-2 px-4 py-2"
                    style={{fontFamily: 'Impact, Arial Black, sans-serif'}}
                  >
                    <Gift className="w-4 h-4 text-white animate-bounce" />
                    <div 
                      className="text-white font-bold text-sm tracking-wide landscape:text-xs"
                      style={{
                        fontFamily: 'Arial Black, sans-serif',
                        textShadow: '0 0 10px rgba(255,255,255,0.5), 0 2px 4px rgba(0,0,0,0.8)'
                      }}
                    >
                      TERIMA HADIAH & MAIN
                    </div>
                    <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse" />
                  </div>
                </UnityButton>
                
                {/* Enhanced button shine animation */}
                <div className="absolute inset-0 rounded-lg overflow-hidden pointer-events-none">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent transform -skew-x-12 animate-bounce"></div>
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
          
          {/* Instruction text for interaction */}
          {!hasSpun && !isSpinning && (
            <div className="text-center mt-2">
              <p className="text-gray-300 text-xs opacity-75">
                Tap roda untuk memutar
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}