import { useState, useRef } from "react";
import { Button } from "./button";
import { Card, CardContent, CardHeader, CardTitle } from "./card";
import { Badge } from "./badge";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { CurrencySystem } from "../../lib/domino/currencySystem";
import { Coins, Gem, Star, Gift, RotateCw, X, Trophy, Zap } from "lucide-react";

interface LuckyDrawProps {
  onClose: () => void;
}

interface SpinReward {
  id: string;
  name: string;
  type: 'coins' | 'gems' | 'xp' | 'item';
  amount: number;
  probability: number;
  color: string;
  icon: JSX.Element;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export default function LuckyDraw({ onClose }: LuckyDrawProps) {
  const { profile, updateCoins, updateGems, updateXP } = usePlayerData();
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedReward, setSelectedReward] = useState<SpinReward | null>(null);
  const [spinAngle, setSpinAngle] = useState(0);
  const wheelRef = useRef<HTMLDivElement>(null);

  const spinCost = 100; // Cost in coins to spin

  // Define wheel rewards with probabilities
  const wheelRewards: SpinReward[] = [
    {
      id: '1',
      name: '50 Coins',
      type: 'coins',
      amount: 50,
      probability: 30,
      color: '#FFC107',
      icon: <Coins className="h-6 w-6" />,
      rarity: 'common'
    },
    {
      id: '2',
      name: '100 Coins',
      type: 'coins',
      amount: 100,
      probability: 25,
      color: '#FF9800',
      icon: <Coins className="h-6 w-6" />,
      rarity: 'common'
    },
    {
      id: '3',
      name: '200 Coins',
      type: 'coins',
      amount: 200,
      probability: 15,
      color: '#FF5722',
      icon: <Coins className="h-6 w-6" />,
      rarity: 'rare'
    },
    {
      id: '4',
      name: '5 Gems',
      type: 'gems',
      amount: 5,
      probability: 10,
      color: '#9C27B0',
      icon: <Gem className="h-6 w-6" />,
      rarity: 'rare'
    },
    {
      id: '5',
      name: '10 Gems',
      type: 'gems',
      amount: 10,
      probability: 8,
      color: '#673AB7',
      icon: <Gem className="h-6 w-6" />,
      rarity: 'epic'
    },
    {
      id: '6',
      name: '150 XP',
      type: 'xp',
      amount: 150,
      probability: 7,
      color: '#2196F3',
      icon: <Star className="h-6 w-6" />,
      rarity: 'rare'
    },
    {
      id: '7',
      name: '25 Gems',
      type: 'gems',
      amount: 25,
      probability: 3,
      color: '#E91E63',
      icon: <Gem className="h-6 w-6" />,
      rarity: 'legendary'
    },
    {
      id: '8',
      name: '500 Coins',
      type: 'coins',
      amount: 500,
      probability: 2,
      color: '#4CAF50',
      icon: <Trophy className="h-6 w-6" />,
      rarity: 'legendary'
    }
  ];

  const getRandomReward = (): SpinReward => {
    const random = Math.random() * 100;
    let cumulativeProbability = 0;
    
    for (const reward of wheelRewards) {
      cumulativeProbability += reward.probability;
      if (random <= cumulativeProbability) {
        return reward;
      }
    }
    
    return wheelRewards[0]; // Fallback
  };

  const handleSpin = async () => {
    if (profile.coins < spinCost) {
      alert(`Not enough coins! You need ${spinCost} coins to spin.`);
      return;
    }

    setIsSpinning(true);
    updateCoins(-spinCost);

    // Calculate spin result
    const reward = getRandomReward();
    const rewardIndex = wheelRewards.findIndex(r => r.id === reward.id);
    const segmentAngle = 360 / wheelRewards.length;
    const targetAngle = (segmentAngle * rewardIndex) + (segmentAngle / 2);
    const spinAmount = 360 * 3 + targetAngle; // 3 full rotations + target
    const newAngle = spinAngle + spinAmount;

    setSpinAngle(newAngle);

    // Wait for spin animation
    setTimeout(() => {
      setSelectedReward(reward);
      setIsSpinning(false);

      // Apply reward
      switch (reward.type) {
        case 'coins':
          updateCoins(reward.amount);
          break;
        case 'gems':
          updateGems(reward.amount);
          break;
        case 'xp':
          updateXP(reward.amount);
          break;
      }
    }, 3000);
  };

  const getRarityColor = (rarity: SpinReward['rarity']) => {
    switch (rarity) {
      case 'common': return 'border-gray-400 text-gray-400';
      case 'rare': return 'border-blue-400 text-blue-400';
      case 'epic': return 'border-purple-400 text-purple-400';
      case 'legendary': return 'border-yellow-400 text-yellow-400';
    }
  };

  return (
    <Card className="w-full max-w-4xl bg-black bg-opacity-90 border-purple-500 text-white">
      <CardHeader className="border-b border-gray-700">
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl flex items-center gap-2">
            <Gift className="h-6 w-6 text-purple-400" />
            Lucky Draw Wheel
          </CardTitle>
          <Button variant="outline" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Spinning Wheel */}
          <div className="flex flex-col items-center">
            <div className="relative w-80 h-80 mb-6">
              
              {/* Wheel */}
              <div 
                ref={wheelRef}
                className="w-full h-full rounded-full border-4 border-yellow-400 relative overflow-hidden"
                style={{
                  transform: `rotate(${spinAngle}deg)`,
                  transition: isSpinning ? 'transform 3s cubic-bezier(0.4, 0.0, 0.2, 1)' : 'none'
                }}
              >
                {wheelRewards.map((reward, index) => {
                  const segmentAngle = 360 / wheelRewards.length;
                  const startAngle = index * segmentAngle;
                  
                  return (
                    <div
                      key={reward.id}
                      className="absolute w-full h-full flex items-center justify-center"
                      style={{
                        background: `conic-gradient(from ${startAngle}deg, ${reward.color} 0deg, ${reward.color} ${segmentAngle}deg, transparent ${segmentAngle}deg)`,
                        clipPath: `polygon(50% 50%, 50% 0%, ${50 + 50 * Math.sin((segmentAngle * Math.PI) / 180)}% ${50 - 50 * Math.cos((segmentAngle * Math.PI) / 180)}%)`
                      }}
                    >
                      <div 
                        className="absolute text-white font-bold text-sm"
                        style={{
                          transform: `rotate(${startAngle + segmentAngle / 2}deg) translateY(-120px)`,
                          transformOrigin: 'center'
                        }}
                      >
                        <div className="flex flex-col items-center">
                          {reward.icon}
                          <span className="text-xs mt-1">{reward.amount}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              
              {/* Pointer */}
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2 z-10">
                <div className="w-0 h-0 border-l-4 border-r-4 border-b-8 border-l-transparent border-r-transparent border-b-yellow-400"></div>
              </div>
              
              {/* Center Circle */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center z-10">
                <RotateCw className={`h-6 w-6 text-black ${isSpinning ? 'animate-spin' : ''}`} />
              </div>
            </div>

            {/* Spin Button */}
            <div className="text-center">
              <Button
                size="lg"
                disabled={isSpinning || profile.coins < spinCost}
                onClick={handleSpin}
                className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600"
              >
                {isSpinning ? (
                  <>
                    <RotateCw className="h-5 w-5 mr-2 animate-spin" />
                    Spinning...
                  </>
                ) : (
                  <>
                    <Gift className="h-5 w-5 mr-2" />
                    Spin ({spinCost} coins)
                  </>
                )}
              </Button>
              
              <div className="mt-2 flex items-center justify-center gap-4 text-sm text-gray-400">
                <div className="flex items-center gap-1">
                  <Coins className="h-4 w-4" />
                  <span>{profile.coins.toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Gem className="h-4 w-4" />
                  <span>{profile.gems.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Rewards Info & Result */}
          <div className="space-y-6">
            
            {/* Current Result */}
            {selectedReward && (
              <Card className="bg-green-800 border-green-500">
                <CardContent className="p-4">
                  <h3 className="font-bold text-xl mb-3 text-center">🎉 You Won!</h3>
                  <div className="flex items-center justify-center gap-4 mb-4">
                    {selectedReward.icon}
                    <div>
                      <p className="font-bold text-lg">{selectedReward.name}</p>
                      <Badge variant="outline" className={getRarityColor(selectedReward.rarity)}>
                        {selectedReward.rarity.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                  <Button 
                    className="w-full" 
                    onClick={() => setSelectedReward(null)}
                  >
                    Collect Reward
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Rewards Table */}
            <Card className="bg-gray-800 border-gray-600">
              <CardHeader>
                <CardTitle className="text-lg">Possible Rewards</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {wheelRewards.map((reward) => (
                    <div key={reward.id} className="flex items-center justify-between p-2 rounded bg-gray-700">
                      <div className="flex items-center gap-3">
                        {reward.icon}
                        <div>
                          <p className="font-bold">{reward.name}</p>
                          <Badge variant="outline" className={`text-xs ${getRarityColor(reward.rarity)}`}>
                            {reward.rarity}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{reward.probability}%</p>
                        <p className="text-xs text-gray-400">chance</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Tips */}
            <Card className="bg-gray-800 border-blue-500">
              <CardContent className="p-4">
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-blue-400" />
                  Lucky Draw Tips
                </h3>
                <div className="space-y-2 text-sm text-gray-400">
                  <p>• Each spin costs {spinCost} coins</p>
                  <p>• Higher rarity rewards have lower chances</p>
                  <p>• Legendary rewards are extremely rare but valuable</p>
                  <p>• Check back daily for the best odds</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <Button variant="outline" onClick={onClose} className="px-8">
            Close Lucky Draw
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
