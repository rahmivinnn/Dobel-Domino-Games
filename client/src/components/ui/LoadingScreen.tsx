import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface LoadingScreenProps {
  onComplete: () => void;
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [currentTip, setCurrentTip] = useState(0);
  const [showLogo, setShowLogo] = useState(false);

  const tips = [
    "🎯 Cocokkan ubin domino untuk memenangkan permainan!",
    "💎 Dapatkan gems dan koin dengan memenangkan pertandingan",
    "🏆 Mainkan mode ranked untuk naik peringkat",
    "⚡ Berpikir cepat menghasilkan poin bonus",
    "🎮 Berlatih di mode casual dulu",
    "🌟 Hadiah harian menunggumu!"
  ];

  useEffect(() => {
    setShowLogo(true);
    
    // Simulate loading with realistic progress
    const loadingSteps = [
      { delay: 500, progress: 15, text: "Memuat aset game..." },
      { delay: 800, progress: 30, text: "Menginisialisasi game engine..." },
      { delay: 1000, progress: 45, text: "Memuat ubin domino..." },
      { delay: 1200, progress: 60, text: "Menyiapkan multiplayer..." },
      { delay: 1400, progress: 75, text: "Memuat data pemain..." },
      { delay: 1600, progress: 90, text: "Finalisasi..." },
      { delay: 1800, progress: 100, text: "Siap bermain!" }
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < loadingSteps.length) {
        const step = loadingSteps[currentStep];
        setTimeout(() => {
          setProgress(step.progress);
        }, step.delay);
        currentStep++;
      } else {
        clearInterval(interval);
        setTimeout(() => onComplete(), 1000);
      }
    }, 200);

    // Cycle through tips
    const tipInterval = setInterval(() => {
      setCurrentTip((prev) => (prev + 1) % tips.length);
    }, 2000);

    return () => {
      clearInterval(interval);
      clearInterval(tipInterval);
    };
  }, [onComplete]);

  return (
    <div 
      className="fixed inset-0 z-50 overflow-hidden"
      style={{
        backgroundImage: `
          linear-gradient(135deg, rgba(59, 130, 246, 0.8) 0%, rgba(34, 197, 94, 0.8) 50%, rgba(239, 68, 68, 0.8) 100%),
          url(/images/village-background.png)
        `,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Animated background overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/60 via-green-900/60 to-orange-900/60 animate-pulse"></div>
      
      {/* Floating particles effect */}
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-yellow-400 rounded-full opacity-70"
            initial={{ 
              x: Math.random() * window.innerWidth,
              y: window.innerHeight + 50,
              scale: 0
            }}
            animate={{ 
              y: -50,
              scale: [0, 1, 0],
              opacity: [0, 1, 0]
            }}
            transition={{
              duration: 4 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2
            }}
          />
        ))}
      </div>

      {/* Main content */}
      <div className="relative h-full flex flex-col items-center justify-center px-4 py-8">
        
        {/* Logo section */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ 
            scale: showLogo ? 1 : 0,
            rotate: showLogo ? 0 : -180
          }}
          transition={{ 
            duration: 1.2,
            type: "spring",
            stiffness: 100
          }}
          className="mb-6"
        >
          <div className="relative">
            {/* Glow effect behind logo */}
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-400/50 via-orange-500/50 to-red-500/50 rounded-full blur-3xl scale-150 animate-pulse"></div>
            
            {/* Logo container */}
            <div className="relative bg-gradient-to-br from-amber-300 via-yellow-400 to-orange-500 p-6 rounded-3xl shadow-2xl border-4 border-white/30">
              <img 
                src="/images/logo.png"
                alt="Dobel Domino Logo"
                className="w-40 h-40 object-contain drop-shadow-2xl"
                style={{ filter: 'drop-shadow(0 15px 30px rgba(0,0,0,0.7))' }}
              />
            </div>

            {/* Rotating ring around logo */}
            <motion.div
              className="absolute inset-0 border-4 border-gradient-to-r from-cyan-400 via-green-500 to-orange-600 rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            />
          </div>
        </motion.div>

        {/* Game title */}
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl md:text-6xl font-black text-white mb-4 tracking-wider">
            <span className="bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 bg-clip-text text-transparent drop-shadow-2xl">
              DOBEL DOMINO
            </span>
          </h1>
          <p className="text-lg md:text-2xl text-cyan-200 font-bold drop-shadow-lg">
            Pengalaman Domino Terbaik
          </p>
        </motion.div>

        {/* Loading progress bar */}
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: "100%", opacity: 1 }}
          transition={{ delay: 1, duration: 0.5 }}
          className="w-full max-w-lg mb-6"
        >
          <div className="relative">
            {/* Progress bar background */}
            <div className="h-6 bg-black/50 rounded-full border-2 border-white/30 overflow-hidden backdrop-blur-sm">
              {/* Progress fill */}
              <motion.div
                className="h-full bg-gradient-to-r from-cyan-400 via-green-500 to-orange-600 relative overflow-hidden"
                initial={{ width: "0%" }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                {/* Animated shine effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                  animate={{ x: [-100, 400] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                />
              </motion.div>
            </div>
            
            {/* Progress percentage */}
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
              <span className="text-white font-black text-lg drop-shadow-lg">
                {progress}%
              </span>
            </div>
          </div>
        </motion.div>

        {/* Loading tips */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.5 }}
          className="text-center mb-4"
        >
          <div className="bg-black/40 backdrop-blur-md rounded-2xl px-8 py-4 border-2 border-white/20">
            <motion.p
              key={currentTip}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="text-yellow-200 text-lg md:text-xl font-bold drop-shadow-lg"
            >
              {tips[currentTip]}
            </motion.p>
          </div>
        </motion.div>

        {/* Interactive elements - Smaller for mobile */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 2, duration: 0.5 }}
          className="flex space-x-2 md:space-x-4 mb-4"
        >
          {[...Array(4)].map((_, i) => (
            <motion.div
              key={i}
              className="w-12 h-16 md:w-16 md:h-20 bg-gradient-to-br from-white via-gray-100 to-gray-200 rounded-lg border-2 border-amber-400 shadow-xl flex flex-col items-center justify-center"
              animate={{
                rotateY: [0, 360],
                scale: [1, 1.1, 1]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                delay: i * 0.2,
                ease: "easeInOut"
              }}
            >
              <div className="w-2 h-2 md:w-3 md:h-3 bg-gray-800 rounded-full mb-1"></div>
              <div className="w-6 h-0.5 md:w-8 bg-amber-500 mb-1"></div>
              <div className="flex space-x-1">
                <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-gray-800 rounded-full"></div>
                <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-gray-800 rounded-full"></div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Version info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2.5 }}
          className="absolute bottom-8 right-8"
        >
          <div className="bg-black/40 backdrop-blur-sm rounded-lg px-4 py-2 border border-white/20">
            <p className="text-white/70 text-sm font-mono">
              Versi 1.0.0 | Unity Engine Style
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}