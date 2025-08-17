import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import UnityButton from './UnityButton';
import SpinWheelModal from './SpinWheelModal';
// import BatikDominoWithDots from '../domino/BatikDominoWithDots';
import { usePlayerData } from '../../lib/stores/usePlayerData';

interface LoadingScreenProps {
  onComplete: () => void;
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [showLogin, setShowLogin] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('');
  const [showSpinWheel, setShowSpinWheel] = useState(false);
  const { updateXP, updateCoins, updateGems } = usePlayerData();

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
        backgroundImage: 'url(/images/tropical-bg.svg)',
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
      
      {/* Professional subtle overlay */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(circle at 30% 70%, rgba(0,0,0,0.3) 0%, transparent 50%), radial-gradient(circle at 70% 30%, rgba(0,0,0,0.2) 0%, transparent 60%)'
        }}></div>
      </div>
      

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
            {/* Buletan pijakan kaki agar tidak melayang */}
            <motion.div 
              className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-20 h-6 lg:w-24 lg:h-8 bg-black/20 rounded-full blur-sm"
              animate={{ 
                scaleX: [1, 1.1, 1],
                opacity: [0.3, 0.5, 0.3]
              }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            />
            
            {/* Karakter utama dengan animasi breathing - DIPERBESAR */}
            <motion.img
              src="/images/w2_new.png"
              alt="Domino Player"
              className="w-52 h-64 lg:w-64 lg:h-80 object-contain drop-shadow-2xl relative z-10"
              animate={{ 
                y: [0, -3, 0],
                scale: [1, 1.02, 1]
              }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            />
            
            
            {/* HAPUS - 3 domino coklat dihapus sesuai permintaan */}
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
                <motion.div 
                  className="mb-6"
                  animate={{ 
                    scale: [1, 1.01, 1]
                  }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                >
                  <div className="relative">
                    <img src="/images/new-logo.png" alt="eSDI Logo" className="h-32 lg:h-40 w-auto mx-auto relative z-10" style={{
                      filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.8))'
                    }} />
                    {/* Professional glow effect */}
                    <div className="absolute inset-0 h-32 lg:h-40 w-auto mx-auto blur-xl opacity-30" style={{
                      background: 'radial-gradient(ellipse at center, rgba(255,215,0,0.4) 0%, transparent 70%)'
                    }}></div>
                  </div>
                </motion.div>
                
                <motion.p 
                  className="text-sm lg:text-lg mb-6 lg:mb-8 leading-tight font-medium"
                  style={{
                    color: '#d4d4aa',
                    textShadow: '1px 1px 3px rgba(0,0,0,0.8)'
                  }}
                  animate={{ opacity: [0.9, 1, 0.9] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  Bergabunglah dalam permainan domino terbaik
                </motion.p>
                
                {/* Realistic Google Login Button */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full max-w-xs mx-auto"
                >
                  <button
                    onClick={handleGoogleLogin}
                    className="w-full rounded-lg px-6 py-3 lg:py-4 flex items-center justify-center space-x-3 transition-all duration-200 group relative overflow-hidden"
                    style={{
                      background: 'linear-gradient(145deg, #ffffff 0%, #f8f9fa 50%, #e9ecef 100%)',
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.8), inset 0 -1px 0 rgba(0,0,0,0.1), 0 4px 12px rgba(0,0,0,0.3)',
                      border: '1px solid rgba(0,0,0,0.1)'
                    }}
                  >
                    <svg 
                      className="w-5 h-5 lg:w-6 lg:h-6" 
                      viewBox="0 0 24 24"
                    >
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    <span className="text-gray-700 font-medium text-sm lg:text-base group-hover:text-gray-800">Masuk dengan Google</span>
                  </button>
                  
                  {/* Alternative login options */}
                  <div className="mt-4 text-center">
                    <p className="text-xs lg:text-sm mb-3" style={{
                      color: 'rgba(212, 212, 170, 0.7)',
                      textShadow: '1px 1px 2px rgba(0,0,0,0.8)'
                    }}>atau</p>
                    <button className="w-full rounded-lg px-6 py-3 lg:py-4 text-sm lg:text-base font-medium transition-all duration-200 relative overflow-hidden" style={{
                      background: 'linear-gradient(145deg, #1e3a8a 0%, #3b82f6 50%, #60a5fa 100%)',
                      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -1px 0 rgba(0,0,0,0.2), 0 4px 12px rgba(0,0,0,0.3)',
                      color: '#ffffff',
                      textShadow: '1px 1px 2px rgba(0,0,0,0.5)'
                    }}>
                      Masuk sebagai Tamu
                    </button>
                  </div>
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
                  className="text-xl lg:text-2xl font-bold mb-4 lg:mb-6"
                  style={{
                    color: '#f8f8f8',
                    textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
                  }}
                  animate={{ 
                    opacity: [0.9, 1, 0.9]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  Memuat Game...
                </motion.h2>
                
                {/* Professional progress bar */}
                <div className="w-full h-4 lg:h-6 mb-3 lg:mb-4 rounded-full overflow-hidden relative" style={{
                  background: 'linear-gradient(145deg, #1a1a1a 0%, #2d2d2d 50%, #1a1a1a 100%)',
                  boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.6), inset 0 -1px 2px rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,215,0,0.2)'
                }}>
                  <motion.div 
                    className="h-full rounded-full relative"
                    style={{
                      background: 'linear-gradient(145deg, #b8860b 0%, #daa520 30%, #ffd700 60%, #ffed4a 100%)',
                      boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.3), 0 0 10px rgba(255,215,0,0.4)'
                    }}
                    initial={{ width: "0%" }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                  >
                    {/* Professional shine effect */}
                    <motion.div
                      className="absolute inset-0 rounded-full"
                      style={{
                        background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)'
                      }}
                      animate={{ x: [-100, 300] }}
                      transition={{ 
                        duration: 2, 
                        repeat: Infinity, 
                        ease: "easeInOut",
                        repeatDelay: 1.5
                      }}
                    />
                  </motion.div>
                </div>
                
                {/* Animated loading text and percentage */}
                <motion.div className="space-y-2">
                  <motion.p 
                    className="text-base lg:text-lg font-bold"
                    style={{
                      color: '#ffd700',
                      textShadow: '1px 1px 3px rgba(0,0,0,0.8)'
                    }}
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    key={progress}
                  >
                    {progress}%
                  </motion.p>
                  
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={loadingText}
                      className="text-sm lg:text-base"
                      style={{
                        color: '#e6e6aa',
                        textShadow: '1px 1px 2px rgba(0,0,0,0.8)'
                      }}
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
          
          // Add reward to player profile
          if (reward.type === 'xp') {
            updateXP(reward.amount);
          } else if (reward.type === 'coins') {
            updateCoins(reward.amount);
          } else if (reward.type === 'gems') {
            updateGems(reward.amount);
          } else if (reward.type === 'special') {
            // JACKPOT - add as XP
            updateXP(reward.amount);
          }
          
          setShowSpinWheel(false);
          onComplete();
        }}
      />
    </div>
  );
}