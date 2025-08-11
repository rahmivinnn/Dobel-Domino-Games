import { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@fontsource/inter";

// Import game components
import DominoGame2D from "./components/domino/DominoGame2D";
import MainMenu from "./components/ui/MainMenu";
import LoadingScreen from "./components/ui/LoadingScreen";
import OpeningScreen from "./components/ui/OpeningScreen";
import { usePlayerData } from "./lib/stores/usePlayerData";
import { useDominoGame } from "./lib/stores/useDominoGame";
import { useAudio } from "./lib/stores/useAudio";



const queryClient = new QueryClient();

// Main App component
function App() {
  const [showLoading, setShowLoading] = useState(true);
  const [showOpening, setShowOpening] = useState(true);
  const { gameState } = useDominoGame();
  const { initializePlayer } = usePlayerData();
  const { initAudio } = useAudio();

  // Initialize player data and audio
  useEffect(() => {
    initializePlayer();
    initAudio();
  }, [initializePlayer, initAudio]);

  const handleLoadingComplete = () => {
    setShowLoading(false);
  };

  const handleOpeningComplete = () => {
    setShowOpening(false);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <div className="w-full h-screen bg-gradient-to-br from-green-800 via-green-700 to-green-900 overflow-hidden">
        {showLoading ? (
          <LoadingScreen onComplete={handleLoadingComplete} />
        ) : showOpening ? (
          <OpeningScreen onComplete={handleOpeningComplete} />
        ) : gameState === 'menu' ? (
          <MainMenu />
        ) : (
          <DominoGame2D />
        )}
      </div>
    </QueryClientProvider>
  );
}

export default App;
