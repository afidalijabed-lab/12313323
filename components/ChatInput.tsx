import React, { useState, useRef, useEffect } from 'react';
import { Smile, Paperclip, Mic, Send, Plus, Image, FileText, Camera, X, Video } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  isAiChat?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isAiChat }) => {
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);

  // Close popups on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setShowEmojiPicker(false);
        setShowAttachments(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSend = () => {
    if (message.trim()) {
      onSendMessage(message.trim());
      setMessage('');
      setShowEmojiPicker(false);
      setShowAttachments(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const addEmoji = (emoji: string) => {
    setMessage(prev => prev + emoji);
    // Don't close picker to allow multiple emojis
  };

  const handleAttachmentClick = (type: string) => {
    alert(`Attaching ${type} (Demo)`);
    setShowAttachments(false);
  };

  const handleMicClick = () => {
    // Simulate recording
    const originalPlaceholder = inputRef.current?.placeholder;
    if (inputRef.current) {
        inputRef.current.value = "🎤 Recording... (Simulated)";
        inputRef.current.disabled = true;
    }
    
    setTimeout(() => {
        if (inputRef.current) {
            inputRef.current.value = "";
            inputRef.current.disabled = false;
            inputRef.current.focus();
        }
        onSendMessage("🎤 Voice Message (0:05)");
    }, 1500);
  };

  const emojis = ["😀", "😂", "😍", "🥰", "😎", "🤔", "😐", "🙄", "😥", "😭", "😱", "😡", "👍", "👎", "👏", "🙌", "🤝", "🎉", "🔥", "❤️", "💔", "⭐", "✅", "❌", "💩", "👻", "💀", "👽", "🤖", "🎃", "😺", "🙈"];

  return (
    <div className="bg-gray-100 px-2 py-2 flex items-center gap-2 md:gap-3 border-t border-gray-200 sticky bottom-0 z-20" ref={pickerRef}>
      
      {/* Emoji Picker Popover */}
      {showEmojiPicker && (
        <div className="absolute bottom-20 left-2 bg-white rounded-lg shadow-xl border border-gray-200 p-3 w-72 grid grid-cols-8 gap-1 z-30 animate-in fade-in slide-in-from-bottom-2">
          {emojis.map(e => (
            <button key={e} onClick={() => addEmoji(e)} className="hover:bg-gray-100 p-1.5 rounded text-xl transition-colors flex items-center justify-center">
              {e}
            </button>
          ))}
        </div>
      )}

      {/* Attachment Menu Popover */}
      {showAttachments && (
        <div className="absolute bottom-20 left-12 bg-white rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.15)] border border-gray-100 p-2 flex flex-col gap-2 w-48 z-30 animate-in fade-in slide-in-from-bottom-4">
          <button onClick={() => handleAttachmentClick('Image')} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 rounded-lg text-gray-700 text-sm transition-colors">
            <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600">
                <Image size={18} />
            </div>
            <span>Photos & Videos</span>
          </button>
          <button onClick={() => handleAttachmentClick('Camera')} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 rounded-lg text-gray-700 text-sm transition-colors">
            <div className="w-8 h-8 rounded-full bg-pink-100 flex items-center justify-center text-pink-600">
                <Camera size={18} />
            </div>
            <span>Camera</span>
          </button>
          <button onClick={() => handleAttachmentClick('Document')} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 rounded-lg text-gray-700 text-sm transition-colors">
            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                <FileText size={18} />
            </div>
            <span>Document</span>
          </button>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center gap-1 md:gap-2 text-gray-600">
        <button 
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          className={`p-2 hover:bg-gray-200 rounded-full transition-colors hidden md:block ${showEmojiPicker ? 'bg-gray-200 text-nexus-teal' : ''}`}
        >
          {showEmojiPicker ? <X size={24} /> : <Smile size={24} />}
        </button>
        <button 
          onClick={() => setShowAttachments(!showAttachments)}
          className={`p-2 hover:bg-gray-200 rounded-full transition-colors ${showAttachments ? 'bg-gray-200 rotate-45' : ''}`}
        >
          <Plus size={24} className="transition-transform duration-200" />
        </button>
      </div>

      {/* Input Field */}
      <div className="flex-1 bg-white rounded-lg flex items-center px-4 py-2 shadow-sm focus-within:ring-1 focus-within:ring-gray-300 transition-shadow">
        <input
          ref={inputRef}
          type="text"
          className="flex-1 bg-transparent border-none outline-none text-gray-800 placeholder-gray-500 text-base"
          placeholder={isAiChat ? "Ask Nexus AI anything..." : "Type a message"}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          onClick={() => { setShowEmojiPicker(false); setShowAttachments(false); }}
        />
      </div>

      {/* Send / Mic Button */}
      <button 
        onClick={message.trim() ? handleSend : handleMicClick}
        className={`p-3 rounded-full transition-all duration-200 flex items-center justify-center
          ${message.trim() ? 'bg-nexus-teal text-white hover:bg-teal-600 shadow-md scale-100' : 'bg-transparent text-gray-600 hover:bg-gray-200 scale-100'}
        `}
      >
        {message.trim() ? <Send size={20} /> : <Mic size={24} />}
      </button>
    </div>
  );
};