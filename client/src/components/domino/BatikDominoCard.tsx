import { motion } from 'framer-motion';

interface BatikDominoCardProps {
  topDots: number;
  bottomDots: number;
  className?: string;
  animationDelay?: number;
  size?: 'small' | 'medium' | 'large';
}

// Create dot patterns for domino numbers
const createDotPattern = (number: number, isTop: boolean = true) => {
  const positions: { x: number; y: number }[] = [];
  const offset = isTop ? 0 : 50;
  
  switch (number) {
    case 1:
      positions.push({ x: 50, y: 25 + offset });
      break;
    case 2:
      positions.push({ x: 30, y: 15 + offset });
      positions.push({ x: 70, y: 35 + offset });
      break;
    case 3:
      positions.push({ x: 30, y: 15 + offset });
      positions.push({ x: 50, y: 25 + offset });
      positions.push({ x: 70, y: 35 + offset });
      break;
    case 4:
      positions.push({ x: 30, y: 15 + offset });
      positions.push({ x: 70, y: 15 + offset });
      positions.push({ x: 30, y: 35 + offset });
      positions.push({ x: 70, y: 35 + offset });
      break;
    case 5:
      positions.push({ x: 30, y: 15 + offset });
      positions.push({ x: 70, y: 15 + offset });
      positions.push({ x: 50, y: 25 + offset });
      positions.push({ x: 30, y: 35 + offset });
      positions.push({ x: 70, y: 35 + offset });
      break;
    case 6:
      positions.push({ x: 30, y: 12 + offset });
      positions.push({ x: 70, y: 12 + offset });
      positions.push({ x: 30, y: 25 + offset });
      positions.push({ x: 70, y: 25 + offset });
      positions.push({ x: 30, y: 38 + offset });
      positions.push({ x: 70, y: 38 + offset });
      break;
  }
  
  return positions;
};

export default function BatikDominoCard({ 
  topDots, 
  bottomDots, 
  className = '', 
  animationDelay = 0,
  size = 'medium'
}: BatikDominoCardProps) {
  const sizeClasses = {
    small: 'w-16 h-24',
    medium: 'w-20 h-32',
    large: 'w-24 h-36'
  };

  const dotSizes = {
    small: 'w-2 h-2',
    medium: 'w-3 h-3', 
    large: 'w-4 h-4'
  };

  const topDotPositions = createDotPattern(topDots, true);
  const bottomDotPositions = createDotPattern(bottomDots, false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, rotateY: -180 }}
      animate={{ opacity: 1, scale: 1, rotateY: 0 }}
      transition={{ 
        duration: 0.8,
        delay: animationDelay,
        ease: [0.25, 0.46, 0.45, 0.94]
      }}
      className={`${sizeClasses[size]} relative ${className}`}
      style={{
        perspective: '1000px'
      }}
    >
      {/* Batik Indonesian Pattern Card */}
      <div 
        className="w-full h-full relative rounded-xl shadow-2xl overflow-hidden border-4 border-amber-800"
        style={{
          background: `
            radial-gradient(circle at 30% 30%, #D97706 0%, #B45309 40%, #92400E 100%),
            url("data:image/svg+xml,%3Csvg width='120' height='120' viewBox='0 0 120 120' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23B45309' fill-opacity='0.4'%3E%3Cpath d='M60 60c16.569 0 30-13.431 30-30S76.569 0 60 0 30 13.431 30 30s13.431 30 30 30zm0 60c16.569 0 30-13.431 30-30s-13.431-30-30-30-30 13.431-30 30 13.431 30 30 30z'/%3E%3Cpath d='M30 60c0-16.569 13.431-30 30-30s30 13.431 30 30-13.431 30-30 30-30-13.431-30-30zm60 0c0-16.569 13.431-30 30-30s30 13.431 30 30-13.431 30-30 30-30-13.431-30-30z'/%3E%3C/g%3E%3Cg fill='%23F59E0B' fill-opacity='0.2'%3E%3Cpath d='M15 15l15-15h15l-15 15h-15zm30 0l15-15h15l-15 15h-15zm30 0l15-15h15l-15 15h-15zm30 0l15-15h15l-15 15h-15z'/%3E%3C/g%3E%3C/svg%3E")
          `,
          backgroundBlendMode: 'multiply',
          boxShadow: '0 20px 40px rgba(0,0,0,0.3), inset 0 2px 4px rgba(255,255,255,0.1), inset 0 -2px 4px rgba(0,0,0,0.2)'
        }}
      >
        {/* Indonesian Batik Pattern Overlay */}
        <div 
          className="absolute inset-1 rounded-lg opacity-30"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23F59E0B' fill-opacity='0.5'%3E%3Cpath d='M40 20c11.046 0 20-8.954 20-20H20c0 11.046 8.954 20 20 20zm0 40c11.046 0 20-8.954 20-20H20c0 11.046 8.954 20 20 20z'/%3E%3Cpath d='M20 40c0-11.046-8.954-20-20-20v40c11.046 0 20-8.954 20-20zm40 0c0-11.046 8.954-20 20-20v40c-11.046 0-20-8.954-20-20z'/%3E%3C/g%3E%3C/svg%3E")`,
            backgroundSize: '40px 40px'
          }}
        ></div>

        {/* Center divider line */}
        <div className="absolute left-2 right-2 top-1/2 h-0.5 bg-amber-800 transform -translate-y-0.5 opacity-60"></div>

        {/* Top section dots */}
        <div className="absolute inset-0 top-0 h-1/2">
          {topDotPositions.map((pos, index) => (
            <motion.div
              key={`top-${index}`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ 
                delay: animationDelay + 0.3 + (index * 0.1),
                type: "spring",
                stiffness: 300
              }}
              className={`absolute ${dotSizes[size]} bg-white rounded-full shadow-lg border border-amber-200`}
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                transform: 'translate(-50%, -50%)',
                boxShadow: '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.8)'
              }}
            />
          ))}
        </div>

        {/* Bottom section dots */}
        <div className="absolute inset-0 bottom-0 h-1/2">
          {bottomDotPositions.map((pos, index) => (
            <motion.div
              key={`bottom-${index}`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ 
                delay: animationDelay + 0.5 + (index * 0.1),
                type: "spring",
                stiffness: 300
              }}
              className={`absolute ${dotSizes[size]} bg-white rounded-full shadow-lg border border-amber-200`}
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
                transform: 'translate(-50%, -50%)',
                boxShadow: '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.8)'
              }}
            />
          ))}
        </div>

        {/* Unity-style shine effect */}
        <motion.div 
          className="absolute inset-0 rounded-xl overflow-hidden pointer-events-none"
          animate={{
            background: [
              'linear-gradient(45deg, transparent 0%, rgba(255,255,255,0.1) 45%, rgba(255,255,255,0.2) 50%, rgba(255,255,255,0.1) 55%, transparent 100%)',
              'linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.1) 75%, rgba(255,255,255,0.2) 80%, rgba(255,255,255,0.1) 85%, transparent 130%)'
            ]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "easeInOut"
          }}
        />

        {/* Corner decorative elements */}
        <div className="absolute top-1 left-1 w-2 h-2 bg-gradient-to-br from-yellow-300 to-amber-500 rounded-full opacity-80"></div>
        <div className="absolute top-1 right-1 w-2 h-2 bg-gradient-to-br from-yellow-300 to-amber-500 rounded-full opacity-80"></div>
        <div className="absolute bottom-1 left-1 w-2 h-2 bg-gradient-to-br from-yellow-300 to-amber-500 rounded-full opacity-80"></div>
        <div className="absolute bottom-1 right-1 w-2 h-2 bg-gradient-to-br from-yellow-300 to-amber-500 rounded-full opacity-80"></div>
      </div>
    </motion.div>
  );
}