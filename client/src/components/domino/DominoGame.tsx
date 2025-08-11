import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useDominoGame } from "../../lib/stores/useDominoGame";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import { DominoLogic } from "../../lib/domino/dominoLogic";
import { XPSystem } from "../../lib/domino/xpSystem";
import { RankingSystem } from "../../lib/domino/rankingSystem";
import GameBoard from "./GameBoard";
import DominoTile from "./DominoTile";

export default function DominoGame() {
  const { currentSession, selectTile, placeTile, nextTurn, endGame } = useDominoGame();
  const { updateXP, updateRankPoints, updateCoins, addWin, addLoss } = usePlayerData();
  const aiMoveTimeoutRef = useRef<NodeJS.Timeout>();

  // AI move logic
  useEffect(() => {
    if (!currentSession || currentSession.gameEnded) return;
    
    if (currentSession.currentTurn === 'ai') {
      // Clear any existing timeout
      if (aiMoveTimeoutRef.current) {
        clearTimeout(aiMoveTimeoutRef.current);
      }
      
      // AI makes move after 2 seconds
      aiMoveTimeoutRef.current = setTimeout(() => {
        const aiMove = DominoLogic.generateAIMove(currentSession.aiTiles, currentSession.boardTiles);
        
        if (aiMove) {
          const position = DominoLogic.calculateTilePosition(currentSession.boardTiles, aiMove.direction);
          placeTile(aiMove.tile.id, position);
        } else {
          // AI cannot move, skip turn
          nextTurn();
        }
      }, 2000);
    }

    return () => {
      if (aiMoveTimeoutRef.current) {
        clearTimeout(aiMoveTimeoutRef.current);
      }
    };
  }, [currentSession?.currentTurn, currentSession?.boardTiles.length]);

  // Handle game end
  useEffect(() => {
    if (!currentSession || !currentSession.gameEnded) return;

    const isPlayerWin = currentSession.winner === 'player';
    const gameMode = currentSession.mode;

    // Calculate XP rewards
    const xpReward = XPSystem.calculateGameXP(gameMode, isPlayerWin);
    updateXP(xpReward.total);

    // Calculate rank points (only for ranked mode)
    if (gameMode === 'ranked') {
      const rankChange = RankingSystem.calculateRankChange(isPlayerWin);
      updateRankPoints(rankChange.points);
    }

    // Update game statistics
    if (isPlayerWin) {
      addWin();
      // Coin reward for winning
      const coinReward = gameMode === 'ranked' ? 40 : 50;
      updateCoins(coinReward);
    } else {
      addLoss();
      // Small coin reward for participation
      updateCoins(15);
    }

    console.log(`Game ended: ${currentSession.winner} wins!`);
    console.log(`XP earned: ${xpReward.total} (${xpReward.reason})`);
    
    // End the game after a delay
    setTimeout(() => {
      endGame();
    }, 3000);
  }, [currentSession?.gameEnded, currentSession?.winner]);

  if (!currentSession) {
    return null;
  }

  return (
    <group>
      {/* Game Board */}
      <GameBoard />
      
      {/* Player tiles */}
      {currentSession.playerTiles.map((tile) => (
        <DominoTile
          key={tile.id}
          tileData={tile}
          onClick={() => {
            if (currentSession.currentTurn === 'player') {
              selectTile(tile.id);
            }
          }}
        />
      ))}
      
      {/* AI tiles (face down) */}
      {currentSession.aiTiles.map((tile) => (
        <DominoTile
          key={tile.id}
          tileData={{...tile, leftPips: -1, rightPips: -1}} // Hide AI tiles
          onClick={() => {}} // AI tiles not clickable
        />
      ))}
      
      {/* Board tiles */}
      {currentSession.boardTiles.map((tile) => (
        <DominoTile
          key={tile.id}
          tileData={tile}
          onClick={() => {}} // Board tiles not clickable
        />
      ))}
    </group>
  );
}
