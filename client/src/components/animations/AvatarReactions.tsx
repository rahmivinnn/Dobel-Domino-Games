import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface AvatarReactionProps {
  playerId: string;
  position: 'top' | 'left' | 'right' | 'bottom';
  trigger?: string;
}

const AvatarReaction: React.FC<AvatarReactionProps> = ({ playerId, position, trigger }) => {
  const [currentReaction, setCurrentReaction] = useState<string | null>(null);
  const [showReaction, setShowReaction] = useState(false);

  // Higgs Domino style reactions
  const reactions = [
    { emoji: '😄', text: 'Nice!', color: 'text-yellow-400' },
    { emoji: '😎', text: 'Cool!', color: 'text-blue-400' },
    { emoji: '🤔', text: 'Hmm...', color: 'text-purple-400' },
    { emoji: '😅', text: 'Oops!', color: 'text-orange-400' },
    { emoji: '🎉', text: 'Yeah!', color: 'text-green-400' },
    { emoji: '😤', text: 'Argh!', color: 'text-red-400' },
    { emoji: '👍', text: 'Good!', color: 'text-emerald-400' },
    { emoji: '🔥', text: 'Fire!', color: 'text-orange-500' }
  ];

  // Random reaction trigger
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.85) { // 15% chance every 3 seconds
        const randomReaction = reactions[Math.floor(Math.random() * reactions.length)];
        setCurrentReaction(randomReaction.emoji);
        setShowReaction(true);
        
        setTimeout(() => {
          setShowReaction(false);
          setCurrentReaction(null);
        }, 2500);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  // Reaction triggered by game events
  useEffect(() => {
    if (trigger) {
      let reactionIndex = 0;
      if (trigger.includes('win')) reactionIndex = 4; // 🎉
      else if (trigger.includes('lose')) reactionIndex = 5; // 😤
      else if (trigger.includes('good')) reactionIndex = 6; // 👍
      else if (trigger.includes('fire')) reactionIndex = 7; // 🔥
      else reactionIndex = Math.floor(Math.random() * reactions.length);
      
      const reaction = reactions[reactionIndex];
      setCurrentReaction(reaction.emoji);
      setShowReaction(true);
      
      setTimeout(() => {
        setShowReaction(false);
        setCurrentReaction(null);
      }, 2500);
    }
  }, [trigger]);

  // Position-based animation variants
  const getPositionVariants = () => {
    switch (position) {
      case 'top':
        return {
          initial: { y: -20, opacity: 0, scale: 0.5 },
          animate: { y: -35, opacity: 1, scale: 1 },
          exit: { y: -50, opacity: 0, scale: 0.5 }
        };
      case 'left':
        return {
          initial: { x: -20, opacity: 0, scale: 0.5 },
          animate: { x: -35, opacity: 1, scale: 1 },
          exit: { x: -50, opacity: 0, scale: 0.5 }
        };
      case 'right':
        return {
          initial: { x: 20, opacity: 0, scale: 0.5 },
          animate: { x: 35, opacity: 1, scale: 1 },
          exit: { x: 50, opacity: 0, scale: 0.5 }
        };
      default: // bottom
        return {
          initial: { y: 20, opacity: 0, scale: 0.5 },
          animate: { y: 35, opacity: 1, scale: 1 },
          exit: { y: 50, opacity: 0, scale: 0.5 }
        };
    }
  };

  const variants = getPositionVariants();

  return (
    <div className="absolute inset-0 pointer-events-none">
      <AnimatePresence>
        {showReaction && currentReaction && (
          <motion.div
            initial={variants.initial}
            animate={variants.animate}
            exit={variants.exit}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 20,
              duration: 0.6
            }}
            className="absolute inset-0 flex items-center justify-center z-10"
          >
            <div className="relative">
              {/* Reaction bubble background */}
              <div className="bg-black/80 backdrop-blur-sm rounded-full px-3 py-2 border border-white/20 shadow-lg">
                <div className="flex items-center gap-1">
                  <span className="text-xl">{currentReaction}</span>
                </div>
              </div>
              
              {/* Floating sparkles around reaction */}
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-yellow-400 rounded-full animate-bounce opacity-60"></div>
              <div className="absolute -bottom-1 -left-1 w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce opacity-60" style={{ animationDelay: '0.2s' }}></div>
              <div className="absolute top-0 -left-2 w-1 h-1 bg-green-400 rounded-full animate-bounce opacity-60" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AvatarReaction;