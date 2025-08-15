import React, { useState, useEffect } from 'react';
import { X, Volume2, Music, Gamepad2, Monitor, Smartphone, Settings } from 'lucide-react';
import { toast } from 'sonner';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsPanel: React.FC<SettingsPanelProps> = ({ isOpen, onClose }) => {
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem('dobel_domino_sound');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [musicEnabled, setMusicEnabled] = useState(() => {
    const saved = localStorage.getItem('dobel_domino_music');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [vibrationEnabled, setVibrationEnabled] = useState(() => {
    const saved = localStorage.getItem('dobel_domino_vibration');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [landscapeMode, setLandscapeMode] = useState(() => {
    const saved = localStorage.getItem('dobel_domino_landscape');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // Save settings to localStorage
  useEffect(() => {
    localStorage.setItem('dobel_domino_sound', JSON.stringify(soundEnabled));
  }, [soundEnabled]);

  useEffect(() => {
    localStorage.setItem('dobel_domino_music', JSON.stringify(musicEnabled));
  }, [musicEnabled]);

  useEffect(() => {
    localStorage.setItem('dobel_domino_vibration', JSON.stringify(vibrationEnabled));
  }, [vibrationEnabled]);

  useEffect(() => {
    localStorage.setItem('dobel_domino_landscape', JSON.stringify(landscapeMode));
  }, [landscapeMode]);

  const handleSoundToggle = () => {
    setSoundEnabled(!soundEnabled);
    toast.success(soundEnabled ? 'Suara efek dimatikan' : 'Suara efek dinyalakan');
  };

  const handleMusicToggle = () => {
    setMusicEnabled(!musicEnabled);
    toast.success(musicEnabled ? 'Musik latar dimatikan' : 'Musik latar dinyalakan');
  };

  const handleVibrationToggle = () => {
    setVibrationEnabled(!vibrationEnabled);
    toast.success(vibrationEnabled ? 'Getaran dimatikan' : 'Getaran dinyalakan');
  };

  const handleLandscapeToggle = () => {
    setLandscapeMode(!landscapeMode);
    toast.success(landscapeMode ? 'Mode portrait diaktifkan' : 'Mode landscape diaktifkan');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-xs mx-auto bg-gradient-to-br from-amber-900 to-orange-900 rounded-2xl border-4 border-yellow-600 shadow-2xl overflow-hidden h-80 flex flex-col">
        {/* Header */}
        <div className="relative p-3 border-b-2 border-yellow-600/50">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <h2 className="text-yellow-300 text-xl font-bold tracking-wide" style={{
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
          }}>
            Pengaturan
          </h2>
        </div>

        {/* Content */}
        <div className="p-2 flex-1 overflow-y-auto">
          <div className="space-y-2">
            {/* Audio Settings */}
            <div className="bg-black/20 rounded-lg p-2 border border-yellow-600/30">
              <h3 className="text-white font-bold mb-2 flex items-center gap-1 text-sm">
                <Volume2 className="w-3 h-3" />
                Audio
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-yellow-300 text-sm">Suara Efek</span>
                  <button
                    onClick={handleSoundToggle}
                    className={`w-10 h-5 rounded-full transition-colors ${
                      soundEnabled ? 'bg-green-600' : 'bg-gray-600'
                    } relative`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${
                      soundEnabled ? 'translate-x-5' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-yellow-300 text-sm">Musik Latar</span>
                  <button
                    onClick={handleMusicToggle}
                    className={`w-10 h-5 rounded-full transition-colors ${
                      musicEnabled ? 'bg-green-600' : 'bg-gray-600'
                    } relative`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${
                      musicEnabled ? 'translate-x-5' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>
              </div>
            </div>

            {/* Display Settings */}
            <div className="bg-black/20 rounded-lg p-2 border border-yellow-600/30">
              <h3 className="text-white font-bold mb-2 flex items-center gap-1 text-sm">
                <Monitor className="w-3 h-3" />
                Tampilan
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-yellow-300 text-sm">Mode Landscape</span>
                  <button
                    onClick={handleLandscapeToggle}
                    className={`w-10 h-5 rounded-full transition-colors ${
                      landscapeMode ? 'bg-green-600' : 'bg-gray-600'
                    } relative`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${
                      landscapeMode ? 'translate-x-5' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-yellow-300 text-sm">Getaran</span>
                  <button
                    onClick={handleVibrationToggle}
                    className={`w-10 h-5 rounded-full transition-colors ${
                      vibrationEnabled ? 'bg-green-600' : 'bg-gray-600'
                    } relative`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${
                      vibrationEnabled ? 'translate-x-5' : 'translate-x-0.5'
                    }`} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;