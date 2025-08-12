import { create } from "zustand";

interface AudioState {
  backgroundMusic: HTMLAudioElement | null;
  hitSound: HTMLAudioElement | null;
  successSound: HTMLAudioElement | null;
  buttonClickSound: HTMLAudioElement | null;
  dominoPlaceSound: HTMLAudioElement | null;
  gameWinSound: HTMLAudioElement | null;
  isMuted: boolean;
  backgroundVolume: number;
  effectsVolume: number;
  
  // Initialization function
  initAudio: () => void;
  
  // Setter functions
  setBackgroundMusic: (music: HTMLAudioElement) => void;
  setHitSound: (sound: HTMLAudioElement) => void;
  setSuccessSound: (sound: HTMLAudioElement) => void;
  setButtonClickSound: (sound: HTMLAudioElement) => void;
  setDominoPlaceSound: (sound: HTMLAudioElement) => void;
  setGameWinSound: (sound: HTMLAudioElement) => void;
  
  // Control functions
  toggleMute: () => void;
  setBackgroundVolume: (volume: number) => void;
  setEffectsVolume: (volume: number) => void;
  playBackgroundMusic: () => void;
  stopBackgroundMusic: () => void;
  playHit: () => void;
  playSuccess: () => void;
  playButtonClick: () => void;
  playDominoPlace: () => void;
  playGameWin: () => void;
}

export const useAudio = create<AudioState>((set, get) => ({
  backgroundMusic: null,
  hitSound: null,
  successSound: null,
  buttonClickSound: null,
  dominoPlaceSound: null,
  gameWinSound: null,
  isMuted: false, // Start unmuted for better audio experience
  backgroundVolume: 0.3,
  effectsVolume: 0.7,
  
  initAudio: () => {
    console.log("Audio system initialized with new sounds");
    
    // Initialize all audio files with high quality settings
    const initializeAudio = (src: string) => {
      const audio = new Audio(src + '?v=' + Date.now()); // Cache busting
      audio.preload = 'auto';
      audio.crossOrigin = 'anonymous';
      
      // Set high-quality audio settings
      audio.addEventListener('loadedmetadata', () => {
        audio.currentTime = 0;
      });
      
      return audio;
    };

    // Load background music
    const bgMusic = initializeAudio('/sounds/background.mp3');
    bgMusic.loop = true;
    bgMusic.volume = get().backgroundVolume;
    set({ backgroundMusic: bgMusic });

    // Force reload sound effects with new custom sounds
    const newHitSound = initializeAudio('/sounds/card-drop.mp3');
    const newSuccessSound = initializeAudio('/sounds/success.mp3');
    const newButtonSound = initializeAudio('/sounds/button-click.mp3');
    const newDominoSound = initializeAudio('/sounds/card-drop.mp3');
    const newWinSound = initializeAudio('/sounds/success.mp3');
    
    set({
      hitSound: newHitSound,
      successSound: newSuccessSound,
      buttonClickSound: newButtonSound, // New casino jackpot sound
      dominoPlaceSound: newDominoSound,  // New card drop sound
      gameWinSound: newWinSound
    });
    
    console.log('New sounds loaded: button-click.mp3 (casino) and card-drop.mp3');
  },
  
  setBackgroundMusic: (music) => set({ backgroundMusic: music }),
  setHitSound: (sound) => set({ hitSound: sound }),
  setSuccessSound: (sound) => set({ successSound: sound }),
  setButtonClickSound: (sound) => set({ buttonClickSound: sound }),
  setDominoPlaceSound: (sound) => set({ dominoPlaceSound: sound }),
  setGameWinSound: (sound) => set({ gameWinSound: sound }),
  
  toggleMute: () => {
    const { isMuted, backgroundMusic } = get();
    const newMutedState = !isMuted;
    
    set({ isMuted: newMutedState });
    
    // Control background music
    if (backgroundMusic) {
      if (newMutedState) {
        backgroundMusic.pause();
      } else {
        backgroundMusic.play().catch(console.log);
      }
    }
    
    console.log(`Audio ${newMutedState ? 'muted' : 'unmuted'}`);
  },

  setBackgroundVolume: (volume) => {
    const { backgroundMusic } = get();
    set({ backgroundVolume: volume });
    if (backgroundMusic) {
      backgroundMusic.volume = volume;
    }
  },

  setEffectsVolume: (volume) => {
    set({ effectsVolume: volume });
  },

  playBackgroundMusic: () => {
    const { backgroundMusic, isMuted } = get();
    if (backgroundMusic && !isMuted) {
      backgroundMusic.play().catch(error => {
        console.log("Background music play prevented:", error);
      });
    }
  },

  stopBackgroundMusic: () => {
    const { backgroundMusic } = get();
    if (backgroundMusic) {
      backgroundMusic.pause();
      backgroundMusic.currentTime = 0;
    }
  },
  
  playHit: () => {
    const { hitSound, isMuted, effectsVolume } = get();
    if (hitSound && !isMuted) {
      const soundClone = hitSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = effectsVolume * 0.5;
      soundClone.play().catch(console.log);
    }
  },

  playButtonClick: () => {
    const { buttonClickSound, isMuted, effectsVolume } = get();
    if (buttonClickSound && !isMuted) {
      const soundClone = buttonClickSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = effectsVolume * 0.3;
      soundClone.play().catch(console.log);
    }
  },

  playDominoPlace: () => {
    const { dominoPlaceSound, isMuted, effectsVolume } = get();
    if (dominoPlaceSound && !isMuted) {
      const soundClone = dominoPlaceSound.cloneNode() as HTMLAudioElement;
      soundClone.volume = effectsVolume * 0.4;
      soundClone.play().catch(console.log);
    }
  },

  playGameWin: () => {
    const { gameWinSound, isMuted, effectsVolume } = get();
    if (gameWinSound && !isMuted) {
      gameWinSound.currentTime = 0;
      gameWinSound.volume = effectsVolume * 0.8;
      gameWinSound.play().catch(console.log);
    }
  },
  
  playSuccess: () => {
    const { successSound, isMuted, effectsVolume } = get();
    if (successSound && !isMuted) {
      successSound.currentTime = 0;
      successSound.volume = effectsVolume * 0.6;
      successSound.play().catch(console.log);
    }
  }
}));
