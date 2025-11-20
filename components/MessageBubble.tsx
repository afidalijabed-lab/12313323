import React from 'react';
import { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
  showTail?: boolean;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, showTail = true }) => {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`flex w-full mb-1 ${message.isOwn ? 'justify-end' : 'justify-start'}`}>
      <div className={`
        relative max-w-[85%] md:max-w-[65%] rounded-lg px-2 py-1 shadow-[0_1px_0.5px_rgba(0,0,0,0.13)]
        ${message.isOwn ? 'bg-nexus-outgoing rounded-tr-none' : 'bg-nexus-incoming rounded-tl-none'}
      `}>
        {/* Tail SVG for aesthetics */}
        {showTail && message.isOwn && (
           <span className="absolute -right-2 top-0 w-2 h-3 overflow-hidden">
             <svg viewBox="0 0 10 10" className="w-full h-full text-nexus-outgoing fill-current block">
               <path d="M0,0 L10,0 L0,10 Z" />
             </svg>
           </span>
        )}
        {showTail && !message.isOwn && (
           <span className="absolute -left-2 top-0 w-2 h-3 overflow-hidden">
             <svg viewBox="0 0 10 10" className="w-full h-full text-nexus-incoming fill-current block">
                <path d="M0,0 L10,0 L10,10 Z" />
             </svg>
           </span>
        )}

        <div className="px-1 pt-1 pb-4 text-sm text-gray-800 leading-relaxed whitespace-pre-wrap break-words">
          {message.text}
        </div>
        
        <div className="absolute right-2 bottom-1 flex items-center gap-1 select-none">
          <span className="text-[10px] text-gray-500">
            {formatTime(message.timestamp)}
          </span>
          {message.isOwn && (
             <span className={`text-[10px] ${message.status === 'read' ? 'text-blue-500' : 'text-gray-500'}`}>
               {/* Double Tick SVG */}
               <svg viewBox="0 0 16 11" width="16" height="11" className="w-3 h-3 fill-current">
                 <path d="M11.5,0 L16,4.5 L11.5,9 L10.5,8 L14,4.5 L10.5,1 L11.5,0 Z M6,0 L10.5,4.5 L6,9 L5,8 L8.5,4.5 L5,1 L6,0 Z M4.5,4.5 L3,3 L0,6 L1.5,7.5 L4.5,4.5 Z" />
               </svg>
             </span>
          )}
        </div>
      </div>
    </div>
  );
};