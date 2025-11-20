import { Chat, User } from './types';

export const CURRENT_USER: User = {
  id: 'me',
  name: 'You',
  avatar: 'https://picsum.photos/200/200?random=999',
  status: 'Available',
  about: 'Busy building the future 🚀',
  phoneNumber: '+1 (555) 019-2834'
};

export const GEMINI_USER: User = {
  id: 'gemini',
  name: 'Nexus AI',
  avatar: 'https://api.iconify.design/logos:google-gemini.svg',
  status: 'Always online',
  about: 'Powered by Google Gemini API. Here to assist you.',
  phoneNumber: '∞'
};

const createMockMessage = (text: string, isOwn: boolean, minutesAgo: number = 0): any => ({
  id: Math.random().toString(36).substr(2, 9),
  text,
  senderId: isOwn ? 'me' : 'other',
  timestamp: new Date(Date.now() - minutesAgo * 60000),
  status: 'read',
  isOwn
});

export const INITIAL_CHATS: Chat[] = [
  {
    id: '1',
    contact: GEMINI_USER,
    messages: [
      createMockMessage("Hello! I am Nexus AI, powered by Gemini. How can I help you today?", false, 10),
    ],
    unreadCount: 1,
    lastMessageTimestamp: new Date(Date.now() - 10 * 60000),
    isAi: true
  },
  {
    id: '2',
    contact: { 
      id: 'u2', 
      name: 'Alice Freeman', 
      avatar: 'https://picsum.photos/200/200?random=1', 
      status: 'Busy',
      about: 'Can\'t talk, Nexus only.',
      phoneNumber: '+1 (555) 123-4567'
    },
    messages: [
      createMockMessage("Hey, are we still on for lunch?", false, 60),
      createMockMessage("Yes, absolutely! 1pm at the usual place?", true, 55),
      createMockMessage("Perfect. See you then!", false, 50),
    ],
    unreadCount: 0,
    lastMessageTimestamp: new Date(Date.now() - 50 * 60000)
  },
  {
    id: '3',
    contact: { 
      id: 'u3', 
      name: 'Tech Squad 🚀', 
      avatar: 'https://picsum.photos/200/200?random=2', 
      status: 'Group',
      about: 'Coding all night long.',
      phoneNumber: 'Group - 5 participants'
    },
    messages: [
      createMockMessage("Did anyone check the latest PR?", false, 120),
      createMockMessage("I'm reviewing it now.", true, 110),
    ],
    unreadCount: 0,
    lastMessageTimestamp: new Date(Date.now() - 110 * 60000)
  },
  {
    id: '4',
    contact: { 
      id: 'u4', 
      name: 'Mom', 
      avatar: 'https://picsum.photos/200/200?random=3', 
      status: 'At the gym',
      about: 'Living life!',
      phoneNumber: '+1 (555) 987-6543'
    },
    messages: [
      createMockMessage("Call me when you get home.", false, 300),
    ],
    unreadCount: 1,
    lastMessageTimestamp: new Date(Date.now() - 300 * 60000)
  },
  {
    id: '5',
    contact: { 
      id: 'u5', 
      name: 'Sarah Designer', 
      avatar: 'https://picsum.photos/200/200?random=4', 
      status: 'Designing...',
      about: 'Pixels perfect.',
      phoneNumber: '+1 (555) 456-7890'
    },
    messages: [
        createMockMessage("Here are the new mockups.", false, 1440),
        createMockMessage("Looks great!", true, 1430)
    ],
    unreadCount: 0,
    lastMessageTimestamp: new Date(Date.now() - 1430 * 60000)
  }
];