import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, Star, Trophy, Sparkles, Coins, Gem } from 'lucide-react';

// Simple floating particles
export const SimpleFloatingParticles: React.FC = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 15 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-yellow-400/40 rounded-full"
          initial={{ x: Math.random() * window.innerWidth, y: window.innerHeight + 10 }}
          animate={{
            y: -10,
            x: Math.random() * window.innerWidth,
          }}
          transition={{
            duration: 8 + Math.random() * 4,
            repeat: Infinity,
            ease: "linear"
          }}
        />
      ))}
    </div>
  );
};

// Victory screen with celebration
export const SimpleVictoryAnimation: React.FC<{ show: boolean; onComplete?: () => void }> = ({ show, onComplete }) => {
  useEffect(() => {
    if (show && onComplete) {
      const timer = setTimeout(onComplete, 3000);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="text-center"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", duration: 0.8 }}
          >
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 0.5, repeat: 4 }}
            >
              <Crown className="w-32 h-32 text-yellow-400 mx-auto mb-4" />
            </motion.div>
            <motion.h1
              className="text-6xl font-black text-white mb-4"
              style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}
              initial={{ y: 50 }}
              animate={{ y: 0 }}
              transition={{ delay: 0.3 }}
            >
              MENANG!
            </motion.h1>
            <motion.p
              className="text-2xl text-yellow-200 font-bold"
              initial={{ y: 30 }}
              animate={{ y: 0 }}
              transition={{ delay: 0.5 }}
            >
              Luar Biasa!
            </motion.p>
          </motion.div>
          
          {/* Sparkles around */}
          {Array.from({ length: 8 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute"
              initial={{ scale: 0, x: '50vw', y: '50vh' }}
              animate={{
                scale: [0, 1, 0],
                x: `${50 + Math.cos(i * 45 * Math.PI / 180) * 25}vw`,
                y: `${50 + Math.sin(i * 45 * Math.PI / 180) * 25}vh`,
              }}
              transition={{ duration: 2, delay: 0.5 + i * 0.1 }}
            >
              <Sparkles className="w-6 h-6 text-yellow-400" />
            </motion.div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Simple coin drop animation
export const SimpleCoinAnimation: React.FC<{ show: boolean; amount: number }> = ({ show, amount }) => {
  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 pointer-events-none z-40">
          {Array.from({ length: Math.min(amount / 20, 15) }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute"
              initial={{ x: `${Math.random() * 100}vw`, y: '-10vh' }}
              animate={{ y: '110vh' }}
              transition={{ duration: 3 + Math.random(), delay: Math.random() * 2 }}
            >
              <div className="w-6 h-6 rounded-full bg-yellow-400 flex items-center justify-center">
                <Coins className="w-4 h-4 text-white" />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </AnimatePresence>
  );
};

// Card bounce effect
export const SimpleCardBounce: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => {
  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", delay, stiffness: 200 }}
    >
      {children}
    </motion.div>
  );
};

// Screen shake for dramatic moments
export const SimpleScreenShake: React.FC<{ children: React.ReactNode; trigger: boolean }> = ({ children, trigger }) => {
  return (
    <motion.div
      animate={trigger ? {
        x: [-3, 3, -3, 3, 0],
        y: [-2, 2, -2, 2, 0]
      } : {}}
      transition={{ duration: 0.4 }}
    >
      {children}
    </motion.div>
  );
};

// Simple combo multiplier
export const SimpleComboAnimation: React.FC<{ show: boolean; multiplier: number }> = ({ show, multiplier }) => {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed top-1/3 left-1/2 transform -translate-x-1/2 z-50 text-center"
          initial={{ scale: 0, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0, y: -50 }}
          transition={{ type: "spring" }}
        >
          <div className="text-5xl font-black text-yellow-400 mb-2" 
               style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8)' }}>
            {multiplier}x
          </div>
          <div className="text-xl font-bold text-white"
               style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.8)' }}>
            COMBO!
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};