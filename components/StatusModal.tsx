import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Image as ImageIcon, Type, ChevronLeft, ChevronRight } from 'lucide-react';

export interface Story {
  id: string;
  type: 'image' | 'text';
  content: string; // Image URL or Text content
  background?: string; // For text stories
  timestamp: Date;
}

interface StatusModalProps {
  isOpen: boolean;
  mode: 'create' | 'view';
  stories?: Story[]; // For view mode
  initialIndex?: number; // For view mode
  userAvatar?: string; // For view mode header
  userName?: string; // For view mode header
  onClose: () => void;
  onCreateStory?: (story: Story) => void;
}

const COLORS = ['bg-purple-600', 'bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-gray-700', 'bg-pink-600'];

export const StatusModal: React.FC<StatusModalProps> = ({ 
  isOpen, mode, stories = [], initialIndex = 0, userAvatar, userName, onClose, onCreateStory 
}) => {
  // --- CREATE MODE STATE ---
  const [createType, setCreateType] = useState<'text' | 'image'>('text');
  const [text, setText] = useState('');
  const [bgColor, setBgColor] = useState(COLORS[0]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- VIEW MODE STATE ---
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [progress, setProgress] = useState(0);
  
  // Reset view state when opening
  useEffect(() => {
    if (isOpen && mode === 'view') {
      setCurrentIndex(initialIndex);
      setProgress(0);
    }
  }, [isOpen, mode, initialIndex]);

  // Timer for View Mode
  useEffect(() => {
    let interval: any;
    if (isOpen && mode === 'view' && stories.length > 0) {
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            if (currentIndex < stories.length - 1) {
              setCurrentIndex(c => c + 1);
              return 0;
            } else {
              clearInterval(interval);
              onClose();
              return 100;
            }
          }
          return prev + 2; // Speed of progress
        });
      }, 100); // Update every 100ms
    }
    return () => clearInterval(interval);
  }, [isOpen, mode, currentIndex, stories.length, onClose]);

  if (!isOpen) return null;

  // --- CREATE HANDLERS ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setCreateType('image');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSendStory = () => {
    if (onCreateStory) {
      const newStory: Story = {
        id: Math.random().toString(36).substr(2, 9),
        type: createType,
        content: createType === 'text' ? text : (selectedImage || ''),
        background: createType === 'text' ? bgColor : undefined,
        timestamp: new Date(),
      };
      onCreateStory(newStory);
      // Reset
      setText('');
      setSelectedImage(null);
      onClose();
    }
  };

  // --- VIEW HANDLERS ---
  const handleNext = () => {
    if (currentIndex < stories.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setProgress(0);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setProgress(0);
    } else {
        // Loop back to start or close? Close for now.
        setProgress(0);
    }
  };

  // --- RENDER CREATE MODE ---
  if (mode === 'create') {
    return (
      <div className="fixed inset-0 z-50 bg-black flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 text-white z-10">
          <button onClick={onClose}><X size={28} /></button>
          <h2 className="font-semibold text-lg">Add to Status</h2>
          <div className="w-7"></div> {/* Spacer */}
        </div>

        {/* Canvas */}
        <div className={`flex-1 relative flex items-center justify-center ${createType === 'text' ? bgColor : 'bg-gray-900'}`}>
          
          {createType === 'text' ? (
            <textarea
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type a status..."
              className="w-full max-w-2xl bg-transparent text-white text-center text-3xl md:text-5xl font-bold outline-none resize-none px-8 placeholder-white/50"
              rows={4}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-4">
               {selectedImage ? (
                  <img src={selectedImage} alt="Preview" className="max-w-full max-h-full object-contain" />
               ) : (
                  <div className="text-white flex flex-col items-center gap-4">
                     <ImageIcon size={48} />
                     <p>No image selected</p>
                  </div>
               )}
            </div>
          )}
          
          {/* Color Picker (Text Mode Only) */}
          {createType === 'text' && (
             <div className="absolute bottom-24 flex gap-3 overflow-x-auto max-w-full px-4 py-2">
                {COLORS.map(c => (
                    <button 
                       key={c} 
                       onClick={() => setBgColor(c)}
                       className={`w-8 h-8 rounded-full border-2 ${c} ${bgColor === c ? 'border-white scale-110' : 'border-transparent'}`} 
                    />
                ))}
             </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="bg-black/80 p-4 flex items-center justify-between">
           <div className="flex gap-4">
              <button 
                onClick={() => setCreateType('text')}
                className={`p-2 rounded-full ${createType === 'text' ? 'bg-gray-700 text-white' : 'text-gray-400'}`}
              >
                  <Type size={24} />
              </button>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className={`p-2 rounded-full ${createType === 'image' ? 'bg-gray-700 text-white' : 'text-gray-400'}`}
              >
                  <ImageIcon size={24} />
              </button>
              <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={handleImageUpload} />
           </div>

           <button 
             onClick={handleSendStory}
             disabled={!text && !selectedImage}
             className="bg-nexus-teal text-white w-12 h-12 rounded-full flex items-center justify-center hover:bg-teal-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
           >
              <Send size={24} className="ml-1" />
           </button>
        </div>
      </div>
    );
  }

  // --- RENDER VIEW MODE ---
  const currentStory = stories[currentIndex];
  if (!currentStory) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center animate-in fade-in duration-200">
      <div className="relative w-full h-full md:w-[450px] bg-gray-900 shadow-2xl overflow-hidden md:rounded-xl">
        
        {/* Progress Bars */}
        <div className="absolute top-2 left-2 right-2 z-20 flex gap-1">
           {stories.map((s, idx) => (
              <div key={s.id} className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
                 <div 
                    className="h-full bg-white transition-all duration-100 ease-linear"
                    style={{ 
                        width: idx < currentIndex ? '100%' : idx === currentIndex ? `${progress}%` : '0%' 
                    }}
                 />
              </div>
           ))}
        </div>

        {/* Header */}
        <div className="absolute top-6 left-0 right-0 px-4 py-2 flex justify-between items-center z-20">
           <div className="flex items-center gap-3">
               <img src={userAvatar} className="w-10 h-10 rounded-full border border-white/50" />
               <div className="flex flex-col">
                  <span className="text-white font-semibold text-sm">{userName}</span>
                  <span className="text-white/70 text-xs">{new Date(currentStory.timestamp).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</span>
               </div>
           </div>
           <button onClick={onClose} className="text-white/80 hover:text-white"><X size={24} /></button>
        </div>

        {/* Navigation Overlay */}
        <div className="absolute inset-0 flex z-10">
           <div className="flex-1 h-full cursor-pointer" onClick={handlePrev}></div>
           <div className="flex-1 h-full cursor-pointer" onClick={handleNext}></div>
        </div>

        {/* Content Display */}
        <div className={`w-full h-full flex items-center justify-center ${currentStory.type === 'text' ? currentStory.background || 'bg-gray-800' : 'bg-black'}`}>
            {currentStory.type === 'image' ? (
                <img src={currentStory.content} className="w-full h-full object-contain" />
            ) : (
                <p className="text-white text-3xl font-bold text-center px-8 whitespace-pre-wrap">
                    {currentStory.content}
                </p>
            )}
        </div>

      </div>
    </div>
  );
};