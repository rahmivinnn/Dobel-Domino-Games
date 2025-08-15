import React from 'react';

interface LoadingScreenProps {
  mode: 'casual' | 'ranked' | 'tournament' | 'training';
  loadingText: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ mode, loadingText }) => {
  return (
    <div className="w-full h-screen relative overflow-hidden"
         style={{
           background: '#1f2937'
         }}>

      {/* Spinning loader content */}
      <div className="flex flex-col items-center justify-center z-10 h-full">
        {/* Simple spinner */}
        <div className="relative mb-8">
          <div className="w-16 h-16 bg-gray-800 rounded shadow-lg flex items-center justify-center animate-spin border border-gray-600">
            <div className="w-4 h-4 bg-gray-300 rounded-sm"></div>
          </div>
        </div>
        
        {/* Loading text */}
        <div className="text-center">
          <div className="text-2xl font-medium text-gray-200 mb-2">
            {loadingText}
          </div>
          <div className="text-gray-400">
            Mempersiapkan permainan...
          </div>
        </div>
        
        {/* Simple loading dots */}
        <div className="flex space-x-2 mt-6">
          <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse" style={{animationDelay: '0ms'}}></div>
          <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse" style={{animationDelay: '200ms'}}></div>
          <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse" style={{animationDelay: '400ms'}}></div>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;