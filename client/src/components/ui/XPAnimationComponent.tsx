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
      <div className="backdrop-blur-md rounded-2xl p-8 border-2 shadow-2xl" style={{
        background: 'linear-gradient(145deg, #654321, #8b4513)',
        borderColor: '#cd853f',
        boxShadow: '0 12px 32px rgba(101, 67, 33, 0.6), inset 0 2px 4px rgba(255, 255, 255, 0.1)'
      }}>
        
        {/* Header */}
        <div className="text-center mb-6">
          <div className="text-5xl mb-4" style={{
            background: 'linear-gradient(145deg, #ffd700, #daa520)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))'
          }}>
            {isMVP ? "★" : "+"}
          </div>
          <h2 className="text-4xl font-bold mb-2" style={{
            background: 'linear-gradient(145deg, #ffd700, #daa520)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 2px 4px rgba(0,0,0,0.8)'
          }}>
            {isMVP ? "MVP BONUS!" : "XP DIDAPAT!"}
          </h2>
          <p className="text-yellow-200 font-semibold" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}>{reason}</p>
        </div>

        {/* XP Counter */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-4 mb-6">
            <TrendingUp className="w-10 h-10" style={{
              color: '#10b981',
              filter: 'drop-shadow(0 2px 4px rgba(16, 185, 129, 0.5))'
            }} />
            <span className="text-6xl font-bold tabular-nums" style={{
              background: 'linear-gradient(145deg, #10b981, #059669)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textShadow: '0 3px 6px rgba(16, 185, 129, 0.4)'
            }}>
              +{currentXP}
            </span>
            <span className="text-3xl font-bold" style={{
              color: '#ffd700',
              textShadow: '0 2px 4px rgba(0,0,0,0.8)'
            }}>XP</span>
          </div>
          
          {isMVP && (
            <div className="flex items-center justify-center gap-3 px-4 py-2 rounded-xl border-2" style={{
              background: 'linear-gradient(145deg, #7c3aed, #6d28d9)',
              borderColor: '#a855f7',
              boxShadow: '0 4px 12px rgba(124, 58, 237, 0.3)'
            }}>
              <Star className="w-6 h-6 text-yellow-300" style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.5))' }} />
              <span className="font-bold text-yellow-100" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}>Most Valuable Player</span>
              <Star className="w-6 h-6 text-yellow-300" style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.5))' }} />
            </div>
          )}
        </div>

        {/* Game Decoration */}
        <div className="text-center mt-6">
          <div className="flex items-center justify-center gap-3 px-4 py-2 rounded-xl" style={{
            background: 'linear-gradient(145deg, #92400e, #b45309)',
            border: '1px solid #d97706'
          }}>
            <span className="text-yellow-300 text-lg" style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.5))' }}>◆</span>
            <span className="text-yellow-100 font-bold" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}>Dobel Domino</span>
            <span className="text-yellow-300 text-lg" style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.5))' }}>◆</span>
          </div>
        </div>

        {/* Progress Bar Animation */}
        <div className="mt-6">
          <div className="rounded-full h-3 overflow-hidden border-2" style={{
            background: 'linear-gradient(90deg, #422006, #654321)',
            borderColor: '#cd853f',
            boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.4)'
          }}>
            <div 
              className="h-full rounded-full transition-all duration-1000 ease-out"
              style={{ 
                width: `${Math.min(100, (currentXP / xpGained) * 100)}%`,
                background: 'linear-gradient(90deg, #10b981, #059669)',
                boxShadow: '0 0 8px rgba(16, 185, 129, 0.6)'
              }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}