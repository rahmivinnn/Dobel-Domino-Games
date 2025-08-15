import React from 'react';

interface LoadingScreenProps {
  mode: 'casual' | 'ranked' | 'tournament' | 'training';
  loadingText: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ mode, loadingText }) => {
  return (
    <div className="w-full h-screen relative overflow-hidden"
         style={{
           background: 'linear-gradient(135deg, #2d3748 0%, #1a202c 25%, #2d3748 50%, #1a202c 75%, #2d3748 100%)',
           backgroundSize: '400% 400%',
           animation: 'gradientShift 8s ease infinite'
         }}>
      {/* Table texture overlay */}
      <div className="absolute inset-0 opacity-40"
           style={{
             backgroundImage: `
               repeating-linear-gradient(
                 45deg,
                 rgba(74, 85, 104, 0.1) 0px,
                 rgba(74, 85, 104, 0.1) 2px,
                 transparent 2px,
                 transparent 20px
               ),
               repeating-linear-gradient(
                 -45deg,
                 rgba(45, 55, 72, 0.1) 0px,
                 rgba(45, 55, 72, 0.1) 2px,
                 transparent 2px,
                 transparent 20px
               )
             `
           }}>
      </div>
      
      {/* Subtle fabric texture */}
      <div className="absolute inset-0 opacity-20"
           style={{
             backgroundImage: `
               radial-gradient(circle at 25% 25%, rgba(74, 85, 104, 0.1) 0%, transparent 50%),
               radial-gradient(circle at 75% 75%, rgba(45, 55, 72, 0.1) 0%, transparent 50%)
             `
           }}>
      </div>

      {/* Spinning loader content */}
      <div className="flex flex-col items-center justify-center z-10 h-full">
        {/* Spinning loader */}
        <div className="relative mb-8">
          <div className="w-24 h-24 bg-gray-800 rounded-xl shadow-2xl flex items-center justify-center animate-spin border-2 border-gray-600">
            <div className="w-8 h-8 bg-gray-300 rounded-sm"></div>
          </div>
          {/* Subtle glow effect */}
          <div className="absolute inset-0 w-24 h-24 bg-gray-500/10 rounded-xl blur-xl animate-pulse"></div>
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
          <div className="w-3 h-3 bg-gray-400/60 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
          <div className="w-3 h-3 bg-gray-400/60 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
          <div className="w-3 h-3 bg-gray-400/60 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;