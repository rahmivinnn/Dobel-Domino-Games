import { useState, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@fontsource/inter";

// Import game components
// DominoGame2D removed - clean slate for new game
import MainMenu from "./components/ui/CleanMainMenu";
import LoadingScreen from "./components/ui/LoadingScreen";
// OpeningScreen removed as requested
import { usePlayerData } from "./lib/stores/usePlayerData";
// useDominoGame removed - clean slate
import { useAudio } from "./lib/stores/useAudio";



const queryClient = new QueryClient();

// Main App component
function App() {
  const [showLoading, setShowLoading] = useState(true);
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

  return (
    <QueryClientProvider client={queryClient}>
      <div className="w-full h-screen bg-gradient-to-br from-green-800 via-green-700 to-green-900 overflow-hidden">
        {showLoading ? (
          <LoadingScreen onLoadingComplete={handleLoadingComplete} />
        ) : (
          <MainMenu />
        )}
      </div>
    </QueryClientProvider>
  );
}

export default App;
