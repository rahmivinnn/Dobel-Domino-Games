import { motion } from 'framer-motion';

interface BatikDominoWithDotsProps {
  topDots: number;
  bottomDots: number;
  className?: string;
  animationDelay?: number;
}

// Create dot patterns for domino numbers
const createDotPattern = (number: number, isTop: boolean = true) => {
  const positions: { x: number; y: number }[] = [];
  const yOffset = isTop ? 15 : 65;
  
  switch (number) {
    case 1:
      positions.push({ x: 50, y: yOffset + 10 });
      break;
    case 2:
      positions.push({ x: 35, y: yOffset + 5 });
      positions.push({ x: 65, y: yOffset + 15 });
      break;
    case 3:
      positions.push({ x: 35, y: yOffset + 5 });
      positions.push({ x: 50, y: yOffset + 10 });
      positions.push({ x: 65, y: yOffset + 15 });
      break;
    case 4:
      positions.push({ x: 35, y: yOffset + 5 });
      positions.push({ x: 65, y: yOffset + 5 });
      positions.push({ x: 35, y: yOffset + 15 });
      positions.push({ x: 65, y: yOffset + 15 });
      break;
    case 5:
      positions.push({ x: 35, y: yOffset + 5 });
      positions.push({ x: 65, y: yOffset + 5 });
      positions.push({ x: 50, y: yOffset + 10 });
      positions.push({ x: 35, y: yOffset + 15 });
      positions.push({ x: 65, y: yOffset + 15 });
      break;
    case 6:
      positions.push({ x: 35, y: yOffset + 3 });
      positions.push({ x: 65, y: yOffset + 3 });
      positions.push({ x: 35, y: yOffset + 10 });
      positions.push({ x: 65, y: yOffset + 10 });
      positions.push({ x: 35, y: yOffset + 17 });
      positions.push({ x: 65, y: yOffset + 17 });
      break;
  }
  
  return positions;
};

export default function BatikDominoWithDots({ 
  topDots, 
  bottomDots, 
  className = '', 
  animationDelay = 0 
}: BatikDominoWithDotsProps) {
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
      className={`relative ${className}`}
      style={{ perspective: '1000px' }}
    >
      {/* Base batik card image */}
      <img 
        src="/images/batik-domino-card.png"
        alt="Batik Domino Card"
        className="w-full h-full object-contain drop-shadow-xl"
      />
      
      {/* Overlay container for dots */}
      <div className="absolute inset-0">
        {/* Top section dots */}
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
            className="absolute w-2 h-2 bg-white rounded-full shadow-lg border border-gray-300"
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              transform: 'translate(-50%, -50%)',
              boxShadow: '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.8)'
            }}
          />
        ))}

        {/* Center divider line */}
        <div 
          className="absolute left-1/2 w-0.5 h-2 bg-amber-800 opacity-60"
          style={{
            top: '48%',
            transform: 'translateX(-50%)'
          }}
        />

        {/* Bottom section dots */}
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
            className="absolute w-2 h-2 bg-white rounded-full shadow-lg border border-gray-300"
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              transform: 'translate(-50%, -50%)',
              boxShadow: '0 2px 4px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.8)'
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}