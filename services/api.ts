
import { User, Chat, Message, CallLog } from '../types';
import { INITIAL_CHATS, CURRENT_USER, GEMINI_USER } from '../constants';

// --- LOCAL STORAGE HELPERS ---
const load = <T>(key: string, fallback: T): T => {
  const stored = localStorage.getItem(key);
  return stored ? JSON.parse(stored) : fallback;
};

const save = (key: string, data: any) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Initialize data if empty
if (!localStorage.getItem('nexus_chats')) {
  save('nexus_chats', INITIAL_CHATS);
}
if (!localStorage.getItem('nexus_users')) {
  // Create some mock users from the initial chats
  const mockUsers = [CURRENT_USER, GEMINI_USER, ...INITIAL_CHATS.map(c => c.contact)];
  // Dedup by ID
  const uniqueUsers = Array.from(new Map(mockUsers.map(user => [user.id, user])).values());
  save('nexus_users', uniqueUsers);
}
if (!localStorage.getItem('nexus_logs')) {
  save('nexus_logs', []);
}

export const api = {
  // --- USER ---
  initUser: async (userData: Partial<User>): Promise<User> => {
    // In this local version, we just return the current user or update it
    let users = load<User[]>('nexus_users', []);
    const existing = users.find(u => u.id === 'me');
    if (existing) return existing;
    
    const newUser = { ...CURRENT_USER, ...userData, id: 'me' };
    users.push(newUser);
    save('nexus_users', users);
    return newUser;
  },

  getUsers: async (): Promise<User[]> => {
    return load<User[]>('nexus_users', []);
  },

  updateUser: async (id: string, data: Partial<User>): Promise<User> => {
    let users = load<User[]>('nexus_users', []);
    users = users.map(u => u.id === id ? { ...u, ...data } : u);
    save('nexus_users', users);
    
    // Also update chats if contact details changed
    let chats = load<Chat[]>('nexus_chats', []);
    chats = chats.map(c => c.contact.id === id ? { ...c, contact: { ...c.contact, ...data } } : c);
    save('nexus_chats', chats);

    return users.find(u => u.id === id) as User;
  },

  toggleBlockUser: async (id: string): Promise<User> => {
    let users = load<User[]>('nexus_users', []);
    let target = users.find(u => u.id === id);
    if (target) {
      target.isBlocked = !target.isBlocked;
      save('nexus_users', users);
      
      // Update in chats too
      let chats = load<Chat[]>('nexus_chats', []);
      chats = chats.map(c => c.contact.id === id ? { ...c, contact: { ...c.contact, isBlocked: target?.isBlocked } } : c);
      save('nexus_chats', chats);
    }
    return target as User;
  },

  deleteUser: async (id: string): Promise<void> => {
    let users = load<User[]>('nexus_users', []);
    users = users.filter(u => u.id !== id);
    save('nexus_users', users);
  },

  // --- CHATS ---
  getChats: async (): Promise<Chat[]> => {
    const chats = load<Chat[]>('nexus_chats', []);
    // Ensure dates are parsed back to Date objects
    return chats.map(c => ({
        ...c,
        lastMessageTimestamp: new Date(c.lastMessageTimestamp),
        messages: c.messages.map(m => ({ ...m, timestamp: new Date(m.timestamp) }))
    })).sort((a, b) => b.lastMessageTimestamp.getTime() - a.lastMessageTimestamp.getTime());
  },

  createChat: async (contactName: string): Promise<Chat> => {
    let chats = load<Chat[]>('nexus_chats', []);
    const newChat: Chat = {
        id: Math.random().toString(36).substr(2, 9),
        contact: {
            id: Math.random().toString(36).substr(2, 9),
            name: contactName,
            avatar: `https://picsum.photos/200/200?random=${Math.random()}`,
            status: 'Available',
            phoneNumber: `+1 555 ${Math.floor(Math.random() * 10000)}`
        },
        messages: [],
        unreadCount: 0,
        lastMessageTimestamp: new Date()
    };
    chats.unshift(newChat);
    save('nexus_chats', chats);
    
    // Add to users list too
    let users = load<User[]>('nexus_users', []);
    users.push(newChat.contact);
    save('nexus_users', users);

    return newChat;
  },

  deleteChat: async (id: string): Promise<void> => {
    let chats = load<Chat[]>('nexus_chats', []);
    chats = chats.filter(c => c.id !== id);
    save('nexus_chats', chats);
  },

  clearChat: async (id: string): Promise<void> => {
    let chats = load<Chat[]>('nexus_chats', []);
    chats = chats.map(c => c.id === id ? { ...c, messages: [] } : c);
    save('nexus_chats', chats);
  },

  // --- MESSAGES ---
  getMessages: async (chatId: string): Promise<Message[]> => {
    const chats = load<Chat[]>('nexus_chats', []);
    const chat = chats.find(c => c.id === chatId);
    if (!chat) return [];
    return chat.messages.map(m => ({ ...m, timestamp: new Date(m.timestamp) }));
  },

  sendMessage: async (data: { chatId: string, text: string, senderId: string, isOwn: boolean }): Promise<Message> => {
    let chats = load<Chat[]>('nexus_chats', []);
    
    const newMessage: Message = {
        id: Math.random().toString(36).substr(2, 9),
        text: data.text,
        senderId: data.senderId,
        timestamp: new Date(),
        status: 'sent',
        isOwn: data.isOwn,
        chatId: data.chatId
    };

    chats = chats.map(c => {
        if (c.id === data.chatId) {
            return {
                ...c,
                messages: [...c.messages, newMessage],
                lastMessage: newMessage.text,
                lastMessageTimestamp: newMessage.timestamp,
                unreadCount: data.isOwn ? 0 : c.unreadCount + 1
            };
        }
        return c;
    });
    save('nexus_chats', chats);
    
    return newMessage;
  },

  // --- CALLS ---
  getCallLogs: async (): Promise<CallLog[]> => {
    const logs = load<CallLog[]>('nexus_logs', []);
    return logs.map(l => ({ ...l, startTime: new Date(l.startTime) }));
  },

  startCall: async (data: any): Promise<{id: string}> => {
    let logs = load<CallLog[]>('nexus_logs', []);
    const newLog: CallLog = {
        id: Math.random().toString(36).substr(2, 9),
        type: data.type,
        participants: data.participants,
        startTime: new Date(),
        durationSeconds: 0,
        status: 'ongoing'
    };
    logs.unshift(newLog);
    save('nexus_logs', logs);
    return { id: newLog.id };
  },

  endCall: async (id: string, duration: number): Promise<void> => {
    let logs = load<CallLog[]>('nexus_logs', []);
    logs = logs.map(l => l.id === id ? { ...l, status: 'completed', durationSeconds: duration } : l);
    save('nexus_logs', logs);
  }
};
