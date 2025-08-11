import { useTexture } from "@react-three/drei";
import { useDominoGame } from "../../lib/stores/useDominoGame";

export default function GameBoard() {
  const { currentSession } = useDominoGame();
  const woodTexture = useTexture("/textures/wood.jpg");

  return (
    <group>
      {/* Main game table */}
      <mesh receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[24, 16]} />
        <meshStandardMaterial 
          map={woodTexture} 
          color="#8B4513"
        />
      </mesh>

      {/* Player area indicator */}
      <mesh position={[0, 0.01, 6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 3]} />
        <meshStandardMaterial 
          color="#2E7D32" 
          transparent 
          opacity={0.3}
        />
      </mesh>

      {/* AI area indicator */}
      <mesh position={[0, 0.01, -6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 3]} />
        <meshStandardMaterial 
          color="#D32F2F" 
          transparent 
          opacity={0.3}
        />
      </mesh>

      {/* Center play area */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 6]} />
        <meshStandardMaterial 
          color="#FFC107" 
          transparent 
          opacity={0.2}
        />
      </mesh>

      {/* Game info display areas */}
      {currentSession && (
        <>
          {/* Turn indicator */}
          <mesh 
            position={[
              currentSession.currentTurn === 'player' ? 0 : 0, 
              0.02, 
              currentSession.currentTurn === 'player' ? 4 : -4
            ]} 
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <circleGeometry args={[1]} />
            <meshStandardMaterial 
              color={currentSession.currentTurn === 'player' ? "#4CAF50" : "#FF5722"}
              transparent 
              opacity={0.7}
            />
          </mesh>
        </>
      )}

      {/* Board edges/borders */}
      {[
        { pos: [0, 0.1, 8], args: [24, 0.2, 0.2] },  // Top edge
        { pos: [0, 0.1, -8], args: [24, 0.2, 0.2] }, // Bottom edge
        { pos: [12, 0.1, 0], args: [0.2, 0.2, 16] }, // Right edge
        { pos: [-12, 0.1, 0], args: [0.2, 0.2, 16] } // Left edge
      ].map((edge, index) => (
        <mesh key={index} position={edge.pos as [number, number, number]}>
          <boxGeometry args={edge.args as [number, number, number]} />
          <meshStandardMaterial color="#4A4A4A" />
        </mesh>
      ))}
    </group>
  );
}
