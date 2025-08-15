import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Crown, Gift, Star, Zap, Trophy } from 'lucide-react';
import { toast } from 'sonner';
import { useEconomy } from '../../lib/stores/useEconomy';
import DominoGameReference from '../domino/DominoGameReference';
import LoadingScreen from './LoadingScreen';
import { calculateExactRewards, GameMode, GameResult } from '../../lib/gameSystem';
import { getGameEntryCost } from '../../lib/gameRewards';
import { motion, AnimatePresence } from 'framer-motion';

interface SimpleDominoGameProps {
  onBack: () => void;
  mode?: 'casual' | 'ranked' | 'tournament' | 'training';
}

const SimpleDominoGame: React.FC<SimpleDominoGameProps> = ({ onBack, mode = 'casual' }) => {
  const { 
    coins, gems, addCoins, addXP, addGems, spendCoins, spendGems, 
    updateRankPoints, gamesPlayed, gamesWon 
  } = useEconomy();
  const [gameInProgress, setGameInProgress] = useState(true);
  const [showSpinner, setShowSpinner] = useState(false);
  const [loadingText, setLoadingText] = useState('Menyiapkan permainan...');
  const [hasPayedEntry, setHasPayedEntry] = useState(false);
  
  // Simple player data - stable ID with useMemo
  const playerData = React.useMemo(() => ({
    id: 'player_stable',
    username: 'ANDA',
    level: 15,
    xp: 2450,
    rank: 'Gold III',
    coins: coins,
    gems: gems,
  }), [coins, gems]);

  // Direct game start - bypass loading sequence
  useEffect(() => {
    // Check entry cost and pay if needed (only if not already paid)
    if (!hasPayedEntry) {
      const entryCost = getGameEntryCost(mode);
      if (entryCost.coins || entryCost.gems) {
        if (entryCost.coins && !spendCoins(entryCost.coins)) {
          toast.error(`Koin tidak cukup! Butuh ${entryCost.coins} koin untuk ${mode}`);
          onBack();
          return;
        }
        if (entryCost.gems && !spendGems(entryCost.gems)) {
          toast.error(`Permata tidak cukup! Butuh ${entryCost.gems} permata untuk ${mode}`);
          onBack();
          return;
        }
        setHasPayedEntry(true);
        toast.success(`Berhasil join ${mode}! Entry fee dibayar.`);
      }
    }
    
    // Start game immediately
    toast.success('Game dimulai!');
  }, [mode, hasPayedEntry]);

  const startGame = () => {
    setGameInProgress(true);
    toast.success('Memulai permainan melawan 3 bot AI!');
  };

  const handleGameEnd = (result: 'win' | 'lose' | 'draw', xpGained: number) => {
    // Calculate rewards based on game mode and result
    const gameResult: GameResult = {
      mode,
      outcome: result,
      isMVP: Math.random() > 0.7, // 30% chance MVP for demo
      isFirstWin: gamesWon === 0 && result === 'win',
      streak: Math.floor(Math.random() * 5) + 1 // Random streak for demo
    };
    
    const reward = calculateExactRewards('casual', gameResult as GameResult, false);
    
    // Apply rewards - XP only for casual mode
    addXP(reward.xp);
    if (reward.rankPoints) {
      updateRankPoints(reward.rankPoints);
    }
    // Log the exact reward given
    console.log(`GAME ${gameResult.toUpperCase()}:`, reward);
    
    // Update game statistics
    const state = useEconomy.getState();
    useEconomy.setState({ 
      gamesPlayed: state.gamesPlayed + 1,
      gamesWon: result === 'win' ? state.gamesWon + 1 : state.gamesWon
    });
    
    // Show reward toast
    let message = `${result === 'win' ? 'Menang!' : result === 'lose' ? 'Kalah' : 'Seri'} `;
    message += `+${reward.xp} XP, +${reward.coins} koin`;
    
    if (reward.gems > 0) {
      message += `, +${reward.gems} permata`;
    }
    
    if (reward.rankPoints && mode === 'ranked') {
      message += `, ${reward.rankPoints > 0 ? '+' : ''}${reward.rankPoints} rank points`;
    }
    
    if (reward.bonusMessage) {
      message += ` • ${reward.bonusMessage}`;
    }
    
    if (result === 'win') {
      toast.success(message);
    } else {
      toast.info(message);
    }
    
    setGameInProgress(false);
  };

  // Show spinning loader
  if (showSpinner) {
    return <LoadingScreen mode={mode} loadingText={loadingText} />;
  }

  if (gameInProgress) {
    return (
      <DominoGameReference
        playerData={playerData}
        onGameEnd={handleGameEnd}
        onBack={() => {
          setGameInProgress(false);
          setShowSpinner(false);
          onBack(); // Call the main onBack to return to menu
        }}
        mode={mode}
      />
    );
  }

  // This should never be reached since we start with showSpinner = true
  return null;
};

export default SimpleDominoGame;