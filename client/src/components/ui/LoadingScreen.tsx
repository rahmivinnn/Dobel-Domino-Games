import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import UnityButton from './UnityButton';
import SpinWheelModal from './SpinWheelModal';

interface LoadingScreenProps {
  onComplete: () => void;
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [showLogin, setShowLogin] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [showSpinWheel, setShowSpinWheel] = useState(false);

  useEffect(() => {
    // Show login after a brief delay
    const timer = setTimeout(() => {
      setShowLogin(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const handleGoogleLogin = () => {
    setIsLoading(true);
    
    // Simulate login and loading process with texts
    const loadingSteps = [
      { progress: 20, text: 'Memuat aset game...' },
      { progress: 40, text: 'Menyiapkan table domino...' },
      { progress: 60, text: 'Mengacak kartu domino...' },
      { progress: 80, text: 'Menghubungkan ke server...' },
      { progress: 100, text: 'Siap bermain!' }
    ];
    
    let currentStep = 0;
    
    const interval = setInterval(() => {
      if (currentStep < loadingSteps.length) {
        const step = loadingSteps[currentStep];
        setProgress(step.progress);
        setLoadingText(step.text);
        currentStep++;
      } else {
        clearInterval(interval);
        // Show spin wheel after loading completes
        setTimeout(() => {
          setIsLoading(false);
          setShowSpinWheel(true);
        }, 800);
      }
    }, 600);
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-hidden"
      style={{
        backgroundImage: 'url(/images/village-background.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        minHeight: '100vh',
        minWidth: '100vw'
      }}
    >
      {/* Animated overlay with subtle movement */}
      <motion.div 
        className="absolute inset-0 bg-gradient-to-br from-black/10 via-transparent to-black/20"
        animate={{
          background: [
            'linear-gradient(45deg, rgba(0,0,0,0.1) 0%, transparent 50%, rgba(0,0,0,0.2) 100%)',
            'linear-gradient(135deg, rgba(0,0,0,0.2) 0%, transparent 50%, rgba(0,0,0,0.1) 100%)',
            'linear-gradient(45deg, rgba(0,0,0,0.1) 0%, transparent 50%, rgba(0,0,0,0.2) 100%)'
          ]
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />
      
      {/* Floating particles for ambiance */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-yellow-400/60 rounded-full"
            initial={{ 
              x: Math.random() * window.innerWidth,
              y: window.innerHeight + 50,
              scale: 0
            }}
            animate={{ 
              y: -50,
              x: Math.random() * window.innerWidth,
              scale: [0, 1, 0],
              opacity: [0, 0.8, 0]
            }}
            transition={{
              duration: 6 + Math.random() * 4,
              repeat: Infinity,
              delay: Math.random() * 3,
              ease: "easeOut"
            }}
          />
        ))}
      </div>
      
      {/* Animated Logo di kanan atas */}
      <motion.div 
        className="absolute top-4 right-4 z-10 lg:top-6 lg:right-6"
        initial={{ scale: 0, rotate: -180, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.3, type: "spring" }}
      >
        <img 
          src="/images/domino-logo.png"
          alt="Dobel Domino"
          className="w-20 h-20 lg:w-24 lg:h-24 object-contain drop-shadow-xl"
        />
      </motion.div>

      {/* Main content - Optimized for landscape mobile */}
      <div className="relative h-full flex items-center justify-between px-4 lg:px-8 py-4">
        
        {/* Left side - Character dengan Table Domino */}
        <motion.div 
          className="flex-1 flex justify-center lg:justify-start"
          initial={{ x: -100, opacity: 0 }}
          animate={{ 
            x: showLogin ? 0 : -100, 
            opacity: showLogin ? 1 : 0 
          }}
          transition={{ duration: 1.2, delay: 0.5, type: "spring", stiffness: 100 }}
        >
          <div className="relative">
            {/* Karakter utama dengan animasi breathing */}
            <motion.img
              src="/images/female-character.png"
              alt="Domino Player"
              className="w-36 h-44 lg:w-48 lg:h-60 object-contain drop-shadow-2xl relative z-10"
              animate={{ 
                y: [0, -3, 0],
                scale: [1, 1.02, 1]
              }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            />
            
            {/* Table domino coklat dengan animated wood grain */}
            <motion.div 
              className="absolute -bottom-2 lg:-bottom-4 left-1/2 transform -translate-x-1/2 w-44 h-24 lg:w-56 lg:h-32 rounded-2xl shadow-2xl z-0"
              style={{
                background: 'linear-gradient(145deg, #8B4513 0%, #A0522D 30%, #CD853F 70%, #8B4513 100%)',
                border: '3px solid #654321',
                boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 2px 8px rgba(255,255,255,0.1)'
              }}
              animate={{ 
                boxShadow: [
                  '0 8px 32px rgba(0,0,0,0.4), inset 0 2px 8px rgba(255,255,255,0.1)',
                  '0 12px 36px rgba(0,0,0,0.5), inset 0 3px 12px rgba(255,255,255,0.15)',
                  '0 8px 32px rgba(0,0,0,0.4), inset 0 2px 8px rgba(255,255,255,0.1)'
                ]
              }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              {/* Animated wood grain texture */}
              <motion.div 
                className="w-full h-full rounded-2xl opacity-30"
                animate={{
                  background: [
                    'linear-gradient(90deg, transparent 0%, rgba(205, 133, 63, 0.2) 50%, transparent 100%)',
                    'linear-gradient(90deg, transparent 0%, rgba(205, 133, 63, 0.3) 30%, transparent 70%)',
                    'linear-gradient(90deg, transparent 0%, rgba(205, 133, 63, 0.2) 50%, transparent 100%)'
                  ]
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
            </motion.div>
            
            {/* Realistic Domino pieces */}
            <div className="absolute -bottom-1 lg:-bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-1 z-20">
              {[
                { top: 3, bottom: 5 },
                { top: 1, bottom: 6 },
                { top: 4, bottom: 2 }
              ].map((domino, i) => (
                <motion.div
                  key={i}
                  className="w-6 h-9 lg:w-8 lg:h-12 rounded border-2 border-gray-700 shadow-lg flex flex-col relative overflow-hidden"
                  style={{
                    background: 'linear-gradient(145deg, #F8F9FA 0%, #E9ECEF 50%, #DEE2E6 100%)',
                    boxShadow: '0 4px 8px rgba(0,0,0,0.3), inset 0 1px 2px rgba(255,255,255,0.8)'
                  }}
                  initial={{ 
                    rotate: -10 + i * 10,
                    y: i % 2 === 0 ? 2 : -2,
                    scale: 0
                  }}
                  animate={{ 
                    rotate: [-10 + i * 10, -8 + i * 8, -10 + i * 10],
                    y: i % 2 === 0 ? [2, 0, 2] : [-2, -4, -2],
                    scale: 1
                  }}
                  transition={{ 
                    duration: 2 + i * 0.3, 
                    repeat: Infinity, 
                    ease: "easeInOut",
                    delay: showLogin ? 0.8 + i * 0.2 : 0
                  }}
                >
                  {/* Bone texture overlay */}
                  <div 
                    className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='3' cy='3' r='1'/%3E%3Ccircle cx='17' cy='17' r='1'/%3E%3C/g%3E%3C/svg%3E")`
                    }}
                  ></div>
                  
                  {/* Top half */}
                  <div className="flex-1 flex items-center justify-center relative">
                    <div className="flex flex-wrap gap-px max-w-3 lg:max-w-4">
                      {[...Array(domino.top)].map((_, j) => (
                        <div 
                          key={j} 
                          className="w-0.5 h-0.5 lg:w-1 lg:h-1 rounded-full relative"
                          style={{
                            background: 'radial-gradient(circle, #2D3748 0%, #1A202C 100%)',
                            boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.5), 0 1px 1px rgba(255,255,255,0.3)'
                          }}
                        />
                      ))}
                    </div>
                  </div>
                  
                  {/* Divider */}
                  <div className="h-px bg-gray-700 mx-1"></div>
                  
                  {/* Bottom half */}
                  <div className="flex-1 flex items-center justify-center relative">
                    <div className="flex flex-wrap gap-px max-w-3 lg:max-w-4">
                      {[...Array(domino.bottom)].map((_, j) => (
                        <div 
                          key={j} 
                          className="w-0.5 h-0.5 lg:w-1 lg:h-1 rounded-full relative"
                          style={{
                            background: 'radial-gradient(circle, #2D3748 0%, #1A202C 100%)',
                            boxShadow: 'inset 0 1px 1px rgba(0,0,0,0.5), 0 1px 1px rgba(255,255,255,0.3)'
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Right side - Login atau Loading */}
        <motion.div 
          className="flex-1 flex justify-center lg:justify-end"
          initial={{ x: 100, opacity: 0 }}
          animate={{ 
            x: showLogin ? 0 : 100, 
            opacity: showLogin ? 1 : 0 
          }}
          transition={{ duration: 1.2, delay: 0.8, type: "spring", stiffness: 100 }}
        >
          <AnimatePresence mode="wait">
            {!isLoading ? (
              <motion.div 
                key="login"
                className="text-center max-w-sm"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                <motion.h1 
                  className="text-2xl lg:text-4xl font-bold text-white mb-2 drop-shadow-lg"
                  animate={{ 
                    textShadow: [
                      '0 4px 8px rgba(0,0,0,0.7)',
                      '0 6px 12px rgba(0,0,0,0.8)',
                      '0 4px 8px rgba(0,0,0,0.7)'
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  DOBEL DOMINO
                </motion.h1>
                
                <motion.p 
                  className="text-sm lg:text-lg text-amber-200 mb-6 lg:mb-8 drop-shadow-md leading-tight"
                  animate={{ opacity: [0.8, 1, 0.8] }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                >
                  Selamat datang dan megang table domino warna coklat dan megang domino game
                </motion.p>
                
                {/* Animated Google Login Button */}
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  animate={{ y: [0, -2, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <UnityButton
                    onClick={handleGoogleLogin}
                    variant="primary"
                    size="lg"
                    className="flex items-center space-x-3 px-6 py-3 lg:px-8 lg:py-4 text-sm lg:text-base"
                  >
                    <svg 
                      className="w-5 h-5 lg:w-6 lg:h-6" 
                      viewBox="0 0 24 24"
                    >
                      <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    <span>Masuk dengan Google</span>
                  </UnityButton>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div 
                key="loading"
                className="text-center w-full max-w-sm"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <motion.h2 
                  className="text-xl lg:text-2xl font-bold text-white mb-4 lg:mb-6 drop-shadow-lg"
                  animate={{ 
                    opacity: [0.7, 1, 0.7],
                    scale: [1, 1.02, 1]
                  }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  Memuat Game...
                </motion.h2>
                
                {/* Animated progress bar */}
                <div className="w-full bg-black/40 rounded-full h-4 lg:h-6 mb-3 lg:mb-4 border-2 border-amber-600/50 overflow-hidden">
                  <motion.div 
                    className="h-full bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 rounded-full relative"
                    initial={{ width: "0%" }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  >
                    {/* Animated shine effect */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                      animate={{ x: [-100, 300] }}
                      transition={{ 
                        duration: 1.5, 
                        repeat: Infinity, 
                        ease: "easeInOut",
                        repeatDelay: 1
                      }}
                    />
                  </motion.div>
                </div>
                
                {/* Animated loading text and percentage */}
                <motion.div className="space-y-2">
                  <motion.p 
                    className="text-amber-200 text-base lg:text-lg font-bold"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    key={progress}
                  >
                    {progress}%
                  </motion.p>
                  
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={loadingText}
                      className="text-amber-300/80 text-sm lg:text-base"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                    >
                      {loadingText}
                    </motion.p>
                  </AnimatePresence>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Spin Wheel Modal - Shows after login */}
      <SpinWheelModal
        isOpen={showSpinWheel}
        onClose={() => {
          setShowSpinWheel(false);
          onComplete();
        }}
        onComplete={(reward) => {
          console.log("Welcome spin reward:", reward);
          setShowSpinWheel(false);
          onComplete();
        }}
      />
    </div>
  );
}