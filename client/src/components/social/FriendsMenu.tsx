import { useState } from "react";
import { X, UserPlus, Users, MessageCircle, Trophy, Star } from "lucide-react";

interface FriendsMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function FriendsMenu({ isOpen, onClose }: FriendsMenuProps) {
  const [activeTab, setActiveTab] = useState<'friends' | 'requests' | 'find'>('friends');
  const [friendsList, setFriendsList] = useState([
    { id: 1, name: "Ahmad Rizki", level: 25, status: "online", lastSeen: "Sekarang", avatar: "/images/w1_1755234922892.png" },
    { id: 2, name: "Siti Aisyah", level: 32, status: "playing", lastSeen: "Bermain Domino", avatar: "/images/w2_1755234922906.png" },
    { id: 3, name: "Budi Santoso", level: 18, status: "offline", lastSeen: "2 jam lalu", avatar: "/images/w3_1755234922907.png" }
  ]);
  const [requestsList, setRequestsList] = useState([
    { id: 1, name: "Dewi Sartika", level: 22, avatar: "/images/w6_1755234922908.png" },
    { id: 2, name: "Andi Wijaya", level: 35, avatar: "/images/w7_1755234922908.png" }
  ]);
  const [searchQuery, setSearchQuery] = useState("");

  // Button handlers
  const handleAcceptRequest = (requestId: number) => {
    const request = requestsList.find(r => r.id === requestId);
    if (request) {
      // Move request to friends list
      setFriendsList(prev => [...prev, {
        id: Date.now(),
        name: request.name,
        level: request.level,
        status: "online",
        lastSeen: "Baru bergabung",
        avatar: request.avatar
      }]);
      // Remove from requests
      setRequestsList(prev => prev.filter(r => r.id !== requestId));
      console.log(`Friend request accepted: ${request.name}`);
    }
  };

  const handleRejectRequest = (requestId: number) => {
    const request = requestsList.find(r => r.id === requestId);
    if (request) {
      setRequestsList(prev => prev.filter(r => r.id !== requestId));
      console.log(`Friend request rejected: ${request.name}`);
    }
  };

  const handleMessageFriend = (friendId: number) => {
    const friend = friendsList.find(f => f.id === friendId);
    if (friend) {
      console.log(`Opening chat with: ${friend.name}`);
      // In real app, this would open a chat interface
    }
  };

  const handleInviteFriend = (friendId: number) => {
    const friend = friendsList.find(f => f.id === friendId);
    if (friend) {
      console.log(`Inviting ${friend.name} to play`);
      // In real app, this would send a game invitation
    }
  };

  const handleSearchPlayers = () => {
    if (searchQuery.trim()) {
      console.log(`Searching for players: ${searchQuery}`);
      // In real app, this would perform a search API call
    }
  };

  const handleScanNearbyPlayers = () => {
    console.log("Scanning for nearby players...");
    // In real app, this would scan for nearby players using geolocation
  };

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
      <div className="relative w-full max-w-sm mx-auto bg-gradient-to-br from-amber-900 to-orange-900 rounded-2xl border-4 border-yellow-600 shadow-2xl overflow-hidden h-[26rem]">
        
        {/* Header */}
        <div className="relative p-4 border-b-2 border-yellow-600/50">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <h2 className="text-yellow-300 text-xl font-bold tracking-wide" style={{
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
              Teman ({friendsList.length})
            </button>
            <button
              onClick={() => setActiveTab('requests')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-bold transition-all duration-300 ${
                activeTab === 'requests' 
                  ? 'bg-yellow-600 text-white shadow-lg' 
                  : 'text-yellow-300 hover:bg-yellow-600/20'
              }`}
            >
              Permintaan ({requestsList.length})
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
        <div className="p-3 h-60 overflow-hidden">
          
          {/* Friends List */}
          {activeTab === 'friends' && (
            <div className="space-y-2">
              {friendsList.map((friend) => (
                <div key={friend.id} className="bg-black/20 rounded-lg p-3 border border-yellow-600/30">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img 
                        src={friend.avatar} 
                        alt={friend.name}
                        className="w-10 h-10 rounded-full object-cover border-2 border-yellow-500"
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
                      <button 
                        onClick={() => handleMessageFriend(friend.id)}
                        className="w-8 h-8 bg-amber-700 hover:bg-amber-600 rounded-full flex items-center justify-center transition-colors border border-yellow-600"
                      >
                        <MessageCircle className="w-4 h-4 text-white" />
                      </button>
                      <button 
                        onClick={() => handleInviteFriend(friend.id)}
                        className="w-8 h-8 bg-orange-700 hover:bg-orange-600 rounded-full flex items-center justify-center transition-colors border border-yellow-600"
                      >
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
            <div className="space-y-2">
              {requestsList.map((request) => (
                <div key={request.id} className="bg-black/20 rounded-lg p-3 border border-yellow-600/30">
                  <div className="flex items-center gap-3">
                    <img 
                      src={request.avatar} 
                      alt={request.name}
                      className="w-10 h-10 rounded-full object-cover border-2 border-yellow-500"
                    />
                    
                    <div className="flex-1">
                      <h4 className="text-white font-bold">{request.name}</h4>
                      <p className="text-yellow-300 text-sm">Level {request.level}</p>
                    </div>
                    
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleAcceptRequest(request.id)}
                        className="px-3 py-1 bg-amber-700 hover:bg-amber-600 text-white text-sm rounded-lg transition-colors border border-yellow-600"
                      >
                        Terima
                      </button>
                      <button 
                        onClick={() => handleRejectRequest(request.id)}
                        className="px-3 py-1 bg-orange-800 hover:bg-orange-700 text-white text-sm rounded-lg transition-colors border border-yellow-600"
                      >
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
            <div className="space-y-3">
              <div className="bg-black/20 rounded-lg p-3 border border-yellow-600/30">
                <h4 className="text-yellow-300 font-bold mb-2 flex items-center gap-2 text-sm">
                  <UserPlus className="w-4 h-4" />
                  Cari Teman Baru
                </h4>
                
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Masukkan nama pengguna..."
                  className="w-full p-2 bg-black/40 border border-yellow-600/50 rounded-lg text-white placeholder-yellow-300/60 focus:border-yellow-400 focus:outline-none text-sm"
                  onKeyPress={(e) => e.key === 'Enter' && handleSearchPlayers()}
                />
                
                <button 
                  onClick={handleSearchPlayers}
                  className="w-full mt-2 py-2 bg-amber-700 hover:bg-amber-600 text-white font-bold rounded-lg transition-colors border border-yellow-600 text-sm"
                >
                  Cari Pemain
                </button>
              </div>

              <div className="bg-black/20 rounded-lg p-3 border border-yellow-600/30">
                <h4 className="text-yellow-300 font-bold mb-2 flex items-center gap-2 text-sm">
                  <Trophy className="w-4 h-4" />
                  Pemain Terdekat
                </h4>
                <p className="text-yellow-300/80 text-xs mb-2">Temukan pemain yang sedang online di sekitar Anda</p>
                <button 
                  onClick={handleScanNearbyPlayers}
                  className="w-full py-2 bg-orange-700 hover:bg-orange-600 text-white font-bold rounded-lg transition-colors border border-yellow-600 text-sm"
                >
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