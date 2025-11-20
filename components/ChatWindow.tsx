import React, { useEffect, useRef, useState } from 'react';
import { Chat, User } from '../types';
import { MessageBubble } from './MessageBubble';
import { ChatInput } from './ChatInput';
import { ProfileView } from './ProfileView';
import { 
  ArrowLeft, MoreVertical, Search, Phone, Video, X, Trash2, Eraser, Info,
  Mic, MicOff, VideoOff, PhoneOff, Shield, Lock, UserPlus, Users
} from 'lucide-react';
import { getGeminiReply } from '../services/geminiService';

interface ChatWindowProps {
  chat: Chat;
  onBack: () => void;
  onSendMessage: (chatId: string, text: string) => void;
  onAiResponse: (chatId: string, text: string) => void;
  onClearChat: (chatId: string) => void;
  onDeleteChat: (chatId: string) => void;
  onCallStart?: (type: 'voice' | 'video', participants: User[]) => string;
  onCallEnd?: (logId: string, duration: number) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ 
  chat, 
  onBack, 
  onSendMessage, 
  onAiResponse,
  onClearChat,
  onDeleteChat,
  onCallStart,
  onCallEnd
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showContactInfo, setShowContactInfo] = useState(false);
  
  // Call State
  const [activeCall, setActiveCall] = useState<'voice' | 'video' | null>(null);
  const [participants, setParticipants] = useState<User[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [currentCallId, setCurrentCallId] = useState<string | null>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chat.messages, isTyping, showSearch, showContactInfo]);

  // Call Timer
  useEffect(() => {
    let interval: any;
    if (activeCall) {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeCall]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setShowMenu(false);
    if (showMenu) {
      document.addEventListener('click', handleClickOutside);
    }
    return () => document.removeEventListener('click', handleClickOutside);
  }, [showMenu]);

  // Reset search and call when chat changes
  useEffect(() => {
      setShowSearch(false);
      setSearchQuery('');
      // End call if switching chat (simple logic)
      if (activeCall) endCall();
      setActiveCall(null);
      setParticipants([]);
      setShowContactInfo(false);
  }, [chat.id]);

  const handleSend = async (text: string) => {
    if (chat.contact.isBlocked) {
      alert("You cannot message a blocked user.");
      return;
    }
    onSendMessage(chat.id, text);

    if (chat.isAi) {
      setIsTyping(true);
      // Fetch Gemini response
      const responseText = await getGeminiReply(chat.messages, text);
      setIsTyping(false);
      onAiResponse(chat.id, responseText);
    }
  };

  const handleCall = (type: 'voice' | 'video') => {
    if (chat.contact.isBlocked) {
       alert("You cannot call a blocked user.");
       return;
    }
    setActiveCall(type);
    setParticipants([chat.contact]);
    setIsMuted(false);
    setIsCameraOff(false);
    setCallDuration(0);

    if (onCallStart) {
       const id = onCallStart(type, [chat.contact]);
       setCurrentCallId(id);
    }
  };

  const handleAddParticipant = () => {
    const id = Math.floor(Math.random() * 10000);
    const newGuest: User = {
        id: `guest-${id}`,
        name: `Guest User ${participants.length + 1}`,
        avatar: `https://picsum.photos/200/200?random=${id}`,
        status: 'Connected'
    };
    setParticipants(prev => [...prev, newGuest]);
  };

  const endCall = () => {
    if (onCallEnd && currentCallId) {
       onCallEnd(currentCallId, callDuration);
    }
    setActiveCall(null);
    setParticipants([]);
    setCurrentCallId(null);
  };

  const handleMenuAction = (action: () => void) => {
    action();
    setShowMenu(false);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getGridClass = (count: number) => {
    if (count <= 1) return 'grid-cols-1';
    if (count === 2) return 'grid-cols-1 md:grid-cols-2';
    if (count <= 4) return 'grid-cols-2';
    if (count <= 6) return 'grid-cols-3';
    return 'grid-cols-3 md:grid-cols-4';
  };

  const filteredMessages = showSearch && searchQuery 
    ? chat.messages.filter(m => m.text.toLowerCase().includes(searchQuery.toLowerCase()))
    : chat.messages;

  const isBlocked = chat.contact.isBlocked;

  return (
    <div className="flex h-full w-full bg-nexus-chat-bg relative overflow-hidden">
      
      {/* Call Overlay (Absolute over everything) */}
      {activeCall && (
        <div className="absolute inset-0 z-50 bg-nexus-dark-secondary flex flex-col animate-in fade-in duration-300">
          
          {/* Call Header */}
          <div className="w-full px-6 py-4 flex justify-between items-center bg-gradient-to-b from-black/40 to-transparent absolute top-0 left-0 z-10">
            <div className="flex items-center gap-2 text-white/80 bg-black/20 px-3 py-1 rounded-full backdrop-blur-md">
              <Shield size={14} />
              <span className="text-xs font-medium">End-to-end encrypted</span>
            </div>
            <div className="flex items-center gap-4">
              <button 
                onClick={handleAddParticipant}
                className="flex items-center gap-2 bg-nexus-teal/90 hover:bg-nexus-teal text-white px-4 py-2 rounded-full transition-all shadow-lg backdrop-blur-sm"
              >
                <UserPlus size={18} />
                <span className="text-sm font-semibold hidden sm:inline">Add</span>
              </button>
            </div>
          </div>

          {/* Main Call Grid */}
          <div className="flex-1 p-4 overflow-y-auto flex items-center justify-center">
            <div className={`grid ${getGridClass(participants.length)} gap-4 w-full max-w-6xl h-full max-h-full transition-all duration-500`}>
              {participants.map((p, idx) => (
                <div key={p.id} className="relative bg-gray-800 rounded-2xl overflow-hidden shadow-xl border border-gray-700 flex flex-col items-center justify-center group min-h-[200px]">
                   
                   {/* Video/Avatar Display */}
                   {activeCall === 'video' ? (
                     <div className="absolute inset-0 w-full h-full">
                       {/* Simulated Video Feed (Static image for demo) */}
                       <img 
                         src={p.avatar} 
                         className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" 
                         alt="Video Feed"
                       />
                       {/* Fake Camera UI Elements */}
                       <div className="absolute top-4 right-4">
                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.8)]"></div>
                       </div>
                     </div>
                   ) : (
                     <div className="relative z-10">
                        <div className="w-24 h-24 md:w-32 md:h-32 rounded-full p-1 border-2 border-nexus-teal relative">
                           <img src={p.avatar} className="w-full h-full rounded-full object-cover" />
                           <div className="absolute inset-0 border-4 border-nexus-teal/30 rounded-full animate-ping"></div>
                        </div>
                     </div>
                   )}

                   {/* Name Label */}
                   <div className="absolute bottom-4 left-4 z-20 flex flex-col text-shadow-sm">
                      <span className="text-white font-bold text-lg tracking-wide">{p.name}</span>
                      <span className="text-white/70 text-xs flex items-center gap-1">
                        {activeCall === 'voice' && <Mic size={10} />}
                        {callDuration > 0 ? formatDuration(callDuration) : 'Connecting...'}
                      </span>
                   </div>
                   
                   {/* Status Icons */}
                   <div className="absolute bottom-4 right-4 z-20 flex gap-2">
                      <div className="bg-black/40 backdrop-blur-md p-1.5 rounded-full text-white/80">
                        {activeCall === 'video' ? <Video size={16} /> : <Phone size={16} />}
                      </div>
                   </div>
                </div>
              ))}
            </div>
          </div>

          {/* Self View (PIP) */}
          <div className="absolute bottom-24 right-6 w-32 h-48 md:w-48 md:h-72 bg-black rounded-xl border border-gray-600 shadow-2xl overflow-hidden z-30 transition-all hover:scale-105">
             {!isCameraOff ? (
                <div className="w-full h-full bg-gray-800 relative">
                  <div className="absolute inset-0 flex items-center justify-center text-gray-500 text-xs">Camera Preview</div>
                   {/* In a real app, local video stream goes here */}
                  <div className="absolute bottom-2 left-2 text-white text-[10px] bg-black/50 px-2 py-0.5 rounded">You</div>
                </div>
             ) : (
                <div className="w-full h-full bg-gray-900 flex items-center justify-center flex-col gap-2 text-gray-500">
                  <VideoOff size={24} />
                  <span className="text-xs">Off</span>
                </div>
             )}
          </div>

          {/* Call Controls Footer */}
          <div className="w-full bg-nexus-dark/80 backdrop-blur-xl p-6 pb-8 flex items-center justify-center gap-6 md:gap-10 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.3)] z-40">
             <button 
               onClick={() => setIsMuted(!isMuted)}
               className={`p-4 rounded-full transition-all duration-200 shadow-lg transform active:scale-95 ${isMuted ? 'bg-white text-nexus-dark' : 'bg-gray-700/80 text-white hover:bg-gray-600'}`}
               title={isMuted ? "Unmute" : "Mute"}
             >
               {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
             </button>
             
             {activeCall === 'video' && (
               <button 
                 onClick={() => setIsCameraOff(!isCameraOff)}
                 className={`p-4 rounded-full transition-all duration-200 shadow-lg transform active:scale-95 ${isCameraOff ? 'bg-white text-nexus-dark' : 'bg-gray-700/80 text-white hover:bg-gray-600'}`}
                 title={isCameraOff ? "Turn Camera On" : "Turn Camera Off"}
               >
                 {isCameraOff ? <VideoOff size={24} /> : <Video size={24} />}
               </button>
             )}

             <button 
               onClick={endCall}
               className="p-5 rounded-full bg-red-500 text-white hover:bg-red-600 transform hover:scale-110 active:scale-95 transition-all shadow-xl shadow-red-500/30 ring-4 ring-red-500/20"
               title="End Call"
             >
               <PhoneOff size={32} fill="currentColor" />
             </button>
             
             <button 
                onClick={handleAddParticipant}
                className="p-4 rounded-full bg-gray-700/80 text-white hover:bg-gray-600 transition-all shadow-lg md:hidden"
                title="Add Participant"
             >
                <UserPlus size={24} />
             </button>
          </div>
        </div>
      )}

      {/* Main Chat Column */}
      <div className="flex-1 flex flex-col h-full relative min-w-0">
        {/* Chat Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-gray-50 border-b border-gray-200 shadow-sm z-10 h-[60px]">
            {showSearch ? (
            <div className="flex items-center w-full animate-in fade-in slide-in-from-top-2 duration-200 gap-2">
                <button onClick={() => { setShowSearch(false); setSearchQuery(''); }} className="text-gray-500 hover:bg-gray-200 p-2 rounded-full transition-colors">
                    <ArrowLeft size={20} />
                </button>
                <div className="flex-1 bg-gray-100 rounded-lg flex items-center px-3 py-1.5">
                    <Search size={16} className="text-gray-500" />
                    <input 
                        autoFocus
                        type="text" 
                        placeholder="Search messages..." 
                        className="flex-1 bg-transparent border-none focus:ring-0 text-sm ml-2 focus:outline-none"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    {searchQuery && (
                        <button onClick={() => setSearchQuery('')}>
                            <X size={16} className="text-gray-500" />
                        </button>
                    )}
                </div>
            </div>
            ) : (
            <>
                <div className="flex items-center gap-2 overflow-hidden">
                <button onClick={onBack} className="md:hidden p-2 -ml-2 text-gray-600 hover:bg-gray-200 rounded-full shrink-0 transition-colors">
                    <ArrowLeft size={20} />
                </button>
                
                <div 
                    className="flex items-center gap-3 cursor-pointer overflow-hidden hover:bg-gray-100 p-1 pr-2 rounded-lg transition-colors" 
                    onClick={() => setShowContactInfo(!showContactInfo)}
                >
                    <img src={chat.contact.avatar} alt={chat.contact.name} className={`w-10 h-10 rounded-full object-cover shrink-0 ${isBlocked ? 'grayscale' : ''}`} />
                    <div className="flex flex-col justify-center overflow-hidden">
                    <h2 className={`text-gray-800 font-semibold text-base leading-tight truncate ${isBlocked ? 'line-through opacity-60' : ''}`}>{chat.contact.name}</h2>
                    <span className="text-xs text-gray-500 truncate">
                        {isTyping ? (
                        <span className="text-nexus-teal font-medium animate-pulse">typing...</span>
                        ) : (
                           isBlocked ? 'Blocked' : (chat.contact.status || 'click for info')
                        )}
                    </span>
                    </div>
                </div>
                </div>

                <div className="flex items-center gap-1 md:gap-3 text-nexus-teal md:text-gray-600 shrink-0">
                <button onClick={() => handleCall('video')} className="p-2 hover:bg-gray-200 rounded-full transition-colors hidden sm:block" title="Video Call">
                    <Video size={20} className="md:text-gray-600" />
                </button>
                <button onClick={() => handleCall('voice')} className="p-2 hover:bg-gray-200 rounded-full transition-colors hidden sm:block" title="Voice Call">
                    <Phone size={20} className="md:text-gray-600" />
                </button>
                <div className="w-px h-6 bg-gray-300 hidden sm:block mx-1"></div>
                <button onClick={() => setShowSearch(true)} className="p-2 hover:bg-gray-200 rounded-full transition-colors" title="Search">
                    <Search size={20} className="text-gray-600" />
                </button>
                
                <div className="relative">
                    <button 
                    onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }} 
                    className={`p-2 rounded-full transition-colors ${showMenu ? 'bg-gray-200' : 'hover:bg-gray-200'}`}
                    >
                    <MoreVertical size={20} className="text-gray-600" />
                    </button>

                    {/* Dropdown Menu */}
                    {showMenu && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-100 animate-in fade-in zoom-in-95 duration-100 origin-top-right">
                        <button 
                        onClick={() => handleMenuAction(() => setShowContactInfo(true))}
                        className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                        >
                        <Info size={16} /> Contact info
                        </button>
                        <button 
                        onClick={() => handleMenuAction(() => onClearChat(chat.id))}
                        className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                        >
                        <Eraser size={16} /> Clear messages
                        </button>
                        <button 
                        onClick={() => handleMenuAction(() => onDeleteChat(chat.id))}
                        className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                        >
                        <Trash2 size={16} /> Delete chat
                        </button>
                    </div>
                    )}
                </div>
                </div>
            </>
            )}
        </div>

        {/* Messages Area */}
        <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 md:p-8 bg-chat-pattern scroll-smooth"
        >
            {/* Encryption Notice */}
            {!searchQuery && (
            <div className="flex justify-center mb-6">
                <div className="bg-[#ffeecd] text-[#54656f] text-[10px] md:text-xs px-3 py-1.5 rounded-lg shadow-sm text-center max-w-[90%] select-none">
                <span className="flex items-center justify-center gap-1">
                    <span className="text-[10px]"><Lock size={10} /></span> 
                    Messages are end-to-end encrypted. No one outside of this chat, not even Nexus, can read or listen to them.
                </span>
                </div>
            </div>
            )}

            {isBlocked && (
               <div className="flex justify-center mb-6">
                   <div className="bg-red-100 text-red-600 text-xs px-4 py-2 rounded-full shadow-sm">
                      You have blocked this contact. You cannot send or receive messages.
                   </div>
               </div>
            )}

            {filteredMessages.length === 0 && searchQuery && (
            <div className="text-center py-10 text-gray-500 bg-white/80 rounded-lg backdrop-blur-sm mx-10">
                No messages found for "{searchQuery}"
            </div>
            )}

            {filteredMessages.map((msg, index) => (
            <MessageBubble 
                key={msg.id} 
                message={msg} 
                showTail={index === 0 || filteredMessages[index-1].senderId !== msg.senderId}
            />
            ))}

            {isTyping && (
            <div className="flex justify-start mb-2 animate-pulse">
                <div className="bg-white rounded-lg rounded-tl-none px-4 py-3 shadow text-gray-500 text-sm flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
            </div>
            )}
            
            <div className="h-2" /> {/* Spacer at bottom */}
        </div>

        {/* Input Area */}
        {!isBlocked ? (
           <ChatInput onSendMessage={handleSend} isAiChat={chat.isAi} />
        ) : (
           <div className="bg-gray-100 p-4 text-center text-gray-500 text-sm border-t border-gray-200">
              You cannot message this contact. <button className="text-nexus-teal font-semibold hover:underline">Unblock</button>
           </div>
        )}
      </div>

      {/* Contact Info Sidebar (Right Side) */}
      {showContactInfo && (
        <div className="w-full md:w-[350px] border-l border-gray-200 bg-white h-full animate-in slide-in-from-right duration-300 absolute inset-0 md:relative z-20 md:z-0">
           <ProfileView 
              user={chat.contact}
              isOwnProfile={false}
              onClose={() => setShowContactInfo(false)}
           />
        </div>
      )}

    </div>
  );
};
