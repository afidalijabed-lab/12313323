import React, { useState } from 'react';
import { Chat, User, CallLog, Message } from '../types';
import { 
  LayoutDashboard, Users, MessageSquare, Video, Activity, 
  Search, Ban, Trash2, Edit, Check, X, LogOut, ShieldAlert,
  Eye, Lock
} from 'lucide-react';

interface AdminDashboardProps {
  chats: Chat[];
  callLogs: CallLog[];
  users: User[]; // Derived from chats + current user
  onExit: () => void;
  onDeleteUser: (userId: string) => void;
  onBlockUser: (userId: string) => void;
  onUpdateUser: (user: User) => void;
}

type AdminTab = 'overview' | 'users' | 'chats' | 'calls';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  chats, callLogs, users, onExit, onDeleteUser, onBlockUser, onUpdateUser 
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);

  // --- OVERVIEW STATS ---
  const totalMessages = chats.reduce((acc, chat) => acc + chat.messages.length, 0);
  const activeCalls = callLogs.filter(c => c.status === 'ongoing').length;
  const blockedUsers = users.filter(u => u.isBlocked).length;

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (u.phoneNumber && u.phoneNumber.includes(searchQuery))
  );

  const handleSaveUser = () => {
    if (editingUser) {
      onUpdateUser(editingUser);
      setEditingUser(null);
    }
  };

  const renderSidebar = () => (
    <div className="w-64 bg-gray-900 text-white flex flex-col h-full">
      <div className="p-6 flex items-center gap-3 border-b border-gray-800">
        <div className="bg-nexus-teal p-2 rounded-lg">
           <ShieldAlert size={24} className="text-white" />
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-wide">NEXUS ADMIN</h1>
          <p className="text-xs text-gray-400">Control Panel v1.0</p>
        </div>
      </div>

      <nav className="flex-1 py-6 px-3 space-y-1">
        <button 
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition-colors ${activeTab === 'overview' ? 'bg-nexus-teal text-white shadow-lg' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
        >
          <LayoutDashboard size={20} />
          <span>Overview</span>
        </button>
        <button 
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition-colors ${activeTab === 'users' ? 'bg-nexus-teal text-white shadow-lg' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
        >
          <Users size={20} />
          <span>User Management</span>
        </button>
        <button 
          onClick={() => setActiveTab('chats')}
          className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition-colors ${activeTab === 'chats' ? 'bg-nexus-teal text-white shadow-lg' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
        >
          <MessageSquare size={20} />
          <span>Chat Monitor</span>
        </button>
        <button 
          onClick={() => setActiveTab('calls')}
          className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition-colors ${activeTab === 'calls' ? 'bg-nexus-teal text-white shadow-lg' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
        >
          <Video size={20} />
          <span>Call Logs</span>
        </button>
      </nav>

      <div className="p-4 border-t border-gray-800">
        <button 
          onClick={onExit}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <LogOut size={20} />
          <span>Exit Admin Mode</span>
        </button>
      </div>
    </div>
  );

  const renderOverview = () => (
    <div className="p-8 animate-in fade-in duration-300">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">System Overview</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 text-sm font-medium">Total Users</h3>
            <Users className="text-blue-500" size={20} />
          </div>
          <p className="text-3xl font-bold text-gray-800">{users.length}</p>
          <p className="text-green-500 text-xs mt-2 flex items-center gap-1">
            <Activity size={12} /> +2 new today
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 text-sm font-medium">Messages Sent</h3>
            <MessageSquare className="text-purple-500" size={20} />
          </div>
          <p className="text-3xl font-bold text-gray-800">{totalMessages}</p>
          <p className="text-gray-400 text-xs mt-2">Across {chats.length} active chats</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 text-sm font-medium">Active Calls</h3>
            <Video className="text-green-500" size={20} />
          </div>
          <p className="text-3xl font-bold text-gray-800">{activeCalls}</p>
          <p className="text-gray-400 text-xs mt-2">Real-time sessions</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 text-sm font-medium">Blocked Users</h3>
            <Ban className="text-red-500" size={20} />
          </div>
          <p className="text-3xl font-bold text-gray-800">{blockedUsers}</p>
          <p className="text-red-400 text-xs mt-2">Restricted access</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4">Server Health</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">CPU Usage</span>
                <span className="text-gray-800 font-medium">45%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-nexus-teal h-2 rounded-full" style={{ width: '45%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Memory</span>
                <span className="text-gray-800 font-medium">62%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-500 h-2 rounded-full" style={{ width: '62%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Storage</span>
                <span className="text-gray-800 font-medium">28%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-purple-500 h-2 rounded-full" style={{ width: '28%' }}></div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 mb-4">Recent Activity</h3>
          <div className="space-y-3">
             {callLogs.slice(0, 3).map(log => (
                <div key={log.id} className="flex items-center justify-between text-sm border-b border-gray-50 pb-2 last:border-0">
                   <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-full ${log.type === 'video' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                         {log.type === 'video' ? <Video size={14}/> : <Activity size={14}/>}
                      </div>
                      <span className="text-gray-700">{log.type === 'video' ? 'Video' : 'Audio'} call ended</span>
                   </div>
                   <span className="text-gray-400 text-xs">{new Date(log.startTime).toLocaleTimeString()}</span>
                </div>
             ))}
             {chats.slice(0, 2).map(chat => (
                <div key={chat.id} className="flex items-center justify-between text-sm border-b border-gray-50 pb-2 last:border-0">
                   <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-full bg-purple-100 text-purple-600">
                         <MessageSquare size={14}/>
                      </div>
                      <span className="text-gray-700">New message in {chat.contact.name}</span>
                   </div>
                   <span className="text-gray-400 text-xs">Just now</span>
                </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="p-8 h-full flex flex-col animate-in fade-in duration-300">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">User Management</h2>
        <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 flex items-center gap-2 w-64">
          <Search size={18} className="text-gray-400" />
          <input 
            type="text" 
            placeholder="Search users..." 
            className="bg-transparent outline-none text-sm flex-1"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex-1">
        <div className="overflow-y-auto h-full">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 font-semibold text-gray-600">User</th>
                <th className="px-6 py-4 font-semibold text-gray-600">Phone / ID</th>
                <th className="px-6 py-4 font-semibold text-gray-600">Status</th>
                <th className="px-6 py-4 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={user.avatar} className="w-10 h-10 rounded-full object-cover border border-gray-200" />
                      <div>
                        <p className="font-medium text-gray-800">{user.name}</p>
                        <p className="text-gray-500 text-xs truncate max-w-[150px]">{user.about || 'No status'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{user.phoneNumber || user.id}</td>
                  <td className="px-6 py-4">
                    {user.isBlocked ? (
                      <span className="px-2 py-1 bg-red-100 text-red-600 rounded-full text-xs font-medium">Blocked</span>
                    ) : (
                      <span className="px-2 py-1 bg-green-100 text-green-600 rounded-full text-xs font-medium">Active</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setEditingUser(user)}
                        className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors" 
                        title="Edit"
                      >
                        <Edit size={16} />
                      </button>
                      <button 
                        onClick={() => onBlockUser(user.id)}
                        className={`p-2 hover:bg-orange-50 rounded-lg transition-colors ${user.isBlocked ? 'text-green-600' : 'text-orange-500'}`}
                        title={user.isBlocked ? "Unblock" : "Block"}
                      >
                        {user.isBlocked ? <Check size={16} /> : <Ban size={16} />}
                      </button>
                      {user.id !== 'me' && ( // Prevent deleting self
                        <button 
                           onClick={() => onDeleteUser(user.id)}
                           className="p-2 hover:bg-red-50 text-red-500 rounded-lg transition-colors" 
                           title="Delete"
                        >
                           <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl p-6 w-96 shadow-2xl">
            <h3 className="text-xl font-bold mb-4">Edit User</h3>
            <div className="space-y-4">
               <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Name</label>
                  <input 
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-nexus-teal"
                    value={editingUser.name}
                    onChange={e => setEditingUser({...editingUser, name: e.target.value})}
                  />
               </div>
               <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Status / About</label>
                  <input 
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-nexus-teal"
                    value={editingUser.about || ''}
                    onChange={e => setEditingUser({...editingUser, about: e.target.value})}
                  />
               </div>
               <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Phone</label>
                  <input 
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-nexus-teal"
                    value={editingUser.phoneNumber || ''}
                    onChange={e => setEditingUser({...editingUser, phoneNumber: e.target.value})}
                  />
               </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
               <button onClick={() => setEditingUser(null)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 rounded-lg">Cancel</button>
               <button onClick={handleSaveUser} className="px-4 py-2 bg-nexus-teal text-white rounded-lg hover:bg-teal-700">Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderChatMonitor = () => {
    const selectedChat = chats.find(c => c.id === selectedChatId);

    return (
      <div className="flex h-full animate-in fade-in duration-300">
         {/* List */}
         <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
            <div className="p-4 border-b border-gray-200 bg-gray-50">
               <h2 className="font-bold text-gray-800">Active Conversations</h2>
               <p className="text-xs text-gray-500 mt-1">Click to inspect</p>
            </div>
            <div className="flex-1 overflow-y-auto">
               {chats.map(chat => (
                  <div 
                    key={chat.id}
                    onClick={() => setSelectedChatId(chat.id)}
                    className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${selectedChatId === chat.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''}`}
                  >
                     <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-sm">{chat.contact.name}</span>
                        <span className="text-xs text-gray-400">{chat.messages.length} msgs</span>
                     </div>
                     <p className="text-xs text-gray-500 truncate">{chat.messages[chat.messages.length - 1]?.text || 'Empty chat'}</p>
                  </div>
               ))}
            </div>
         </div>

         {/* View */}
         <div className="flex-1 bg-gray-100 flex flex-col">
            {selectedChat ? (
               <>
                  <div className="p-4 bg-white border-b border-gray-200 flex justify-between items-center shadow-sm">
                     <div className="flex items-center gap-3">
                        <img src={selectedChat.contact.avatar} className="w-10 h-10 rounded-full" />
                        <div>
                           <h3 className="font-bold text-gray-800">Monitor: {selectedChat.contact.name}</h3>
                           <p className="text-xs text-gray-500">ID: {selectedChat.id}</p>
                        </div>
                     </div>
                     <div className="flex gap-2">
                         <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold flex items-center gap-1">
                            <Eye size={12} /> Spy Mode
                         </span>
                     </div>
                  </div>
                  <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-chat-pattern">
                     {selectedChat.messages.map(msg => (
                        <div key={msg.id} className={`flex ${msg.isOwn ? 'justify-end' : 'justify-start'}`}>
                           <div className={`max-w-lg p-3 rounded-lg shadow-sm text-sm ${msg.isOwn ? 'bg-green-100 rounded-tr-none' : 'bg-white rounded-tl-none'}`}>
                              <p className="text-xs font-bold mb-1 text-gray-500">{msg.isOwn ? 'User (You)' : selectedChat.contact.name}</p>
                              <p className="text-gray-800">{msg.text}</p>
                              <span className="text-[10px] text-gray-400 block text-right mt-1">{msg.timestamp.toLocaleTimeString()}</span>
                           </div>
                        </div>
                     ))}
                  </div>
               </>
            ) : (
               <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
                  <Lock size={48} className="mb-4 opacity-20" />
                  <p>Select a conversation to monitor</p>
               </div>
            )}
         </div>
      </div>
    );
  };

  const renderCallLogs = () => (
    <div className="p-8 h-full flex flex-col animate-in fade-in duration-300">
       <h2 className="text-2xl font-bold text-gray-800 mb-6">Global Call Logs</h2>
       
       <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex-1">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 font-semibold text-gray-600">Type</th>
                <th className="px-6 py-4 font-semibold text-gray-600">Participants</th>
                <th className="px-6 py-4 font-semibold text-gray-600">Start Time</th>
                <th className="px-6 py-4 font-semibold text-gray-600">Duration</th>
                <th className="px-6 py-4 font-semibold text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
               {callLogs.length === 0 && (
                  <tr>
                     <td colSpan={5} className="px-6 py-10 text-center text-gray-400">No call records found.</td>
                  </tr>
               )}
               {callLogs.map(log => (
                  <tr key={log.id} className="hover:bg-gray-50">
                     <td className="px-6 py-4">
                        <div className={`flex items-center gap-2 font-medium ${log.type === 'video' ? 'text-blue-600' : 'text-green-600'}`}>
                           {log.type === 'video' ? <Video size={16} /> : <Activity size={16} />}
                           <span className="capitalize">{log.type} Call</span>
                        </div>
                     </td>
                     <td className="px-6 py-4">
                        <div className="flex -space-x-2 overflow-hidden">
                           {log.participants.map((p, i) => (
                              <span key={i} className="inline-block px-2 py-1 bg-gray-200 rounded-md text-xs border border-white z-10">
                                 {p}
                              </span>
                           ))}
                        </div>
                     </td>
                     <td className="px-6 py-4 text-gray-600">{new Date(log.startTime).toLocaleString()}</td>
                     <td className="px-6 py-4 text-gray-600 font-mono">
                        {Math.floor(log.durationSeconds / 60)}:{(log.durationSeconds % 60).toString().padStart(2, '0')}
                     </td>
                     <td className="px-6 py-4">
                        {log.status === 'ongoing' ? (
                           <span className="px-2 py-1 bg-green-100 text-green-600 rounded-full text-xs animate-pulse">Live</span>
                        ) : (
                           <span className="px-2 py-1 bg-gray-100 text-gray-500 rounded-full text-xs">Completed</span>
                        )}
                     </td>
                  </tr>
               ))}
            </tbody>
          </table>
       </div>
    </div>
  );

  return (
    <div className="flex w-full h-screen bg-gray-50 font-sans">
      {renderSidebar()}
      <div className="flex-1 overflow-hidden relative">
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'users' && renderUsers()}
        {activeTab === 'chats' && renderChatMonitor()}
        {activeTab === 'calls' && renderCallLogs()}
      </div>
    </div>
  );
};
