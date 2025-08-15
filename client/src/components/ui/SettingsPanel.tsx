import React, { useState } from 'react';
import { X, Volume2, VolumeX, Music, Gamepad2, Monitor, Smartphone } from 'lucide-react';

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
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-2">
      <div className="rounded-3xl shadow-2xl border-4 border-amber-600 max-w-sm w-full max-h-[95vh] overflow-y-auto relative overflow-hidden"
           style={{
             background: `
               linear-gradient(135deg, #92400e, #78350f),
               radial-gradient(circle at 30% 30%, rgba(252, 211, 77, 0.2) 0%, transparent 50%),
               repeating-linear-gradient(45deg, 
                 rgba(120, 53, 15, 0.1) 0px, 
                 rgba(120, 53, 15, 0.1) 2px, 
                 transparent 2px, 
                 transparent 8px
               ),
               repeating-linear-gradient(-45deg, 
                 rgba(146, 64, 14, 0.1) 0px, 
                 rgba(146, 64, 14, 0.1) 1px, 
                 transparent 1px, 
                 transparent 6px
               )
             `
           }}>
        {/* HGI Style Header */}
        <div className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 p-6 rounded-t-3xl border-b-4 border-white/20">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-black text-white drop-shadow-lg">Pengaturan</h2>
              <p className="text-white/90 font-medium">Atur preferensi game</p>
            </div>
            <button
              onClick={onClose}
              className="bg-white/20 hover:bg-white/30 p-2 rounded-xl transition-colors border border-white/30"
            >
              <X className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>

        {/* Settings Content */}
        <div className="p-6 space-y-6 bg-white/95 backdrop-blur-sm">
          {/* Audio Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Volume2 className="w-5 h-5" />
              Audio
            </h3>
            
            <div className="space-y-3">
              {/* Sound Effects */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Volume2 className="w-5 h-5 text-gray-600" />
                  <span className="font-medium text-gray-700">Suara Efek</span>
                </div>
                <button
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    soundEnabled ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    soundEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>

              {/* Background Music */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Music className="w-5 h-5 text-gray-600" />
                  <span className="font-medium text-gray-700">Musik Latar</span>
                </div>
                <button
                  onClick={() => setMusicEnabled(!musicEnabled)}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    musicEnabled ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    musicEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
            </div>
          </div>

          {/* Game Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Gamepad2 className="w-5 h-5" />
              Kontrol
            </h3>
            
            <div className="space-y-3">
              {/* Vibration */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Smartphone className="w-5 h-5 text-gray-600" />
                  <span className="font-medium text-gray-700">Getaran</span>
                </div>
                <button
                  onClick={() => setVibrationEnabled(!vibrationEnabled)}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    vibrationEnabled ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    vibrationEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>

              {/* Landscape Mode */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Monitor className="w-5 h-5 text-gray-600" />
                  <span className="font-medium text-gray-700">Mode Landscape</span>
                </div>
                <button
                  onClick={() => setLandscapeMode(!landscapeMode)}
                  className={`w-12 h-6 rounded-full transition-colors ${
                    landscapeMode ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                >
                  <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                    landscapeMode ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
              </div>
            </div>
          </div>

          {/* Version Info */}
          <div className="bg-gray-50 rounded-xl p-4 text-center">
            <p className="text-sm text-gray-600">Domino Game v1.0</p>
            <p className="text-xs text-gray-500 mt-1">© 2025 - Higgs Domino Style</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-6 pt-0 bg-white/95 backdrop-blur-sm">
          <button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold py-3 rounded-xl hover:scale-105 transition-all duration-200 shadow-lg"
          >
            Simpan Pengaturan
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;