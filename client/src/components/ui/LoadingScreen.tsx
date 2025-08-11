import { useState, useEffect } from 'react';
import UnityButton from './UnityButton';

interface LoadingScreenProps {
  onComplete: () => void;
}

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [showLogin, setShowLogin] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Show login after a brief delay
    const timer = setTimeout(() => {
      setShowLogin(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const handleGoogleLogin = () => {
    setIsLoading(true);
    
    // Simulate login and loading process
    const loadingSteps = [20, 40, 60, 80, 100];
    let currentStep = 0;
    
    const interval = setInterval(() => {
      if (currentStep < loadingSteps.length) {
        setProgress(loadingSteps[currentStep]);
        currentStep++;
      } else {
        clearInterval(interval);
        setTimeout(() => onComplete(), 500);
      }
    }, 300);
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-hidden"
      style={{
        backgroundImage: 'url(/images/village-background.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Simple overlay */}
      <div className="absolute inset-0 bg-black/20"></div>
      
      {/* Logo di kanan atas */}
      <div className="absolute top-6 right-6 z-10">
        <img 
          src="/images/domino-logo.png"
          alt="Dobel Domino"
          className="w-24 h-24 object-contain drop-shadow-xl"
        />
      </div>

      {/* Main content */}
      <div className="relative h-full flex flex-col items-center justify-center px-6">
        
        {/* Karakter dengan Table Domino */}
        <div 
          className={`transition-all duration-1000 mb-8 ${
            showLogin ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
          }`}
        >
          <div className="relative">
            {/* Karakter utama */}
            <img
              src="/images/female-character.png"
              alt="Domino Player"
              className="w-48 h-60 object-contain drop-shadow-2xl relative z-10"
            />
            
            {/* Table domino coklat di belakang karakter */}
            <div 
              className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-56 h-32 rounded-2xl shadow-2xl z-0"
              style={{
                background: 'linear-gradient(145deg, #8B4513 0%, #A0522D 30%, #CD853F  70%, #8B4513 100%)',
                border: '3px solid #654321',
                boxShadow: '0 8px 32px rgba(0,0,0,0.4), inset 0 2px 8px rgba(255,255,255,0.1)'
              }}
            >
              {/* Wood grain texture effect */}
              <div className="w-full h-full rounded-2xl opacity-30 bg-gradient-to-r from-transparent via-amber-600/20 to-transparent"></div>
            </div>
            
            {/* Domino pieces on table */}
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 flex space-x-1 z-20">
              {[
                { top: 3, bottom: 5 },
                { top: 1, bottom: 6 },
                { top: 4, bottom: 2 }
              ].map((domino, i) => (
                <div
                  key={i}
                  className="w-8 h-12 bg-gradient-to-b from-gray-100 to-white rounded border-2 border-gray-800 shadow-lg flex flex-col"
                  style={{
                    transform: `rotate(${-10 + i * 10}deg) translateY(${i % 2 === 0 ? '2px' : '-2px'})`
                  }}
                >
                  {/* Top half */}
                  <div className="flex-1 flex items-center justify-center">
                    <div className="flex flex-wrap gap-px max-w-4">
                      {[...Array(domino.top)].map((_, j) => (
                        <div key={j} className="w-1 h-1 bg-gray-800 rounded-full"></div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Divider */}
                  <div className="h-px bg-gray-800"></div>
                  
                  {/* Bottom half */}
                  <div className="flex-1 flex items-center justify-center">
                    <div className="flex flex-wrap gap-px max-w-4">
                      {[...Array(domino.bottom)].map((_, j) => (
                        <div key={j} className="w-1 h-1 bg-gray-800 rounded-full"></div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Login atau Loading */}
        {!isLoading ? (
          <div 
            className={`text-center transition-all duration-1000 ${
              showLogin ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
            }`}
          >
            <h1 className="text-4xl font-bold text-white mb-2 drop-shadow-lg">
              DOMINO CHAMPION
            </h1>
            <p className="text-lg text-amber-200 mb-8 drop-shadow-md">
              Selamat datang dan megang table domino warna coklat dan megang domino game
            </p>
            
            {/* Google Login Button */}
            <UnityButton
              onClick={handleGoogleLogin}
              variant="primary"
              size="lg"
              className="flex items-center space-x-3 px-8 py-4"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span>Masuk dengan Google</span>
            </UnityButton>
          </div>
        ) : (
          <div className="text-center w-full max-w-md">
            <h2 className="text-2xl font-bold text-white mb-6 drop-shadow-lg">
              Memuat Game...
            </h2>
            
            {/* Simple progress bar */}
            <div className="w-full bg-black/40 rounded-full h-6 mb-4 border-2 border-amber-600/50">
              <div 
                className="h-full bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full transition-all duration-300 relative overflow-hidden"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
              </div>
            </div>
            
            <p className="text-amber-200 text-lg">{progress}%</p>
          </div>
        )}
      </div>
    </div>
  );
}