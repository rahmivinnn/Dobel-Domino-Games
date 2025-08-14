// Indonesian Batik Domino Card Mapping
// Maps domino tiles [left_dots, right_dots] to image filenames (d1-d16)
// Based on the authentic Indonesian batik domino cards provided by user

export const DOMINO_CARD_MAPPING = {
  // Standard domino set (0-0 to 6-6) mapped to wooden domino images
  '0,0': 'wooden-domino.png',   // Double blank
  '0,1': 'wooden-domino.png',   // 0-1
  '0,2': 'wooden-domino.png',   // 0-2  
  '0,3': 'wooden-domino.png',   // 0-3
  '0,4': 'wooden-domino.png',   // 0-4
  '0,5': 'wooden-domino.png',   // 0-5
  '0,6': 'wooden-domino.png',   // 0-6
  '1,1': 'wooden-domino.png',   // Double 1
  '1,2': 'wooden-domino.png',   // 1-2
  '1,3': 'wooden-domino.png',   // 1-3
  '1,4': 'wooden-domino.png',   // 1-4
  '1,5': 'wooden-domino.png',   // 1-5
  '1,6': 'wooden-domino.png',   // 1-6
  '2,2': 'wooden-domino.png',   // Double 2
  '2,3': 'wooden-domino.png',   // 2-3
  '2,4': 'wooden-domino.png',   // 2-4
  
  // Continue mapping for remaining tiles using wooden domino
  '2,5': 'wooden-domino.png',   // Using wooden domino for all tiles
  '2,6': 'wooden-domino.png',
  '3,3': 'wooden-domino.png',   // Double 3
  '3,4': 'wooden-domino.png',
  '3,5': 'wooden-domino.png',
  '3,6': 'wooden-domino.png',
  '4,4': 'wooden-domino.png',   // Double 4
  '4,5': 'wooden-domino.png',
  '4,6': 'wooden-domino.png',
  '5,5': 'wooden-domino.png',   // Double 5
  '5,6': 'wooden-domino.png',
  '6,6': 'wooden-domino.png'    // Double 6
};

export function getDominoImagePath(tile: [number, number]): string {
  // Normalize tile order (smaller number first)
  const [left, right] = tile;
  const normalizedKey = left <= right ? `${left},${right}` : `${right},${left}`;
  
  const imageName = DOMINO_CARD_MAPPING[normalizedKey as keyof typeof DOMINO_CARD_MAPPING];
  return `/images/${imageName || 'wooden-domino.png'}`;
}

export function getDominoValue(tile: [number, number]): number {
  return tile[0] + tile[1];
}

export function canConnect(tile: [number, number], boardEnd: number): boolean {
  return tile[0] === boardEnd || tile[1] === boardEnd;
}

export function getDisplayName(tile: [number, number]): string {
  const [left, right] = tile;
  if (left === right) {
    return `Double ${left}`;
  }
  return `${Math.min(left, right)}-${Math.max(left, right)}`;
}

// Standard domino set generation (28 tiles total)
export function generateStandardDominoSet(): [number, number][] {
  const tiles: [number, number][] = [];
  for (let i = 0; i <= 6; i++) {
    for (let j = i; j <= 6; j++) {
      tiles.push([i, j]);
    }
  }
  return tiles;
}

// Find the highest double for starting the game (like Higgs Domino)
export function findHighestDouble(hand: [number, number][]): [number, number] | null {
  const doubles = hand.filter(tile => tile[0] === tile[1]);
  if (doubles.length === 0) return null;
  
  return doubles.reduce((highest, current) => 
    current[0] > highest[0] ? current : highest
  );
}