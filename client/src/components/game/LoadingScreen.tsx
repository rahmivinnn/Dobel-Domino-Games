import React from 'react';

interface LoadingScreenProps {
  mode: 'casual' | 'ranked' | 'tournament' | 'training';
  loadingText: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ mode, loadingText }) => {
  return (
    <div className="w-full h-screen relative overflow-hidden"
         style={{
           background: 'linear-gradient(135deg, #7f1d1d 0%, #991b1b 25%, #b91c1c 50%, #991b1b 75%, #7f1d1d 100%)',
           backgroundSize: '400% 400%',
           animation: 'gradientShift 8s ease infinite'
         }}>
      {/* Casino table texture overlay */}
      <div className="absolute inset-0 opacity-60"
           style={{
             backgroundImage: `
               repeating-linear-gradient(
                 45deg,
                 rgba(251, 191, 36, 0.1) 0px,
                 rgba(251, 191, 36, 0.1) 2px,
                 transparent 2px,
                 transparent 20px
               ),
               repeating-linear-gradient(
                 -45deg,
                 rgba(217, 119, 6, 0.1) 0px,
                 rgba(217, 119, 6, 0.1) 2px,
                 transparent 2px,
                 transparent 20px
               )
             `
           }}>
      </div>
      
      {/* Luxurious fabric texture */}
      <div className="absolute inset-0 opacity-30"
           style={{
             backgroundImage: `
               radial-gradient(circle at 25% 25%, rgba(251, 191, 36, 0.1) 0%, transparent 50%),
               radial-gradient(circle at 75% 75%, rgba(217, 119, 6, 0.1) 0%, transparent 50%)
             `
           }}>
      </div>

      {/* Spinning loader content */}
      <div className="flex flex-col items-center justify-center z-10 h-full">
        {/* Casino spinner */}
        <div className="relative mb-8">
          <div className="w-24 h-24 bg-gradient-to-br from-red-900 to-red-800 rounded-xl shadow-2xl flex items-center justify-center animate-spin border-3 border-yellow-400">
            <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-sm flex items-center justify-center">
              <div className="w-2 h-2 bg-red-800 rounded-full"></div>
            </div>
          </div>
          {/* Golden glow effect */}
          <div className="absolute inset-0 w-24 h-24 bg-yellow-400/20 rounded-xl blur-xl animate-pulse"></div>
        </div>
        
        {/* Loading text */}
        <div className="text-center">
          <div className="text-2xl font-semibold text-yellow-200 mb-2" style={{
            textShadow: '2px 2px 4px rgba(0,0,0,0.8)',
            fontFamily: 'Georgia, serif'
          }}>
            {loadingText}
          </div>
          <div className="text-yellow-100/70" style={{
            textShadow: '1px 1px 2px rgba(0,0,0,0.6)',
            fontFamily: 'Georgia, serif'
          }}>
            Mempersiapkan permainan...
          </div>
        </div>
        
        {/* Golden loading dots animation */}
        <div className="flex space-x-2 mt-6">
          <div className="w-3 h-3 bg-yellow-400/60 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
          <div className="w-3 h-3 bg-yellow-400/60 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
          <div className="w-3 h-3 bg-yellow-400/60 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;