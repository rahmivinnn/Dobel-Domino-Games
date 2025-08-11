import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { DominoTileData } from "../../lib/stores/useDominoGame";

interface DominoTileProps {
  tileData: DominoTileData;
  onClick: () => void;
}

export default function DominoTile({ tileData, onClick }: DominoTileProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Animate selection and hover states
  useFrame(() => {
    if (meshRef.current) {
      const targetY = tileData.isSelected ? 1 : (hovered ? 0.7 : 0.5);
      meshRef.current.position.y = THREE.MathUtils.lerp(
        meshRef.current.position.y,
        targetY,
        0.1
      );
    }
  });

  const isHidden = tileData.leftPips === -1; // AI tiles or face-down tiles

  return (
    <group
      position={tileData.position}
      rotation={tileData.rotation}
      onClick={onClick}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {/* Domino tile base */}
      <mesh
        ref={meshRef}
        castShadow
        receiveShadow
        position={[0, 0.5, 0]}
      >
        <boxGeometry args={[2.5, 0.3, 1.2]} />
        <meshStandardMaterial 
          color={
            tileData.isSelected ? "#4CAF50" :
            hovered ? "#FFF9C4" :
            isHidden ? "#2E2E2E" :
            "#F5F5F5"
          }
        />
      </mesh>

      {/* Domino dots/pips */}
      {!isHidden && (
        <>
          {/* Left side pips */}
          <group position={[-0.6, 0.65, 0]}>
            {renderPips(tileData.leftPips)}
          </group>
          
          {/* Right side pips */}
          <group position={[0.6, 0.65, 0]}>
            {renderPips(tileData.rightPips)}
          </group>
          
          {/* Center divider */}
          <mesh position={[0, 0.66, 0]}>
            <boxGeometry args={[0.1, 0.01, 1]} />
            <meshStandardMaterial color="#333333" />
          </mesh>
        </>
      )}

      {/* Hidden tile indicator */}
      {isHidden && (
        <Text
          position={[0, 0.7, 0]}
          fontSize={0.3}
          color="#888888"
          anchorX="center"
          anchorY="middle"
        >
          ?
        </Text>
      )}
    </group>
  );
}

// Helper function to render domino pips
function renderPips(count: number) {
  const pips: JSX.Element[] = [];
  
  // Pip positions for each number (0-6)
  const pipPositions: { [key: number]: [number, number, number][] } = {
    0: [],
    1: [[0, 0, 0]],
    2: [[-0.25, 0, -0.25], [0.25, 0, 0.25]],
    3: [[-0.25, 0, -0.25], [0, 0, 0], [0.25, 0, 0.25]],
    4: [[-0.25, 0, -0.25], [0.25, 0, -0.25], [-0.25, 0, 0.25], [0.25, 0, 0.25]],
    5: [[-0.25, 0, -0.25], [0.25, 0, -0.25], [0, 0, 0], [-0.25, 0, 0.25], [0.25, 0, 0.25]],
    6: [[-0.25, 0, -0.25], [0.25, 0, -0.25], [-0.25, 0, 0], [0.25, 0, 0], [-0.25, 0, 0.25], [0.25, 0, 0.25]]
  };

  const positions = pipPositions[count] || [];
  
  positions.forEach((position, index) => {
    pips.push(
      <mesh key={index} position={position}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#1A1A1A" />
      </mesh>
    );
  });

  return pips;
}
