import { GoogleGenAI, Chat, Content } from "@google/genai";
import { Message } from '../types';

// Initialize the Gemini AI client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash';

/**
 * Transforms internal message history into Gemini API compatible Content format.
 */
const transformHistoryToGemini = (messages: Message[]): Content[] => {
  // Limit context to last 20 messages to save tokens and keep context relevant
  const recentMessages = messages.slice(-20);
  
  return recentMessages.map(msg => ({
    role: msg.isOwn ? 'user' : 'model',
    parts: [{ text: msg.text }]
  }));
};

export const getGeminiReply = async (currentHistory: Message[], userMessageText: string): Promise<string> => {
  try {
    // 1. Prepare history
    const history = transformHistoryToGemini(currentHistory);

    // 2. Create chat session
    const chat: Chat = ai.chats.create({
      model: MODEL_NAME,
      history: history,
      config: {
        systemInstruction: "You are Nexus AI, a helpful, friendly, and intelligent assistant inside a chat application. Keep responses concise and conversational, suitable for a messaging app format (like WhatsApp). Do not use markdown headers often, plain text with emojis is preferred.",
      },
    });

    // 3. Send message
    const response = await chat.sendMessage({
      message: userMessageText
    });

    // 4. Extract text
    const text = response.text;
    return text || "I'm having trouble thinking right now.";
    
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, I am currently offline or experiencing high traffic. Please try again later.";
  }
};