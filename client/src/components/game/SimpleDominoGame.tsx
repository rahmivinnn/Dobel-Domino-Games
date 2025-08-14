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
  const [gameInProgress, setGameInProgress] = useState(false);
  const [showSpinner, setShowSpinner] = useState(true);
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

  // Loading sequence with spin animation
  useEffect(() => {
    const getModeLoadingSteps = (gameMode: string) => {
      switch (gameMode) {
        case 'casual':
          return [
            { text: 'Menyiapkan meja domino...', delay: 800 },
            { text: 'Mengacak kartu domino...', delay: 1000 },
            { text: 'Memuat bot AI...', delay: 1200 },
            { text: 'Memulai mode casual...', delay: 800 }
          ];
        case 'ranked':
          return [
            { text: 'Menyiapkan arena kompetitif...', delay: 800 },
            { text: 'Mencari lawan seimbang...', delay: 1000 },
            { text: 'Validasi ranking...', delay: 1200 },
            { text: 'Memulai pertandingan ranked...', delay: 800 }
          ];
        case 'tournament':
          return [
            { text: 'Memuat bracket tournament...', delay: 800 },
            { text: 'Mendaftarkan peserta...', delay: 1000 },
            { text: 'Menyiapkan hadiah...', delay: 1200 },
            { text: 'Memulai tournament...', delay: 800 }
          ];
        case 'training':
          return [
            { text: 'Menyiapkan arena latihan...', delay: 800 },
            { text: 'Memuat AI trainer...', delay: 1000 },
            { text: 'Setting mode practice...', delay: 1200 },
            { text: 'Memulai sesi training...', delay: 800 }
          ];
        default:
          return [
            { text: 'Menyiapkan meja domino...', delay: 800 },
            { text: 'Mengacak kartu domino...', delay: 1000 },
            { text: 'Menunggu pemain lain...', delay: 1200 },
            { text: 'Memulai permainan...', delay: 800 }
          ];
      }
    };

    const loadingSteps = getModeLoadingSteps(mode);
    
    let currentStep = 0;
    
    const runLoadingSequence = () => {
      if (currentStep < loadingSteps.length) {
        setLoadingText(loadingSteps[currentStep].text);
        setTimeout(() => {
          currentStep++;
          runLoadingSequence();
        }, loadingSteps[currentStep].delay);
      } else {
        // Complete loading and start game
        setTimeout(() => {
          setShowSpinner(false);
          setGameInProgress(true);
          toast.success('Game dimulai!');
        }, 500);
      }
    };
    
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

    runLoadingSequence();
  }, [mode, hasPayedEntry]); // Removed spendCoins/spendGems to prevent infinite loop

  const startGame = () => {
    setGameInProgress(true);
    toast.success('Memulai game CASUAL melawan 3 bot AI!');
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
    console.log(`CASUAL GAME ${gameResult.toUpperCase()}:`, reward);
    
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