import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface LoadingScreenProps {
  onLoadingComplete: () => void;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onLoadingComplete }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [showText, setShowText] = useState(false);

  // Array gambar karakter animasi
  const characterImages = [
    '/attached_assets/w1_1755226481439.png',
    '/attached_assets/w2_1755226481465.png',
    '/attached_assets/w3_1755226481465.png',
    '/attached_assets/w4_1755226481466.png',
    '/attached_assets/w5_1755226481466.png',
    '/attached_assets/w6_1755226481467.png',
    '/attached_assets/w7_1755226481467.png',
    '/attached_assets/w8_1755226481467.png'
  ];

  const loadingTexts = [
    'Memuat permainan...',
    'Menyiapkan kartu domino...',
    'Menghubungkan ke server...',
    'Memuat profil pemain...',
    'Hampir selesai...'
  ];

  useEffect(() => {
    // Animasi pergantian karakter setiap 800ms
    const characterInterval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % characterImages.length);
    }, 800);

    // Progress loading yang bertahap
    const progressInterval = setInterval(() => {
      setLoadingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setTimeout(() => onLoadingComplete(), 500);
          return 100;
        }
        return prev + Math.random() * 15 + 5; // Progress acak tapi konsisten
      });
    }, 400);

    // Tampilkan teks setelah 1 detik
    setTimeout(() => setShowText(true), 1000);

    return () => {
      clearInterval(characterInterval);
      clearInterval(progressInterval);
    };
  }, [onLoadingComplete, characterImages.length]);

  const currentTextIndex = Math.floor((loadingProgress / 100) * loadingTexts.length);
  const displayText = loadingTexts[Math.min(currentTextIndex, loadingTexts.length - 1)];

  return (
    <div 
      className="fixed inset-0 z-50 flex flex-col items-center justify-center"
      style={{
        background: `
          linear-gradient(135deg, #8B4513 0%, #A0522D 25%, #D2B48C  50%, #DEB887 75%, #F4E4BC 100%),
          radial-gradient(circle at 20% 30%, rgba(139, 69, 19, 0.3) 0%, transparent 50%),
          radial-gradient(circle at 80% 70%, rgba(160, 82, 45, 0.2) 0%, transparent 50%),
          repeating-linear-gradient(45deg, 
            rgba(139, 69, 19, 0.1) 0px, 
            rgba(139, 69, 19, 0.1) 2px, 
            transparent 2px, 
            transparent 12px
          ),
          repeating-linear-gradient(-45deg, 
            rgba(160, 82, 45, 0.1) 0px, 
            rgba(160, 82, 45, 0.1) 1px, 
            transparent 1px, 
            transparent 8px
          )
        `
      }}
    >
      {/* Logo/Judul Utama */}
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
        className="text-center mb-8"
      >
        <h1 className="text-6xl font-black text-white drop-shadow-2xl mb-2"
            style={{ 
              textShadow: '4px 4px 8px rgba(0,0,0,0.8), 0 0 20px rgba(255,215,0,0.5)',
              background: 'linear-gradient(45deg, #FFD700, #FFA500, #FF6347)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
          DOBEL DOMINO
        </h1>
        <p className="text-xl font-bold text-amber-100 drop-shadow-lg">
          Permainan Domino Terbaik Indonesia
        </p>
      </motion.div>

      {/* Karakter Animasi */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="relative mb-8"
      >
        <div className="relative w-64 h-64 mx-auto">
          <AnimatePresence mode="wait">
            <motion.img
              key={currentImageIndex}
              src={characterImages[currentImageIndex]}
              alt="Loading Character"
              className="absolute inset-0 w-full h-full object-contain drop-shadow-2xl"
              initial={{ opacity: 0, scale: 0.8, rotateY: 90 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              exit={{ opacity: 0, scale: 0.8, rotateY: -90 }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
            />
          </AnimatePresence>
          
          {/* Lingkaran berputar di belakang karakter */}
          <motion.div
            className="absolute inset-0 rounded-full border-4 border-dashed border-amber-400"
            animate={{ rotate: 360 }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
            style={{ 
              background: 'radial-gradient(circle, rgba(255,215,0,0.1) 0%, transparent 70%)',
              filter: 'drop-shadow(0 0 20px rgba(255,215,0,0.5))'
            }}
          />
        </div>
      </motion.div>

      {/* Progress Bar */}
      <motion.div
        initial={{ opacity: 0, width: 0 }}
        animate={{ opacity: 1, width: '320px' }}
        transition={{ duration: 1, delay: 0.5 }}
        className="mb-6"
      >
        <div className="w-80 h-3 bg-black/30 rounded-full overflow-hidden border-2 border-amber-600">
          <motion.div
            className="h-full bg-gradient-to-r from-amber-400 via-yellow-500 to-orange-500 rounded-full"
            style={{ width: `${loadingProgress}%` }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          />
        </div>
        
        {/* Percentage */}
        <div className="text-center mt-2">
          <span className="text-lg font-bold text-white drop-shadow-lg">
            {Math.round(loadingProgress)}%
          </span>
        </div>
      </motion.div>

      {/* Loading Text */}
      <AnimatePresence>
        {showText && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <motion.p
              key={displayText}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="text-xl font-semibold text-amber-100 drop-shadow-lg"
            >
              {displayText}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Domino Elements */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-8 h-12 bg-white rounded border-2 border-gray-300"
            style={{
              left: `${10 + i * 12}%`,
              background: 'linear-gradient(145deg, #ffffff, #f0f0f0)',
              boxShadow: '2px 2px 4px rgba(0,0,0,0.2)'
            }}
            animate={{
              y: [-20, -40, -20],
              x: [0, Math.sin(i) * 20, 0],
              rotate: [0, 360]
            }}
            transition={{
              duration: 3 + i * 0.5,
              repeat: Infinity,
              ease: "easeInOut",
              delay: i * 0.2
            }}
          >
            <div className="flex flex-col items-center justify-center h-full">
              <div className="w-2 h-2 bg-black rounded-full mb-1"></div>
              <div className="w-full h-px bg-gray-400 my-1"></div>
              <div className="w-2 h-2 bg-black rounded-full mt-1"></div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Sparkle Effects */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-yellow-400 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              scale: [0, 1, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.3,
              ease: "easeInOut"
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default LoadingScreen;