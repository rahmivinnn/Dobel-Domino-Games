import { useState, useEffect } from "react";
import { TrendingUp, Star, Trophy } from "lucide-react";

interface XPAnimationProps {
  xpGained: number;
  reason: string;
  isMVP?: boolean;
  onComplete?: () => void;
}

export default function XPAnimationComponent({ 
  xpGained, 
  reason, 
  isMVP = false, 
  onComplete 
}: XPAnimationProps) {
  const [currentXP, setCurrentXP] = useState(0);
  const [showAnimation, setShowAnimation] = useState(false);

  useEffect(() => {
    setShowAnimation(true);
    
    // Animate XP counter
    let count = 0;
    const increment = xpGained / 50; // 50 frames for smooth animation
    
    const animate = () => {
      count += increment;
      if (count < xpGained) {
        setCurrentXP(Math.floor(count));
        requestAnimationFrame(animate);
      } else {
        setCurrentXP(xpGained);
        setTimeout(() => {
          onComplete?.();
        }, 1000);
      }
    };
    
    const timer = setTimeout(() => {
      animate();
    }, 500);

    return () => clearTimeout(timer);
  }, [xpGained, onComplete]);

  if (!showAnimation) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
      <div className="bg-gray-900/90 backdrop-blur-md rounded-lg p-8 border border-gray-600/60 shadow-xl">
        
        {/* Header */}
        <div className="text-center mb-6">
          <div className="text-4xl mb-4 text-blue-500">
            {isMVP ? "★" : "+"}
          </div>
          <h2 className="text-3xl font-medium text-gray-200 mb-2">
            {isMVP ? "MVP BONUS!" : "XP DIDAPAT!"}
          </h2>
          <p className="text-gray-400">{reason}</p>
        </div>

        {/* XP Counter */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <TrendingUp className="w-8 h-8 text-green-400" />
            <span className="text-5xl font-medium text-green-500 tabular-nums">
              +{currentXP}
            </span>
            <span className="text-2xl text-white font-medium">XP</span>
          </div>
          
          {isMVP && (
            <div className="flex items-center justify-center gap-2 text-blue-500">
              <Star className="w-5 h-5" />
              <span className="font-medium">Most Valuable Player</span>
              <Star className="w-5 h-5" />
            </div>
          )}
        </div>

        {/* Game Decoration */}
        <div className="text-center mt-6 text-gray-500">
          <div className="flex items-center justify-center gap-2">
            <span>◆</span>
            <span>Dobel Domino</span>
            <span>◆</span>
          </div>
        </div>

        {/* Progress Bar Animation */}
        <div className="mt-6">
          <div className="bg-white/20 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-green-500 h-full rounded-full transition-all duration-1000 ease-out"
              style={{ 
                width: `${Math.min(100, (currentXP / xpGained) * 100)}%` 
              }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}