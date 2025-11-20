import React, { useState, useRef, useEffect } from 'react';
import { Chat, User } from '../types';
import { 
  MessageSquare, 
  Users, 
  CircleDashed, 
  Search, 
  ListFilter,
  MoreVertical,
  Settings,
  LogOut,
  Plus,
  ArrowLeft,
  ShieldAlert
} from 'lucide-react';
import { ProfileView } from './ProfileView';
import { StatusModal, Story } from './StatusModal';

interface SidebarProps {
  chats: Chat[];
  activeChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onCreateChat: () => void;
  isMobile: boolean;
  currentUser: User;
  onUpdateUser: (user: User) => void;
}

type SidebarTab = 'chats' | 'status' | 'communities' | 'profile';

export const Sidebar: React.FC<SidebarProps> = ({ 
  chats, 
  activeChatId, 
  onSelectChat, 
  onCreateChat, 
  isMobile,
  currentUser,
  onUpdateUser
}) => {
  const [activeTab, setActiveTab] = useState<SidebarTab>('chats');
  const [searchQuery, setSearchQuery] = useState('');
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // --- STATUS STATE ---
  const [myStories, setMyStories] = useState<Story[]>([]);
  const [statusModal, setStatusModal] = useState<{
    isOpen: boolean;
    mode: 'create' | 'view';
    stories?: Story[];
    initialIndex?: number;
    userAvatar?: string;
    userName?: string;
  }>({ isOpen: false, mode: 'view' });

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredChats = chats.filter(chat => {
    const matchesSearch = chat.contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      chat.messages[chat.messages.length - 1]?.text.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = showUnreadOnly ? chat.unreadCount > 0 : true;
    
    return matchesSearch && matchesFilter;
  }).sort((a, b) => b.lastMessageTimestamp.getTime() - a.lastMessageTimestamp.getTime());

  const formatTime = (date: Date) => {
    const now = new Date();
    if (date.getDate() === now.getDate() && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    if (now.getTime() - date.getTime() < 7 * 24 * 60 * 60 * 1000) {
      return date.toLocaleDateString([], { weekday: 'short' });
    }
    return date.toLocaleDateString([], { day: '2-digit', month: '2-digit', year: '2-digit' });
  };

  const handleMenuAction = (action: string) => {
    if (action === 'Profile settings') {
      setActiveTab('profile');
    } else {
      alert(`${action} feature coming soon!`);
    }
    setShowMenu(false);
  };

  const handleCreateStory = (story: Story) => {
    setMyStories(prev => [...prev, story]);
  };

  const openStatusView = (stories: Story[], userAvatar: string, userName: string) => {
    setStatusModal({
        isOpen: true,
        mode: 'view',
        stories,
        initialIndex: 0,
        userAvatar,
        userName
    });
  };

  const renderHeader = () => (
    <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-200 shrink-0">
      <div className="flex items-center gap-4">
        <img 
          src={currentUser.avatar} 
          alt="My Profile" 
          className="w-10 h-10 rounded-full cursor-pointer hover:opacity-80 transition-opacity border border-gray-200"
          onClick={() => setActiveTab('profile')}
        />
        <span className="font-semibold text-gray-700 hidden md:block">Nexus Chat</span>
      </div>
      <div className="flex items-center gap-1 md:gap-3 text-gray-600">
        <button 
          onClick={() => setActiveTab('communities')} 
          className={`hover:bg-gray-200 p-2 rounded-full transition-colors ${activeTab === 'communities' ? 'bg-gray-200 text-nexus-teal' : ''}`} 
          title="Communities"
        >
            <Users size={20} />
        </button>
        <button 
          onClick={() => setActiveTab('status')} 
          className={`hover:bg-gray-200 p-2 rounded-full transition-colors ${activeTab === 'status' ? 'bg-gray-200 text-nexus-teal' : ''}`} 
          title="Status"
        >
            <CircleDashed size={20} />
        </button>
        <button 
          onClick={() => { setActiveTab('chats'); onCreateChat(); }} 
          className="hover:bg-gray-200 p-2 rounded-full transition-colors" 
          title="New Chat"
        >
            <MessageSquare size={20} />
        </button>
        
        <div className="relative" ref={menuRef}>
          <button 
            onClick={() => setShowMenu(!showMenu)} 
            className={`hover:bg-gray-200 p-2 rounded-full transition-colors ${showMenu ? 'bg-gray-200' : ''}`} 
            title="Menu"
          >
              <MoreVertical size={20} />
          </button>
          
          {showMenu && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-md shadow-xl border border-gray-100 z-50 animate-in fade-in zoom-in-95 duration-100 origin-top-right overflow-hidden">
              <button onClick={() => { setActiveTab('chats'); onCreateChat(); }} className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3">
                <MessageSquare size={16} /> New group
              </button>
              <button onClick={() => handleMenuAction('Starred Messages')} className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3">
                <CircleDashed size={16} /> Starred messages
              </button>
              <button onClick={() => handleMenuAction('Settings')} className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3">
                <Settings size={16} /> Settings
              </button>
              <button onClick={() => handleMenuAction('Profile settings')} className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-3">
                <Users size={16} /> Profile
              </button>
              <div className="border-t border-gray-100 my-1"></div>
              <button onClick={() => handleMenuAction('Log out')} className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 flex items-center gap-3">
                <LogOut size={16} /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderSearch = () => (
    <div className="px-3 py-2 border-b border-gray-100 bg-white shrink-0">
      <div className="flex items-center gap-2">
        <div className="flex-1 flex items-center bg-gray-100 rounded-lg px-3 py-1.5">
          <Search size={18} className="text-gray-500 min-w-[18px]" />
          <input 
            type="text" 
            placeholder="Search or start new chat" 
            className="w-full bg-transparent border-none focus:ring-0 text-sm ml-3 placeholder-gray-500 focus:outline-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <button 
          onClick={() => setShowUnreadOnly(!showUnreadOnly)}
          className={`p-2 rounded-full transition-colors ${showUnreadOnly ? 'bg-nexus-teal text-white shadow-md' : 'text-gray-500 hover:bg-gray-100'}`}
          title={showUnreadOnly ? "Show all chats" : "Filter unread chats"}
        >
          <ListFilter size={20} />
        </button>
      </div>
    </div>
  );

  const renderChatList = () => (
    <div className="flex-1 overflow-y-auto custom-scrollbar">
      {filteredChats.map((chat) => {
        const lastMsg = chat.messages[chat.messages.length - 1];
        const isBlocked = chat.contact.isBlocked;
        return (
          <div 
            key={chat.id}
            onClick={() => onSelectChat(chat.id)}
            className={`flex items-center px-3 py-3 cursor-pointer transition-colors hover:bg-gray-50 border-b border-gray-50
              ${activeChatId === chat.id ? 'bg-gray-100' : ''}
            `}
          >
            <div className="relative shrink-0">
                <img src={chat.contact.avatar} alt={chat.contact.name} className={`w-12 h-12 rounded-full object-cover ${isBlocked ? 'grayscale' : ''}`} />
                {chat.isAi && (
                  <div className="absolute -bottom-1 -right-1 bg-blue-500 text-white text-[10px] px-1 rounded shadow-sm border border-white">
                    AI
                  </div>
                )}
                {isBlocked && (
                   <div className="absolute inset-0 bg-black/30 rounded-full flex items-center justify-center">
                      <ShieldAlert size={16} className="text-red-500" />
                   </div>
                )}
            </div>
            
            <div className="ml-3 flex-1 min-w-0">
              <div className="flex justify-between items-baseline">
                <h3 className={`text-base truncate ${chat.unreadCount > 0 ? 'font-semibold text-gray-900' : 'text-gray-800'} ${isBlocked ? 'text-red-500 line-through' : ''}`}>
                  {chat.contact.name}
                </h3>
                <span className={`text-xs whitespace-nowrap ${chat.unreadCount > 0 ? 'text-nexus-teal font-semibold' : 'text-gray-500'}`}>
                  {lastMsg ? formatTime(chat.lastMessageTimestamp) : ''}
                </span>
              </div>
              <div className="flex justify-between items-center mt-1">
                <p className={`text-sm truncate flex-1 mr-2 ${chat.unreadCount > 0 ? 'font-semibold text-gray-800' : 'text-gray-500'}`}>
                    {lastMsg?.isOwn && <span className="mr-1 text-blue-400">✓✓</span>}
                    {isBlocked ? <span className="text-red-400 italic">Blocked</span> : (lastMsg?.text || 'No messages yet')}
                </p>
                {chat.unreadCount > 0 && (
                  <span className="bg-nexus-teal text-white text-xs font-bold h-5 min-w-[20px] px-1.5 rounded-full flex items-center justify-center animate-pulse">
                    {chat.unreadCount}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {filteredChats.length === 0 && (
        <div className="p-8 text-center text-gray-500 text-sm flex flex-col items-center gap-4">
          <p>{showUnreadOnly ? "No unread chats." : "No chats found."}</p>
          <button 
            onClick={onCreateChat}
            className="text-nexus-teal font-semibold hover:underline"
          >
            Start a new chat
          </button>
        </div>
      )}
    </div>
  );

  const renderStatusTab = () => {
    // Mock data for other users' status
    const otherStatuses = [
        { 
          id: 's1', name: 'Alice Freeman', avatar: 'https://picsum.photos/200/200?random=1', time: '10 minutes ago',
          stories: [{ id: 'st1', type: 'text' as const, content: 'Loving the new Nexus update! 🚀', background: 'bg-purple-600', timestamp: new Date() }]
        },
        { 
          id: 's2', name: 'Tech Squad', avatar: 'https://picsum.photos/200/200?random=2', time: 'Today, 10:23 AM',
          stories: [{ id: 'st2', type: 'image' as const, content: 'https://picsum.photos/400/800', timestamp: new Date() }]
        }
    ];

    return (
      <div className="flex-1 overflow-y-auto bg-white animate-in fade-in duration-200">
        <div className="px-4 py-3 flex items-center justify-between bg-nexus-teal text-white shadow-sm mb-2">
           <h2 className="font-semibold">Status</h2>
           <button onClick={() => setActiveTab('chats')} className="hover:bg-teal-700 p-1 rounded"><ArrowLeft size={20}/></button>
        </div>
        
        {/* My Status */}
        <div 
          className="flex items-center px-4 py-3 hover:bg-gray-50 cursor-pointer group"
          onClick={() => {
             if (myStories.length > 0) {
                openStatusView(myStories, currentUser.avatar, 'You');
             } else {
                setStatusModal({ isOpen: true, mode: 'create' });
             }
          }}
        >
           <div className="relative">
               <img src={currentUser.avatar} className={`w-12 h-12 rounded-full object-cover ${myStories.length > 0 ? 'border-2 border-nexus-teal p-0.5' : ''}`} />
               {myStories.length === 0 && (
                  <div className="absolute bottom-0 right-0 bg-green-500 rounded-full p-0.5 border-2 border-white">
                      <Plus size={14} className="text-white" />
                  </div>
               )}
           </div>
           <div className="ml-3 flex-1">
               <h3 className="text-gray-800 font-semibold">My Status</h3>
               <p className="text-xs text-gray-500">{myStories.length > 0 ? `${myStories.length} updates` : 'Click to add status update'}</p>
           </div>
           
           {/* Floating Add Button if stories exist */}
           {myStories.length > 0 && (
              <button 
                onClick={(e) => {
                   e.stopPropagation();
                   setStatusModal({ isOpen: true, mode: 'create' });
                }}
                className="p-2 bg-gray-100 rounded-full text-nexus-teal hover:bg-gray-200"
              >
                  <Plus size={18} />
              </button>
           )}
        </div>
  
        <div className="px-4 py-2 text-xs font-semibold text-nexus-teal uppercase tracking-wider mt-2">Recent updates</div>
        
        {otherStatuses.map(s => (
          <div 
            key={s.id} 
            className="flex items-center px-4 py-3 hover:bg-gray-50 cursor-pointer"
            onClick={() => openStatusView(s.stories, s.avatar, s.name)}
          >
              <div className="p-0.5 rounded-full border-2 border-nexus-teal">
                 <img src={s.avatar} className="w-10 h-10 rounded-full object-cover border border-white" />
              </div>
              <div className="ml-3">
                  <h3 className="text-gray-800 font-medium">{s.name}</h3>
                  <p className="text-xs text-gray-500">{s.time}</p>
              </div>
          </div>
        ))}

        <StatusModal 
          isOpen={statusModal.isOpen}
          mode={statusModal.mode}
          stories={statusModal.stories}
          initialIndex={statusModal.initialIndex}
          userAvatar={statusModal.userAvatar}
          userName={statusModal.userName}
          onClose={() => setStatusModal(prev => ({ ...prev, isOpen: false }))}
          onCreateStory={handleCreateStory}
        />
      </div>
    );
  }

  const renderCommunitiesTab = () => (
    <div className="flex-1 overflow-y-auto bg-white animate-in fade-in duration-200">
      <div className="px-4 py-3 flex items-center justify-between bg-nexus-teal text-white shadow-sm mb-2">
         <h2 className="font-semibold">Communities</h2>
         <button onClick={() => setActiveTab('chats')} className="hover:bg-teal-700 p-1 rounded"><ArrowLeft size={20}/></button>
      </div>

      <div className="p-4 flex flex-col items-center text-center border-b border-gray-100 pb-6">
         <div className="bg-gray-200 rounded-xl p-4 mb-3">
            <Users size={48} className="text-gray-500" />
         </div>
         <h3 className="text-lg font-bold text-gray-800 mb-1">Introducing Communities</h3>
         <p className="text-sm text-gray-500 mb-4 max-w-xs">Easily organize your related groups and send announcements. Now, your communities, like neighborhoods or schools, can have their own space.</p>
         <button className="bg-nexus-teal text-white px-6 py-2 rounded-full text-sm font-semibold hover:bg-teal-700 transition-colors">
            Start your community
         </button>
      </div>
    </div>
  );

  // If Profile tab is active
  if (activeTab === 'profile') {
    return (
      <div className="flex flex-col h-full bg-white border-r border-gray-200 w-full md:w-[400px] lg:w-[450px]">
        <ProfileView 
          user={currentUser} 
          isOwnProfile={true} 
          onClose={() => setActiveTab('chats')}
          onUpdateUser={onUpdateUser}
          className="animate-in slide-in-from-left duration-300"
        />
      </div>
    );
  }

  // Default View (Header + Tab Content)
  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200 w-full md:w-[400px] lg:w-[450px]">
      {renderHeader()}
      
      {activeTab === 'chats' && (
        <>
          {renderSearch()}
          {renderChatList()}
        </>
      )}
      
      {activeTab === 'status' && renderStatusTab()}
      {activeTab === 'communities' && renderCommunitiesTab()}
    </div>
  );
};