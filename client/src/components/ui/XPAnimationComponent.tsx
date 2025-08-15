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
      <div className="backdrop-blur-md rounded-3xl p-10 border-3 shadow-2xl" style={{
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        borderColor: '#ffffff',
        boxShadow: '0 12px 32px rgba(102, 126, 234, 0.6)'
      }}>
        
        {/* Header */}
        <div className="text-center mb-6">
          <div className="text-6xl mb-6" style={{
            color: '#FFE066',
            filter: 'drop-shadow(0 3px 6px rgba(255, 224, 102, 0.6))'
          }}>
            {isMVP ? "★" : "+"}
          </div>
          <h2 className="text-5xl font-black mb-4" style={{
            color: '#ffffff',
            textShadow: '0 3px 6px rgba(0,0,0,0.3)'
          }}>
            {isMVP ? "MVP BONUS!" : "XP DIDAPAT!"}
          </h2>
          <p className="text-white font-bold text-lg" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>{reason}</p>
        </div>

        {/* XP Counter */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-6 mb-8">
            <TrendingUp className="w-12 h-12" style={{
              color: '#00F5FF',
              filter: 'drop-shadow(0 3px 6px rgba(0, 245, 255, 0.6))'
            }} />
            <span className="text-7xl font-black tabular-nums" style={{
              color: '#00F5FF',
              textShadow: '0 4px 8px rgba(0, 245, 255, 0.5)'
            }}>
              +{currentXP}
            </span>
            <span className="text-4xl font-black" style={{
              color: '#FFE066',
              textShadow: '0 3px 6px rgba(255, 224, 102, 0.6)'
            }}>XP</span>
          </div>
          
          {isMVP && (
            <div className="flex items-center justify-center gap-4 px-6 py-3 rounded-full border-3" style={{
              background: 'linear-gradient(135deg, #ff9a9e, #fecfef)',
              borderColor: '#ffffff',
              boxShadow: '0 6px 20px rgba(255, 154, 158, 0.4)'
            }}>
              <Star className="w-7 h-7 text-white" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }} />
              <span className="font-black text-white text-lg" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>Most Valuable Player</span>
              <Star className="w-7 h-7 text-white" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }} />
            </div>
          )}
        </div>

        {/* Game Decoration */}
        <div className="text-center mt-8">
          <div className="flex items-center justify-center gap-4 px-6 py-3 rounded-full border-3" style={{
            background: 'linear-gradient(135deg, #a8edea, #fed6e3)',
            borderColor: '#ffffff',
            boxShadow: '0 4px 15px rgba(168, 237, 234, 0.3)'
          }}>
            <span className="text-white text-xl" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}>◆</span>
            <span className="text-white font-black text-lg" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>Dobel Domino</span>
            <span className="text-white text-xl" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}>◆</span>
          </div>
        </div>

        {/* Progress Bar Animation */}
        <div className="mt-6">
          <div className="rounded-full h-4 overflow-hidden border-3" style={{
            background: 'rgba(255, 255, 255, 0.3)',
            borderColor: '#ffffff',
            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.2)'
          }}>
            <div 
              className="h-full rounded-full transition-all duration-1000 ease-out"
              style={{ 
                width: `${Math.min(100, (currentXP / xpGained) * 100)}%`,
                background: 'linear-gradient(90deg, #00F5FF, #4FACFE)',
                boxShadow: '0 0 12px rgba(0, 245, 255, 0.8)'
              }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}