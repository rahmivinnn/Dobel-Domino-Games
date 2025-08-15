import React from 'react';

interface LoadingScreenProps {
  mode: 'casual' | 'ranked' | 'tournament' | 'training';
  loadingText: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ mode, loadingText }) => {
  return (
    <div className="w-full h-screen relative overflow-hidden"
         style={{
           background: 'linear-gradient(135deg, #1a5f3f 0%, #0d4f37 25%, #1a5f3f 50%, #0d4f37 75%, #1a5f3f 100%)',
           backgroundSize: '400% 400%',
           animation: 'gradientShift 8s ease infinite'
         }}>
      {/* Green table texture overlay */}
      <div className="absolute inset-0 opacity-60"
           style={{
             backgroundImage: `
               repeating-linear-gradient(
                 45deg,
                 rgba(34, 197, 94, 0.1) 0px,
                 rgba(34, 197, 94, 0.1) 2px,
                 transparent 2px,
                 transparent 20px
               ),
               repeating-linear-gradient(
                 -45deg,
                 rgba(22, 163, 74, 0.1) 0px,
                 rgba(22, 163, 74, 0.1) 2px,
                 transparent 2px,
                 transparent 20px
               )
             `
           }}>
      </div>
      
      {/* Subtle fabric texture */}
      <div className="absolute inset-0 opacity-30"
           style={{
             backgroundImage: `
               radial-gradient(circle at 25% 25%, rgba(34, 197, 94, 0.1) 0%, transparent 50%),
               radial-gradient(circle at 75% 75%, rgba(22, 163, 74, 0.1) 0%, transparent 50%)
             `
           }}>
      </div>

      {/* Spinning loader content */}
      <div className="flex flex-col items-center justify-center z-10 h-full">
        {/* Spinning domino icon */}
        <div className="relative mb-8">
          <div className="w-24 h-24 bg-white rounded-xl shadow-2xl flex items-center justify-center animate-spin">
            <div className="text-4xl">🀫</div>
          </div>
          {/* Glow effect */}
          <div className="absolute inset-0 w-24 h-24 bg-white/20 rounded-xl blur-xl animate-pulse"></div>
        </div>
        
        {/* Loading text */}
        <div className="text-center">
          <div className="text-2xl font-bold text-white mb-2">
            {loadingText}
          </div>
          <div className="text-white/70">
            Mempersiapkan permainan...
          </div>
        </div>
        
        {/* Loading dots animation */}
        <div className="flex space-x-2 mt-6">
          <div className="w-3 h-3 bg-white/60 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
          <div className="w-3 h-3 bg-white/60 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
          <div className="w-3 h-3 bg-white/60 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;