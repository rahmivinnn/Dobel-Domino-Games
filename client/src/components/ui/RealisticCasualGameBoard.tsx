import { useState, useEffect, useRef } from "react";
import { useDominoGame } from "../../lib/stores/useDominoGame";
import { usePlayerData } from "../../lib/stores/usePlayerData";
import UnityButton from "./UnityButton";
import GameResultModal from "./GameResultModal";
import { 
  Clock, 
  User, 
  Bot, 
  Home, 
  Volume2, 
  VolumeX,
  Pause,
  RotateCcw
} from "lucide-react";

export default function RealisticCasualGameBoard() {
  const { currentSession, endGame } = useDominoGame();
  const { profile } = usePlayerData();
  const [gameTime, setGameTime] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [gameResult, setGameResult] = useState<any>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [afkWarning, setAfkWarning] = useState(false);
  const [lastMoveTime, setLastMoveTime] = useState(Date.now());
  const [penalties, setPenalties] = useState<string[]>([]);
  const [draggedCard, setDraggedCard] = useState<number | null>(null);
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Realistic Domino Card Component
  const RealisticDominoCard = ({ 
    left, 
    right, 
    index, 
    isDraggable = false,
    isInHand = false,
    size = "medium"
  }: {
    left: number;
    right: number;
    index?: number;
    isDraggable?: boolean;
    isInHand?: boolean;
    size?: "small" | "medium" | "large";
  }) => {
    const sizeClasses = {
      small: "w-8 h-12",
      medium: "w-12 h-18", 
      large: "w-16 h-24"
    };

    const dotSizeClasses = {
      small: "w-1 h-1",
      medium: "w-1.5 h-1.5",
      large: "w-2 h-2"
    };

    const renderDots = (pips: number) => {
      if (pips === 0) return null;
      
      const dotPositions = {
        1: [[1, 1]],
        2: [[0, 0], [2, 2]],
        3: [[0, 0], [1, 1], [2, 2]],
        4: [[0, 0], [0, 2], [2, 0], [2, 2]],
        5: [[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]],
        6: [[0, 0], [0, 1], [0, 2], [2, 0], [2, 1], [2, 2]]
      };

      const positions = dotPositions[pips as keyof typeof dotPositions] || [];
      
      return (
        <div className="relative w-full h-full">
          <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-1">
            {Array.from({length: 9}).map((_, i) => {
              const row = Math.floor(i / 3);
              const col = i % 3;
              const shouldShowDot = positions.some(([r, c]) => r === row && c === col);
              
              return (
                <div key={i} className="flex items-center justify-center">
                  {shouldShowDot && (
                    <div className={`${dotSizeClasses[size]} bg-gray-800 rounded-full shadow-sm`} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    };

    const handleMouseDown = (e: React.MouseEvent) => {
      if (!isDraggable || typeof index !== 'number') return;
      
      const rect = e.currentTarget.getBoundingClientRect();
      const offsetX = e.clientX - rect.left;
      const offsetY = e.clientY - rect.top;
      
      setDraggedCard(index);
      setDragOffset({ x: offsetX, y: offsetY });
      setDragPosition({ x: e.clientX - offsetX, y: e.clientY - offsetY });
    };

    const isBeingDragged = draggedCard === index;

    return (
      <div 
        className={`
          ${sizeClasses[size]} 
          bg-gradient-to-b from-gray-50 via-white to-gray-100 
          rounded-xl border-2 border-gray-400 
          flex flex-col items-center justify-between 
          shadow-xl relative overflow-hidden
          ${isDraggable ? 'cursor-grab hover:cursor-grab active:cursor-grabbing' : ''}
          ${isInHand ? 'hover:scale-110 hover:shadow-2xl hover:border-yellow-400 hover:-translate-y-3 transform transition-all duration-300' : ''}
          ${isBeingDragged ? 'opacity-70 scale-110 z-50' : ''}
        `}
        onMouseDown={handleMouseDown}
        style={isBeingDragged ? {
          position: 'fixed',
          left: dragPosition.x,
          top: dragPosition.y,
          zIndex: 1000,
          pointerEvents: 'none'
        } : {}}
      >
        {/* Card shine effect */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-transparent rounded-xl"></div>
        
        {/* Top section */}
        <div className="flex-1 flex items-center justify-center w-full">
          {renderDots(left)}
        </div>
        
        {/* Middle divider */}
        <div className="w-full h-0.5 bg-gray-500 shadow-md"></div>
        
        {/* Bottom section */}
        <div className="flex-1 flex items-center justify-center w-full">
          {renderDots(right)}
        </div>

        {/* Subtle border highlight */}
        <div className="absolute inset-0 rounded-xl border border-white/60 pointer-events-none"></div>
      </div>
    );
  };

  // Mouse handlers for dragging
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (draggedCard !== null) {
        setDragPosition({
          x: e.clientX - dragOffset.x,
          y: e.clientY - dragOffset.y
        });
      }
    };

    const handleMouseUp = () => {
      if (draggedCard !== null) {
        const centerTable = document.querySelector('.domino-drop-zone');
        if (centerTable) {
          const rect = centerTable.getBoundingClientRect();
          const isOverTable = 
            dragPosition.x >= rect.left && 
            dragPosition.x <= rect.right &&
            dragPosition.y >= rect.top && 
            dragPosition.y <= rect.bottom;
          
          if (isOverTable) {
            console.log("Card played successfully!");
            handleMove();
          }
        }
        
        setDraggedCard(null);
        setDragPosition({ x: 0, y: 0 });
        setDragOffset({ x: 0, y: 0 });
      }
    };

    if (draggedCard !== null) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggedCard, dragOffset, dragPosition]);

  // Game timer
  useEffect(() => {
    if (!currentSession || isPaused) return;

    const timer = setInterval(() => {
      setGameTime(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [currentSession, isPaused]);

  const handleMove = () => {
    setLastMoveTime(Date.now());
    setAfkWarning(false);
  };

  const handleGameEnd = async (playerWon: boolean, playerScore: number, opponentScore: number) => {
    const result = {
      playerWon,
      playerScore,
      opponentScore,
      opponentName: "Budi_Jakarta",
      xpEarned: playerWon ? 100 : 30,
      leveledUp: Math.random() > 0.7,
      newLevel: profile.level + 1
    };
    
    setGameResult(result);
    setShowResult(true);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!currentSession) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-green-700 to-green-900">
        <div className="text-center text-white">
          <div className="text-6xl mb-4">🎲</div>
          <h2 className="text-2xl font-bold mb-4">Memuat Game Kasual...</h2>
          <p className="text-green-200">Menyiapkan meja Dobel Domino</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="w-full h-screen relative overflow-hidden"
      style={{
        backgroundImage: 'linear-gradient(135deg, #2D5016 0%, #3D6B1F 50%, #4F7F2A 100%)',
        backgroundSize: '100% 100%'
      }}
    >
      {/* Game Result Modal */}
      {showResult && gameResult && (
        <GameResultModal
          result={gameResult}
          onClose={() => {
            setShowResult(false);
            endGame();
          }}
          onPlayAgain={() => {
            setShowResult(false);
            window.location.reload();
          }}
        />
      )}

      {/* Top UI Bar */}
      <div className="absolute top-4 left-4 right-4 z-50 flex justify-between items-center">
        {/* Left - Game Info */}
        <div className="flex items-center gap-4">
          <div className="bg-black/30 backdrop-blur-md rounded-xl px-4 py-2 border border-white/20">
            <div className="flex items-center gap-2 text-white">
              <Clock className="w-4 h-4" />
              <span className="font-mono">{formatTime(gameTime)}</span>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-green-500/20 to-green-600/20 backdrop-blur-md rounded-xl px-4 py-2 border border-green-500/30">
            <div className="text-green-300 font-bold text-sm">DOBEL DOMINO KASUAL</div>
          </div>
        </div>

        {/* Right - Controls */}
        <div className="flex items-center gap-2">
          <UnityButton
            onClick={() => setIsMuted(!isMuted)}
            variant="secondary"
            size="sm"
            className="bg-black/30 border-white/20"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </UnityButton>
          
          <UnityButton
            onClick={() => endGame()}
            variant="secondary"
            size="sm"
            className="bg-red-500/30 border-red-400/20 text-white"
          >
            <Home className="w-4 h-4" />
          </UnityButton>
        </div>
      </div>

      {/* Player Avatars */}
      <div className="absolute inset-0 pointer-events-none">
        
        {/* Top Player */}
        <div className="absolute top-16 left-1/2 transform -translate-x-1/2 pointer-events-auto">
          <div className="bg-black/40 backdrop-blur-md rounded-2xl p-4 border border-white/20">
            <div className="flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center text-white text-lg font-bold border-2 border-red-300 mb-2">
                B
              </div>
              <div className="text-white font-bold text-sm">Budi_Jakarta</div>
              <div className="text-red-300 text-xs">Level 23</div>
              
              <div className="flex gap-1 mt-2">
                {Array.from({length: 5}).map((_, i) => (
                  <div key={i} className="w-3 h-5 bg-blue-600 rounded border border-blue-400 transform rotate-180"></div>
                ))}
              </div>
              <div className="text-white/70 text-xs mt-1">5 kartu</div>
            </div>
          </div>
        </div>

        {/* Left Player */}
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 pointer-events-auto">
          <div className="bg-black/40 backdrop-blur-md rounded-2xl p-3 border border-white/20">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-white font-bold border-2 border-yellow-300 mb-2">
                S
              </div>
              <div className="text-white font-bold text-xs">Siti_Bandung</div>
              <div className="text-yellow-300 text-xs">Level 18</div>
              
              <div className="flex flex-col gap-1 mt-2">
                {Array.from({length: 6}).map((_, i) => (
                  <div key={i} className="w-5 h-3 bg-blue-600 rounded border border-blue-400 transform rotate-90"></div>
                ))}
              </div>
              <div className="text-white/70 text-xs mt-1">6</div>
            </div>
          </div>
        </div>

        {/* Right Player */}
        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-auto">
          <div className="bg-black/40 backdrop-blur-md rounded-2xl p-3 border border-white/20">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-white font-bold border-2 border-purple-300 mb-2">
                A
              </div>
              <div className="text-white font-bold text-xs">Ahmad_Medan</div>
              <div className="text-purple-300 text-xs">Level 31</div>
              
              <div className="flex flex-col gap-1 mt-2">
                {Array.from({length: 4}).map((_, i) => (
                  <div key={i} className="w-5 h-3 bg-blue-600 rounded border border-blue-400 transform -rotate-90"></div>
                ))}
              </div>
              <div className="text-white/70 text-xs mt-1">4</div>
            </div>
          </div>
        </div>

        {/* Bottom Player (You) */}
        <div className="absolute bottom-32 left-1/2 transform -translate-x-1/2 pointer-events-auto">
          <div className="bg-black/40 backdrop-blur-md rounded-2xl p-4 border border-green-400/30">
            <div className="flex flex-col items-center text-center">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-lg font-bold border-2 border-green-300 mb-2">
                {profile.username.charAt(0).toUpperCase()}
              </div>
              <div className="text-white font-bold text-sm">{profile.username}</div>
              <div className="text-green-300 text-xs">Level {profile.level}</div>
              <div className="text-green-200 text-xs animate-pulse">🎯 Giliran Anda</div>
            </div>
          </div>
        </div>

      </div>

      {/* Center Table & Cards */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative">
          
          {/* Main Table */}
          <div className="w-80 h-80 bg-gradient-to-br from-green-600 via-green-700 to-green-800 rounded-full border-8 border-amber-500 shadow-2xl relative">
            
            {/* Table felt texture */}
            <div className="absolute inset-4 rounded-full opacity-60" style={{
              background: 'radial-gradient(circle, rgba(34, 197, 94, 0.3) 0%, transparent 70%)'
            }}></div>

            {/* Center Domino Chain */}
            <div className="absolute inset-0 flex items-center justify-center domino-drop-zone">
              <div className="flex items-center gap-2">
                <RealisticDominoCard left={6} right={6} size="medium" />
                <RealisticDominoCard left={6} right={4} size="medium" />
                <RealisticDominoCard left={4} right={2} size="medium" />
                <RealisticDominoCard left={2} right={5} size="medium" />
              </div>
            </div>
          </div>

          {/* Player Hand */}
          <div className="absolute -bottom-24 left-1/2 transform -translate-x-1/2">
            <div className="bg-black/50 backdrop-blur-md rounded-2xl p-4 border border-white/20">
              <div className="text-center text-white text-sm mb-3 font-bold">KARTU ANDA - SERET KE MEJA</div>
              <div className="flex items-center gap-3">
                {[
                  { left: 3, right: 6 }, { left: 1, right: 1 }, { left: 4, right: 5 }, 
                  { left: 2, right: 2 }, { left: 6, right: 0 }, { left: 3, right: 4 }
                ].map((tile, index) => (
                  <RealisticDominoCard
                    key={index}
                    left={tile.left}
                    right={tile.right}
                    index={index}
                    size="medium"
                    isInHand={true}
                    isDraggable={true}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Game Controls */}
          <div className="absolute -bottom-36 left-1/2 transform -translate-x-1/2">
            <div className="flex gap-3">
              <UnityButton
                onClick={handleMove}
                variant="primary"
                size="sm"
                className="bg-yellow-600 hover:bg-yellow-700"
              >
                PASS
              </UnityButton>
              
              <UnityButton
                onClick={() => handleGameEnd(true, 28, 15)}
                variant="secondary"
                size="sm"
                className="bg-green-600 hover:bg-green-700"
              >
                ✓ TEST MENANG
              </UnityButton>
              
              <UnityButton
                onClick={() => handleGameEnd(false, 12, 28)}
                variant="secondary"
                size="sm"
                className="bg-red-600 hover:bg-red-700"
              >
                ✗ TEST KALAH
              </UnityButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}