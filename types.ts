export interface User {
  id: string; // Matches MongoDB _id
  name: string;
  avatar: string;
  status?: string;
  about?: string;
  phoneNumber?: string;
  isBlocked?: boolean; 
  isAdmin?: boolean;
}

export interface Message {
  id: string; // Matches MongoDB _id
  text: string;
  senderId: string;
  timestamp: Date;
  status: 'sent' | 'delivered' | 'read';
  isOwn: boolean;
  chatId?: string;
}

export interface Chat {
  id: string;
  contact: User;
  messages: Message[];
  unreadCount: number;
  lastMessageTimestamp: Date;
  isAi?: boolean;
  lastMessage?: string; 
}

export interface CallLog {
  id: string;
  type: 'voice' | 'video';
  participants: string[]; 
  startTime: Date;
  durationSeconds: number;
  status: 'completed' | 'missed' | 'ongoing';
}

export enum Tab {
  CHATS = 'CHATS',
  STATUS = 'STATUS',
  CALLS = 'CALLS',
  COMMUNITIES = 'COMMUNITIES'
}