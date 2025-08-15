import { useState } from "react";
import { X, UserPlus, Users, MessageCircle, Trophy, Star } from "lucide-react";

interface FriendsMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FriendsMenu({ isOpen, onClose }: FriendsMenuProps) {
  const [activeTab, setActiveTab] = useState<'friends' | 'requests' | 'find'>('friends');

  // Mock friends data - in real app this would come from API
  const friends = [
    { id: 1, name: "Ahmad Rizki", level: 25, status: "online", lastSeen: "Sekarang", avatar: "/images/w1_1755234922892.png" },
    { id: 2, name: "Siti Aisyah", level: 32, status: "playing", lastSeen: "Bermain Domino", avatar: "/images/w2_1755234922906.png" },
    { id: 3, name: "Budi Santoso", level: 18, status: "offline", lastSeen: "2 jam lalu", avatar: "/images/w3_1755234922907.png" },
    { id: 4, name: "Maya Indah", level: 41, status: "online", lastSeen: "Sekarang", avatar: "/images/w4_1755234922907.png" },
    { id: 5, name: "Rizky Pratama", level: 29, status: "offline", lastSeen: "1 hari lalu", avatar: "/images/w5_1755234922907.png" }
  ];

  const friendRequests = [
    { id: 1, name: "Dewi Sartika", level: 22, avatar: "/images/w6_1755234922908.png" },
    { id: 2, name: "Andi Wijaya", level: 35, avatar: "/images/w7_1755234922908.png" }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'playing': return 'bg-blue-500';
      case 'offline': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'online': return 'Online';
      case 'playing': return 'Bermain';
      case 'offline': return 'Offline';
      default: return 'Offline';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg mx-auto bg-gradient-to-br from-amber-900 to-orange-900 rounded-2xl border-4 border-yellow-600 shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="relative p-6 border-b-2 border-yellow-600/50">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <h2 className="text-yellow-300 text-2xl font-bold tracking-wide" style={{
            textShadow: '2px 2px 4px rgba(0,0,0,0.5)'
          }}>
            Teman & Sosial
          </h2>
          
          {/* Tab Navigation */}
          <div className="flex mt-4 bg-black/20 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('friends')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all duration-300 ${
                activeTab === 'friends' 
                  ? 'bg-yellow-600 text-white shadow-lg' 
                  : 'text-yellow-300 hover:bg-yellow-600/20'
              }`}
            >
              Teman ({friends.length})
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all duration-300 ${
                activeTab === 'requests' 
                  ? 'bg-yellow-600 text-white shadow-lg' 
                  : 'text-yellow-300 hover:bg-yellow-600/20'
              }`}
            >
              Permintaan ({friendRequests.length})
            </button>
            <button
              onClick={() => setActiveTab('find')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all duration-300 ${
                activeTab === 'find' 
                  ? 'bg-yellow-600 text-white shadow-lg' 
                  : 'text-yellow-300 hover:bg-yellow-600/20'
              }`}
            >
              Cari Teman
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 max-h-96 overflow-y-auto">
          
          {/* Friends List */}
          {activeTab === 'friends' && (
            <div className="space-y-3">
              {friends.map((friend) => (
                <div key={friend.id} className="bg-black/20 rounded-lg p-4 border border-yellow-600/30">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img 
                        src={friend.avatar} 
                        alt={friend.name}
                        className="w-12 h-12 rounded-full object-cover border-2 border-yellow-500"
                      />
                      <div className={`absolute -bottom-1 -right-1 w-4 h-4 ${getStatusColor(friend.status)} rounded-full border-2 border-white`}></div>
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-white font-bold">{friend.name}</h4>
                        <span className="text-yellow-400 text-sm">Lv.{friend.level}</span>
                      </div>
                      <p className="text-yellow-300 text-sm">
                        {getStatusText(friend.status)} • {friend.lastSeen}
                      </p>
                    </div>
                    
                    <div className="flex gap-2">
                      <button className="w-8 h-8 bg-blue-600 hover:bg-blue-700 rounded-full flex items-center justify-center transition-colors">
                        <MessageCircle className="w-4 h-4 text-white" />
                      </button>
                      <button className="w-8 h-8 bg-green-600 hover:bg-green-700 rounded-full flex items-center justify-center transition-colors">
                        <Users className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Friend Requests */}
          {activeTab === 'requests' && (
            <div className="space-y-3">
              {friendRequests.map((request) => (
                <div key={request.id} className="bg-black/20 rounded-lg p-4 border border-yellow-600/30">
                  <div className="flex items-center gap-3">
                    <img 
                      src={request.avatar} 
                      alt={request.name}
                      className="w-12 h-12 rounded-full object-cover border-2 border-yellow-500"
                    />
                    
                    <div className="flex-1">
                      <h4 className="text-white font-bold">{request.name}</h4>
                      <p className="text-yellow-300 text-sm">Level {request.level}</p>
                    </div>
                    
                    <div className="flex gap-2">
                      <button className="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg transition-colors">
                        Terima
                      </button>
                      <button className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg transition-colors">
                        Tolak
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Find Friends */}
          {activeTab === 'find' && (
            <div className="space-y-4">
              <div className="bg-black/20 rounded-lg p-4 border border-yellow-600/30">
                <h4 className="text-yellow-300 font-bold mb-3 flex items-center gap-2">
                  <UserPlus className="w-5 h-5" />
                  Cari Teman Baru
                </h4>
                
                <input 
                  type="text" 
                  placeholder="Masukkan nama pengguna..."
                  className="w-full p-3 bg-black/40 border border-yellow-600/50 rounded-lg text-white placeholder-yellow-300/60 focus:border-yellow-400 focus:outline-none"
                />
                
                <button className="w-full mt-3 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors">
                  Cari Pemain
                </button>
              </div>

              <div className="bg-black/20 rounded-lg p-4 border border-yellow-600/30">
                <h4 className="text-yellow-300 font-bold mb-3 flex items-center gap-2">
                  <Trophy className="w-5 h-5" />
                  Pemain Terdekat
                </h4>
                <p className="text-yellow-300/80 text-sm mb-3">Temukan pemain yang sedang online di sekitar Anda</p>
                <button className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg transition-colors">
                  Scan Pemain Terdekat
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}