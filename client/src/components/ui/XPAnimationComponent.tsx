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
      <div className="bg-gradient-to-br from-red-900/90 to-red-800/90 backdrop-blur-md rounded-2xl p-8 border-2 border-yellow-500/60 shadow-2xl transform animate-pulse">
        
        {/* Header */}
        <div className="text-center mb-6">
          <div className="text-6xl mb-4 text-yellow-400">
            {isMVP ? "★" : "🏆"}
          </div>
          <h2 className="text-3xl font-semibold text-yellow-200 mb-2" style={{
            textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
            fontFamily: 'Georgia, serif'
          }}>
            {isMVP ? "MVP BONUS!" : "XP DIDAPAT!"}
          </h2>
          <p className="text-yellow-100/80">{reason}</p>
        </div>

        {/* XP Counter */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <TrendingUp className="w-8 h-8 text-green-400" />
            <span className="text-5xl font-semibold text-green-400 tabular-nums" style={{
              textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
              fontFamily: 'Georgia, serif'
            }}>
              +{currentXP}
            </span>
            <span className="text-2xl text-white font-semibold">XP</span>
          </div>
          
          {isMVP && (
            <div className="flex items-center justify-center gap-2 text-yellow-400">
              <Star className="w-5 h-5" />
              <span className="font-semibold">Most Valuable Player</span>
              <Star className="w-5 h-5" />
            </div>
          )}
        </div>

        {/* Game Decoration */}
        <div className="text-center mt-6 text-yellow-300/60">
          <div className="flex items-center justify-center gap-2">
            <span>🎲</span>
            <span>Dobel Domino</span>
            <span>🎲</span>
          </div>
        </div>

        {/* Progress Bar Animation */}
        <div className="mt-6">
          <div className="bg-white/20 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-green-400 to-yellow-500 h-full rounded-full transition-all duration-1000 ease-out"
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