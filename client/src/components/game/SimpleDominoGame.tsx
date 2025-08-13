import React, { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useEconomy } from '../../lib/stores/useEconomy';
import DominoGameReference from '../domino/DominoGameReference';
import LoadingScreen from './LoadingScreen';

interface SimpleDominoGameProps {
  onBack: () => void;
  mode?: 'casual' | 'ranked' | 'tournament' | 'training';
}

const SimpleDominoGame: React.FC<SimpleDominoGameProps> = ({ onBack, mode = 'casual' }) => {
  const { coins, gems, addCoins, addXP } = useEconomy();
  const [gameInProgress, setGameInProgress] = useState(false);
  const [showSpinner, setShowSpinner] = useState(true);
  const [loadingText, setLoadingText] = useState('Menyiapkan permainan...');
  
  // Simple player data
  const playerData = {
    id: 'player_' + Date.now(),
    username: 'ANDA',
    level: 15,
    xp: 2450,
    rank: 'Gold III',
    coins: coins,
    gems: gems,
  };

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
    
    runLoadingSequence();
  }, [mode]);

  const startGame = () => {
    setGameInProgress(true);
    toast.success('Memulai game CASUAL melawan 3 bot AI!');
  };

  const handleGameEnd = (result: 'win' | 'lose' | 'draw', xpGained: number) => {
    if (result === 'win') {
      addCoins(50);
      addXP(xpGained);
      toast.success(`Menang! +${xpGained} XP, +50 koin`);
    } else {
      addXP(xpGained);
      toast.info(`+${xpGained} XP`);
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
      />
    );
  }

  // This should never be reached since we start with showSpinner = true
  return null;
};

export default SimpleDominoGame;