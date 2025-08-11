export interface DominoTile {
  id: string;
  leftPips: number;
  rightPips: number;
}

export interface BoardEnd {
  pips: number;
  position: [number, number, number];
  direction: 'left' | 'right';
}

export class DominoLogic {
  static canPlayTile(tile: DominoTile, boardEnds: BoardEnd[]): boolean {
    if (boardEnds.length === 0) return true;
    
    return boardEnds.some(end => 
      tile.leftPips === end.pips || tile.rightPips === end.pips
    );
  }

  static getBoardEnds(boardTiles: DominoTile[]): BoardEnd[] {
    if (boardTiles.length === 0) return [];
    
    const ends: BoardEnd[] = [];
    
    // Get leftmost tile's left end
    if (boardTiles.length > 0) {
      const leftTile = boardTiles[0];
      ends.push({
        pips: leftTile.leftPips,
        position: [0, 0, 0], // Will be calculated based on board layout
        direction: 'left'
      });
    }
    
    // Get rightmost tile's right end
    if (boardTiles.length > 0) {
      const rightTile = boardTiles[boardTiles.length - 1];
      ends.push({
        pips: rightTile.rightPips,
        position: [0, 0, 0], // Will be calculated based on board layout
        direction: 'right'
      });
    }
    
    return ends;
  }

  static calculateTilePosition(
    boardTiles: DominoTile[], 
    direction: 'left' | 'right'
  ): [number, number, number] {
    const tileSpacing = 3;
    
    if (boardTiles.length === 0) {
      return [0, 0.5, 0];
    }
    
    if (direction === 'left') {
      return [-(boardTiles.length * tileSpacing), 0.5, 0];
    } else {
      return [boardTiles.length * tileSpacing, 0.5, 0];
    }
  }

  static isValidMove(
    tile: DominoTile, 
    boardTiles: DominoTile[], 
    direction: 'left' | 'right'
  ): boolean {
    const boardEnds = this.getBoardEnds(boardTiles);
    const targetEnd = boardEnds.find(end => end.direction === direction);
    
    if (!targetEnd) return boardTiles.length === 0;
    
    return tile.leftPips === targetEnd.pips || tile.rightPips === targetEnd.pips;
  }

  static calculateScore(tiles: DominoTile[]): number {
    return tiles.reduce((sum, tile) => sum + tile.leftPips + tile.rightPips, 0);
  }

  static findPlayableTiles(playerTiles: DominoTile[], boardTiles: DominoTile[]): DominoTile[] {
    const boardEnds = this.getBoardEnds(boardTiles);
    
    return playerTiles.filter(tile => this.canPlayTile(tile, boardEnds));
  }

  static generateAIMove(aiTiles: DominoTile[], boardTiles: DominoTile[]): {
    tile: DominoTile;
    direction: 'left' | 'right';
  } | null {
    const playableTiles = this.findPlayableTiles(aiTiles, boardTiles);
    
    if (playableTiles.length === 0) return null;
    
    // Simple AI: play the tile with highest pip count
    const bestTile = playableTiles.reduce((best, current) => 
      (current.leftPips + current.rightPips) > (best.leftPips + best.rightPips) 
        ? current : best
    );
    
    // Determine which direction to play
    const boardEnds = this.getBoardEnds(boardTiles);
    let direction: 'left' | 'right' = 'right';
    
    if (boardEnds.length === 2) {
      // Choose the direction that allows the tile to be played
      const leftEnd = boardEnds.find(end => end.direction === 'left');
      const rightEnd = boardEnds.find(end => end.direction === 'right');
      
      const canPlayLeft = leftEnd && (bestTile.leftPips === leftEnd.pips || bestTile.rightPips === leftEnd.pips);
      const canPlayRight = rightEnd && (bestTile.leftPips === rightEnd.pips || bestTile.rightPips === rightEnd.pips);
      
      if (canPlayLeft && !canPlayRight) direction = 'left';
      else if (canPlayRight && !canPlayLeft) direction = 'right';
      else direction = Math.random() > 0.5 ? 'left' : 'right';
    }
    
    return { tile: bestTile, direction };
  }
}
