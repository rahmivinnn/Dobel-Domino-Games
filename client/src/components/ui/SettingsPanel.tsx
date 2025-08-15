import React, { useState } from 'react';
import { X, Volume2, Music, Gamepad2, Monitor, Smartphone, Settings } from 'lucide-react';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ isOpen, onClose }) => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [landscapeMode, setLandscapeMode] = useState(true);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="rounded-xl shadow-2xl border border-amber-800/50 w-72 h-80 relative overflow-hidden"
           style={{
             background: `
               linear-gradient(135deg, #78350f, #451a03),
               radial-gradient(circle at 30% 30%, rgba(180, 83, 15, 0.3) 0%, transparent 50%),
               repeating-linear-gradient(45deg, 
                 rgba(120, 53, 15, 0.3) 0px, 
                 rgba(120, 53, 15, 0.3) 2px, 
                 transparent 2px, 
                 transparent 8px
               ),
               repeating-linear-gradient(-45deg, 
                 rgba(69, 26, 3, 0.3) 0px, 
                 rgba(69, 26, 3, 0.3) 1px, 
                 transparent 1px, 
                 transparent 6px
               )
             `
           }}>
        {/* Header - Compact */}
        <div className="bg-gradient-to-r from-amber-700 via-yellow-700 to-orange-700 p-2 relative">
          <button
            onClick={onClose}
            className="absolute top-1 right-1 bg-white/20 hover:bg-white/30 p-1 rounded-full transition-colors"
          >
            <X className="w-4 h-4 text-white" />
          </button>
          
          <div className="flex items-center gap-2 pr-8">
            <div className="p-1 bg-white/20 rounded">
              <Settings className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-black text-white">Pengaturan</h2>
              <p className="text-white/80 text-xs">Atur preferensi game</p>
            </div>
          </div>
        </div>

        {/* Settings Content - Fixed Height */}
        <div className="p-2 space-y-2 overflow-hidden" style={{ 
          height: 'calc(100% - 60px)',
          background: `
            linear-gradient(135deg, rgba(180, 83, 15, 0.9), rgba(120, 53, 15, 0.9)),
            repeating-linear-gradient(45deg, 
              rgba(120, 53, 15, 0.3) 0px, 
              rgba(120, 53, 15, 0.3) 2px, 
              transparent 2px, 
              transparent 8px
            )
          `
        }}>
          {/* Audio Settings - Compact */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-1">
              <Volume2 className="w-4 h-4" />
              Audio
            </h3>
            
            <div className="space-y-2">
              {/* Sound Effects */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-white/80" />
                  <span className="font-medium text-white text-sm">Suara Efek</span>
                </div>
                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`w-10 h-5 rounded-full transition-colors ${
                    soundEnabled ? 'bg-green-500' : 'bg-gray-400'
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                    soundEnabled ? 'translate-x-5' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>

              {/* Background Music */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Music className="w-4 h-4 text-white/80" />
                  <span className="font-medium text-white text-sm">Musik Latar</span>
                </div>
                <button
                  onClick={() => setMusicEnabled(!musicEnabled)}
                  className={`w-10 h-5 rounded-full transition-colors ${
                    musicEnabled ? 'bg-green-500' : 'bg-gray-400'
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                    musicEnabled ? 'translate-x-5' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>
            </div>
          </div>

          {/* Game Settings - Compact */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-white flex items-center gap-1">
              <Gamepad2 className="w-4 h-4" />
              Kontrol
            </h3>
            
            <div className="space-y-2">
              {/* Vibration */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-white/80" />
                  <span className="font-medium text-white text-sm">Getaran</span>
                </div>
                <button
                  onClick={() => setVibrationEnabled(!vibrationEnabled)}
                  className={`w-10 h-5 rounded-full transition-colors ${
                    vibrationEnabled ? 'bg-green-500' : 'bg-gray-400'
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                    vibrationEnabled ? 'translate-x-5' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>

              {/* Landscape Mode */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-white/80" />
                  <span className="font-medium text-white text-sm">Mode Landscape</span>
                </div>
                <button
                  onClick={() => setLandscapeMode(!landscapeMode)}
                  className={`w-10 h-5 rounded-full transition-colors ${
                    landscapeMode ? 'bg-green-500' : 'bg-gray-400'
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${
                    landscapeMode ? 'translate-x-5' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>
            </div>
          </div>

          {/* Game Information */}
          <div className="mt-4 text-center text-white/70">
            <p className="text-xs">Domino Game v1.0</p>
            <p className="text-xs">© 2025 - Higgs Domino Style</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;