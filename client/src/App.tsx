import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { KeyboardControls } from "@react-three/drei";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@fontsource/inter";

// Import game components
import DominoGame from "./components/domino/DominoGame";
import MainMenu from "./components/ui/MainMenu";
import GameHUD from "./components/ui/GameHUD";
import { usePlayerData } from "./lib/stores/usePlayerData";
import { useDominoGame } from "./lib/stores/useDominoGame";

// Define control keys for the domino game
const controls = [
  { name: "select", keys: ["Space", "Enter"] },
  { name: "rotate", keys: ["KeyR"] },
  { name: "cancel", keys: ["Escape"] },
  { name: "menu", keys: ["KeyM"] },
  { name: "hint", keys: ["KeyH"] },
];

const queryClient = new QueryClient();

// Main App component
function App() {
  const { gameState } = useDominoGame();
  const { initializePlayer } = usePlayerData();
  const [showCanvas, setShowCanvas] = useState(false);

  // Initialize player data and show canvas
  useEffect(() => {
    initializePlayer();
    setShowCanvas(true);
  }, [initializePlayer]);

  return (
    <QueryClientProvider client={queryClient}>
      <div style={{ 
        width: '100vw', 
        height: '100vh', 
        position: 'relative', 
        overflow: 'hidden',
        background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)'
      }}>
        {showCanvas && (
          <KeyboardControls map={controls}>
            {gameState === 'menu' && <MainMenu />}

            {(gameState === 'playing' || gameState === 'paused') && (
              <>
                <Canvas
                  shadows
                  camera={{
                    position: [0, 8, 12],
                    fov: 45,
                    near: 0.1,
                    far: 1000
                  }}
                  gl={{
                    antialias: true,
                    powerPreference: "high-performance"
                  }}
                  style={{ background: 'transparent' }}
                >
                  <color attach="background" args={["#1a2332"]} />

                  {/* Lighting setup */}
                  <ambientLight intensity={0.4} />
                  <directionalLight
                    position={[5, 10, 5]}
                    intensity={1}
                    castShadow
                    shadow-mapSize-width={2048}
                    shadow-mapSize-height={2048}
                    shadow-camera-far={50}
                    shadow-camera-left={-10}
                    shadow-camera-right={10}
                    shadow-camera-top={10}
                    shadow-camera-bottom={-10}
                  />
                  <pointLight position={[-5, 5, -5]} intensity={0.5} />

                  <Suspense fallback={null}>
                    <DominoGame />
                  </Suspense>
                </Canvas>
                <GameHUD />
              </>
            )}
          </KeyboardControls>
        )}
      </div>
    </QueryClientProvider>
  );
}

export default App;
