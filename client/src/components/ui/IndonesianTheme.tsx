// Indonesian-themed UI components and backgrounds

export const BatikPattern = ({ className = "", opacity = 0.3 }: { className?: string; opacity?: number }) => (
  <div 
    className={`absolute inset-0 ${className}`}
    style={{
      opacity,
      backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d97706' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
    }}
  />
);

export const WoodTexture = ({ className = "" }: { className?: string }) => (
  <div 
    className={`absolute inset-0 ${className}`}
    style={{
      backgroundImage: `linear-gradient(45deg, #8B4513 25%, transparent 25%), 
                       linear-gradient(-45deg, #8B4513 25%, transparent 25%), 
                       linear-gradient(45deg, transparent 75%, #8B4513 75%), 
                       linear-gradient(-45deg, transparent 75%, #8B4513 75%)`,
      backgroundSize: '20px 20px',
      backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
      opacity: 0.1
    }}
  />
);

export const NusantaraGradient = {
  red: 'bg-gradient-to-br from-red-700 via-red-800 to-red-900',
  gold: 'bg-gradient-to-br from-amber-600 via-yellow-700 to-amber-800',
  green: 'bg-gradient-to-br from-green-700 via-green-800 to-green-900',
  blue: 'bg-gradient-to-br from-blue-700 via-blue-800 to-blue-900'
};

export const IndonesianColors = {
  merah: '#DC2626', // Red from flag
  putih: '#FFFFFF', // White from flag
  emas: '#F59E0B', // Traditional gold
  hijau: '#059669', // Traditional green
  coklat: '#8B4513', // Traditional brown
  biru: '#1D4ED8'   // Traditional blue
};

export const IndonesianDecoration = ({ type }: { type: 'garuda' | 'wayang' | 'batik' | 'flag' }) => {
  const decorations = {
    garuda: '🦅',
    wayang: '🎭', 
    batik: '🎨',
    flag: '🇮🇩'
  };
  
  return <span className="text-2xl">{decorations[type]}</span>;
};