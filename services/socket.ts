
import { Message } from '../types';

// Simple mock event emitter
class MockSocket {
  private listeners: { [key: string]: Function[] } = {};

  on(event: string, callback: Function) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event: string) {
    delete this.listeners[event];
  }

  emit(event: string, data: any) {
    // In a real app, this goes to server. 
    // Here, we simulate loopback for 'new_message' locally via App.tsx handling,
    // or we can rely on the 'api' service updating local storage and triggering React updates.
    // For this demo, we won't do much here since the API service handles the state updates directly
    // and we are not doing true multi-client sync in this browser-only preview.
    console.log(`[MockSocket] Emitting ${event}`, data);
  }
  
  // Helper to simulate receiving a message from "server"
  simulateReceiveMessage(msg: Message) {
      if (this.listeners['new_message']) {
          this.listeners['new_message'].forEach(cb => cb(msg));
      }
  }
}

export const socket = new MockSocket();

export const connectSocket = () => {
  console.log('Socket connected (Mock)');
};

export const disconnectSocket = () => {
  console.log('Socket disconnected (Mock)');
};

export const joinChat = (chatId: string) => {
  console.log(`Joined chat ${chatId} (Mock)`);
};

export const leaveChat = (chatId: string) => {
  console.log(`Left chat ${chatId} (Mock)`);
};

export const sendTyping = (chatId: string, isTyping: boolean) => {
  console.log(`Typing in ${chatId}: ${isTyping} (Mock)`);
};
