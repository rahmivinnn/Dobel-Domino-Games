import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, Gift, Star, Zap, Trophy, Coins, Gem, Heart, Sparkles, Target } from 'lucide-react';

// Floating particles for background effect
export const FloatingParticles: React.FC = () => {
  const [particles] = useState(() => 
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 2,
      duration: 3 + Math.random() * 2
    }))
  );

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute w-2 h-2 bg-yellow-400/30 rounded-full"
          initial={{ x: `${particle.x}vw`, y: `${particle.y}vh`, opacity: 0 }}
          animate={{
            x: [`${particle.x}vw`, `${particle.x + 10}vw`, `${particle.x - 5}vw`],
            y: [`${particle.y}vh`, `${particle.y - 20}vh`, `${particle.y + 10}vh`],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: particle.duration,
            repeat: Infinity,
            delay: particle.delay,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  );
};

// Coin rain animation for wins
export const CoinRainAnimation: React.FC<{ show: boolean; amount: number }> = ({ show, amount }) => {
  const [coins] = useState(() => 
    Array.from({ length: Math.min(amount / 10, 30) }, (_, i) => ({
      id: i,
      delay: Math.random() * 2,
      x: Math.random() * 100,
      rotation: Math.random() * 360
    }))
  );

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 pointer-events-none z-50">
          {coins.map((coin) => (
            <motion.div
              key={coin.id}
              className="absolute"
              initial={{ x: `${coin.x}vw`, y: '-10vh', rotate: coin.rotation }}
              animate={{ 
                x: `${coin.x + (Math.random() - 0.5) * 20}vw`, 
                y: '110vh', 
                rotate: coin.rotation + 720 
              }}
              exit={{ opacity: 0 }}
              transition={{ 
                duration: 3 + Math.random() * 2, 
                delay: coin.delay,
                ease: "easeIn" 
              }}
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-400 to-amber-500 flex items-center justify-center shadow-lg">
                <Coins className="w-5 h-5 text-white" />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </AnimatePresence>
  );
};

// Victory celebration animation
export const VictoryAnimation: React.FC<{ show: boolean; mode: string }> = ({ show, mode }) => {
  const getVictoryIcon = () => {
    switch(mode) {
      case 'ranked': return Crown;
      case 'tournament': return Trophy;
      case 'training': return Target;
      default: return Star;
    }
  };

  const VictoryIcon = getVictoryIcon();

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Background explosion effect */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-yellow-400/20 to-orange-500/20 rounded-full"
            initial={{ scale: 0 }}
            animate={{ scale: 3 }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
          
          {/* Main victory text */}
          <motion.div
            className="text-center"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, ease: "backOut" }}
          >
            <motion.div
              className="mb-4"
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 0.5, repeat: 3 }}
            >
              <VictoryIcon className="w-24 h-24 text-yellow-400 mx-auto drop-shadow-lg" />
            </motion.div>
            <motion.h1
              className="text-6xl font-black text-white mb-2"
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              style={{
                textShadow: '2px 2px 4px rgba(0,0,0,0.5), 0 0 20px rgba(255,255,0,0.3)'
              }}
            >
              MENANG!
            </motion.h1>
            <motion.p
              className="text-2xl text-yellow-200 font-bold"
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              Luar Biasa!
            </motion.p>
          </motion.div>

          {/* Sparkle effects */}
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute"
              initial={{ 
                x: '50vw', 
                y: '50vh', 
                scale: 0,
                rotate: i * 30 
              }}
              animate={{
                x: `${50 + Math.cos(i * 30 * Math.PI / 180) * 30}vw`,
                y: `${50 + Math.sin(i * 30 * Math.PI / 180) * 30}vh`,
                scale: [0, 1, 0],
                rotate: i * 30 + 360
              }}
              transition={{ 
                duration: 1.5, 
                delay: 0.3 + i * 0.1,
                ease: "easeOut" 
              }}
            >
              <Sparkles className="w-8 h-8 text-yellow-400" />
            </motion.div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Card flip animation for domino tiles
export const DominoCardFlip: React.FC<{ 
  children: React.ReactNode; 
  isFlipped: boolean;
  delay?: number;
}> = ({ children, isFlipped, delay = 0 }) => {
  return (
    <motion.div
      className="relative preserve-3d"
      initial={{ rotateY: 0 }}
      animate={{ rotateY: isFlipped ? 180 : 0 }}
      transition={{ duration: 0.6, delay, ease: "easeInOut" }}
      style={{ transformStyle: 'preserve-3d' }}
    >
      {children}
    </motion.div>
  );
};

// Bouncing entrance animation for game elements
export const BounceInAnimation: React.FC<{ 
  children: React.ReactNode; 
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right';
}> = ({ children, delay = 0, direction = 'up' }) => {
  const getInitialPosition = () => {
    switch(direction) {
      case 'up': return { y: -100 };
      case 'down': return { y: 100 };
      case 'left': return { x: -100 };
      case 'right': return { x: 100 };
      default: return { y: -100 };
    }
  };

  return (
    <motion.div
      initial={{ ...getInitialPosition(), opacity: 0, scale: 0.5 }}
      animate={{ x: 0, y: 0, opacity: 1, scale: 1 }}
      transition={{ 
        duration: 0.8, 
        delay,
        type: "spring",
        stiffness: 200,
        damping: 10
      }}
    >
      {children}
    </motion.div>
  );
};

// Pulse animation for important elements
export const PulseAnimation: React.FC<{ 
  children: React.ReactNode;
  intensity?: 'low' | 'medium' | 'high';
}> = ({ children, intensity = 'medium' }) => {
  const getScale = () => {
    switch(intensity) {
      case 'low': return [1, 1.05];
      case 'medium': return [1, 1.1];
      case 'high': return [1, 1.2];
      default: return [1, 1.1];
    }
  };

  return (
    <motion.div
      animate={{ scale: getScale() }}
      transition={{
        duration: 1,
        repeat: Infinity,
        repeatType: "reverse",
        ease: "easeInOut"
      }}
    >
      {children}
    </motion.div>
  );
};

// Gem scatter animation for premium rewards
export const GemScatterAnimation: React.FC<{ show: boolean; count: number }> = ({ show, count }) => {
  const [gems] = useState(() => 
    Array.from({ length: Math.min(count, 20) }, (_, i) => ({
      id: i,
      delay: Math.random() * 1.5,
      x: 50 + (Math.random() - 0.5) * 60,
      y: 50 + (Math.random() - 0.5) * 40,
      rotation: Math.random() * 360,
      color: ['purple', 'pink', 'blue', 'cyan'][Math.floor(Math.random() * 4)]
    }))
  );

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 pointer-events-none z-40">
          {gems.map((gem) => (
            <motion.div
              key={gem.id}
              className="absolute"
              initial={{ 
                x: '50vw', 
                y: '50vh', 
                scale: 0, 
                rotate: 0,
                opacity: 0 
              }}
              animate={{ 
                x: `${gem.x}vw`, 
                y: `${gem.y}vh`, 
                scale: [0, 1.5, 1], 
                rotate: gem.rotation,
                opacity: [0, 1, 0.7, 0]
              }}
              transition={{ 
                duration: 2, 
                delay: gem.delay,
                ease: "easeOut" 
              }}
            >
              <div className={`w-6 h-6 rounded-sm bg-gradient-to-br from-${gem.color}-400 to-${gem.color}-600 flex items-center justify-center shadow-lg transform rotate-45`}>
                <Gem className="w-4 h-4 text-white" />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </AnimatePresence>
  );
};

// Screen shake effect for dramatic moments
export const ScreenShakeAnimation: React.FC<{ 
  children: React.ReactNode;
  trigger: boolean;
  intensity?: 'light' | 'medium' | 'heavy';
}> = ({ children, trigger, intensity = 'medium' }) => {
  const getShakeAmount = () => {
    switch(intensity) {
      case 'light': return 2;
      case 'medium': return 5;
      case 'heavy': return 10;
      default: return 5;
    }
  };

  const shakeAmount = getShakeAmount();

  return (
    <motion.div
      animate={trigger ? {
        x: [-shakeAmount, shakeAmount, -shakeAmount, shakeAmount, 0],
        y: [-shakeAmount/2, shakeAmount/2, -shakeAmount/2, shakeAmount/2, 0]
      } : {}}
      transition={{ duration: 0.5, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
};

// Combo multiplier animation
export const ComboAnimation: React.FC<{ 
  show: boolean; 
  multiplier: number;
  onComplete?: () => void;
}> = ({ show, multiplier, onComplete }) => {
  useEffect(() => {
    if (show && onComplete) {
      const timer = setTimeout(onComplete, 2000);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed top-1/3 left-1/2 transform -translate-x-1/2 z-50 pointer-events-none"
          initial={{ scale: 0, y: 50, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0, y: -50, opacity: 0 }}
          transition={{ duration: 0.5, ease: "backOut" }}
        >
          <motion.div
            className="text-center"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 0.3, repeat: 2 }}
          >
            <div className="text-6xl font-black text-yellow-400 mb-2" 
                 style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}>
              {multiplier}x
            </div>
            <div className="text-2xl font-bold text-white"
                 style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.8)' }}>
              COMBO!
            </div>
          </motion.div>
          
          {/* Explosion effect */}
          <motion.div
            className="absolute inset-0 rounded-full bg-yellow-400/20"
            initial={{ scale: 0 }}
            animate={{ scale: 3, opacity: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};