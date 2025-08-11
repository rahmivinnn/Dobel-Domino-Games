import { useState, useEffect } from "react";
import UnityButton from "./UnityButton";
import { Trophy, Star, TrendingUp, Gift, ArrowRight } from "lucide-react";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import XPAnimationComponent from "./XPAnimationComponent";

interface GameResult {
  playerWon: boolean;
  isMVP: boolean;
  playerScore: number;
  opponentScore: number;
  opponentName: string;
  xpEarned: number;
  xpBreakdown: {
    base: number;
    mvp?: number;
    bonus?: number;
  };
  leveledUp: boolean;
  newLevel?: number;
  rewardsUnlocked?: string[];
}

interface GameResultModalProps {
  result: GameResult;
  onClose: () => void;
  onPlayAgain: () => void;
}

export default function GameResultModal({ result, onClose, onPlayAgain }: GameResultModalProps) {
  const { profile, updateProfile } = usePlayerData();
  const [showXPAnimation, setShowXPAnimation] = useState(false);
  const [animatedXP, setAnimatedXP] = useState(0);
  const [showInlineXP, setShowInlineXP] = useState(false);

  useEffect(() => {
    // Start XP animation after modal appears
    const timer = setTimeout(() => {
      setShowXPAnimation(true);
      
      // Animate XP counter
      let currentXP = 0;
      const increment = result.xpEarned / 30; // 30 frames for animation
      const animate = () => {
        currentXP += increment;
        if (currentXP < result.xpEarned) {
          setAnimatedXP(Math.floor(currentXP));
          requestAnimationFrame(animate);
        } else {
          setAnimatedXP(result.xpEarned);
        }
      };
      animate();

      // Update player profile
      updateProfile({
        xp: profile.xp + result.xpEarned,
        level: result.newLevel || profile.level,
        totalWins: result.playerWon ? profile.totalWins + 1 : profile.totalWins
      });
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl max-w-2xl w-full border border-white/10 shadow-2xl overflow-hidden">
        
        {/* Indonesian Batik Header */}
        <div 
          className={`relative p-8 text-center ${
            result.playerWon 
              ? 'bg-gradient-to-r from-green-600 to-emerald-700' 
              : 'bg-gradient-to-r from-blue-600 to-indigo-700'
          }`}
        >
          <div 
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.3'%3E%3Cpath d='M20 20c0 0 0-8 0-8s8 0 8 0 0 8 0 8-8 0-8 0z'/%3E%3Cpath d='M20 20c0 0 0 8 0 8s-8 0-8 0 0-8 0-8 8 0 8 0z'/%3E%3C/g%3E%3C/svg%3E")`
            }}
          ></div>
          
          <div className="relative z-10">
            {result.playerWon ? (
              <>
                <Trophy className="w-16 h-16 text-yellow-300 mx-auto mb-4" />
                <h1 className="text-4xl font-bold text-white mb-2">MENANG! 🎉</h1>
                <p className="text-green-100 text-lg">Selamat! Anda berhasil mengalahkan lawan</p>
              </>
            ) : (
              <>
                <Star className="w-16 h-16 text-blue-300 mx-auto mb-4" />
                <h1 className="text-4xl font-bold text-white mb-2">TETAP SEMANGAT!</h1>
                <p className="text-blue-100 text-lg">Permainan bagus! Terus berlatih untuk menang</p>
              </>
            )}
          </div>
        </div>

        <div className="p-8">
          
          {/* Match Summary */}
          <div className="bg-white/5 rounded-xl p-6 mb-6 border border-white/10">
            <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-400" />
              Ringkasan Pertandingan
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-1">{profile.username}</div>
                <div className="text-3xl font-bold text-green-400">{result.playerScore}</div>
                <div className="text-white/60 text-sm">Skor Anda</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-1">{result.opponentName}</div>
                <div className="text-3xl font-bold text-red-400">{result.opponentScore}</div>
                <div className="text-white/60 text-sm">Skor Lawan</div>
              </div>
            </div>

            {result.isMVP && (
              <div className="mt-4 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-lg p-3 border border-yellow-500/30">
                <div className="flex items-center justify-center gap-2 text-yellow-400 font-bold">
                  <Star className="w-5 h-5" />
                  <span>MVP - Most Valuable Player!</span>
                  <Star className="w-5 h-5" />
                </div>
              </div>
            )}
          </div>

          {/* XP Rewards */}
          <div className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-xl p-6 mb-6 border border-purple-500/30">
            <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-purple-400" />
              Hadiah XP
            </h3>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-white/80">
                  {result.playerWon ? '🏆 Bonus Kemenangan' : '🤝 Partisipasi'}
                </span>
                <span className="text-green-400 font-bold">+{result.xpBreakdown.base} XP</span>
              </div>

              {result.isMVP && (
                <div className="flex justify-between items-center">
                  <span className="text-white/80">⭐ Bonus MVP</span>
                  <span className="text-yellow-400 font-bold">+{result.xpBreakdown.mvp} XP</span>
                </div>
              )}

              {result.xpBreakdown.bonus && (
                <div className="flex justify-between items-center">
                  <span className="text-white/80">🎁 Bonus Spesial</span>
                  <span className="text-purple-400 font-bold">+{result.xpBreakdown.bonus} XP</span>
                </div>
              )}

              <div className="border-t border-white/20 pt-3">
                <div className="flex justify-between items-center text-lg">
                  <span className="text-white font-bold">Total XP Didapat:</span>
                  <span className="text-2xl font-bold text-green-400">
                    {showXPAnimation && (
                      <span className="tabular-nums">+{animatedXP}</span>
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Level Up */}
          {result.leveledUp && (
            <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-xl p-6 mb-6 border border-yellow-500/30">
              <div className="text-center">
                <div className="text-6xl mb-4">🎉</div>
                <h3 className="text-yellow-400 font-bold text-2xl mb-2">LEVEL UP!</h3>
                <div className="text-white text-lg">
                  Anda naik ke <span className="font-bold text-yellow-400">Level {result.newLevel}</span>
                </div>
                
                {result.rewardsUnlocked && result.rewardsUnlocked.length > 0 && (
                  <div className="mt-4">
                    <div className="text-white/80 mb-2">Item Baru Terbuka:</div>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {result.rewardsUnlocked.map((reward, index) => (
                        <span key={index} className="bg-white/10 text-white px-3 py-1 rounded-full text-sm">
                          🎁 {reward}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4">
            <UnityButton
              onClick={onPlayAgain}
              variant="primary"
              className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
            >
              <ArrowRight className="w-4 h-4 mr-2" />
              Main Lagi
            </UnityButton>
            
            <UnityButton
              onClick={onClose}
              variant="secondary"
              className="flex-1"
            >
              Kembali ke Menu
            </UnityButton>
          </div>

          {/* Indonesian Touch */}
          <div className="text-center mt-6 text-white/60 text-sm">
            <div className="flex items-center justify-center gap-2">
              <span>🇮🇩</span>
              <span>Terima kasih telah bermain Domino Nusantara!</span>
              <span>🇮🇩</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}