import React, { useState, useRef } from 'react';
import { User } from '../types';
import { ArrowLeft, Edit2, Camera, Phone, Mail, Shield, ThumbsDown, Trash2, Check, Upload } from 'lucide-react';

interface ProfileViewProps {
  user: User;
  isOwnProfile: boolean;
  onClose: () => void;
  onUpdateUser?: (updatedUser: User) => void;
  className?: string;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ user, isOwnProfile, onClose, onUpdateUser, className = '' }) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingAbout, setIsEditingAbout] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editAbout, setEditAbout] = useState(user.about || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveName = () => {
    if (onUpdateUser && editName.trim() !== '') {
      onUpdateUser({ ...user, name: editName });
    }
    setIsEditingName(false);
  };

  const handleSaveAbout = () => {
    if (onUpdateUser) {
      onUpdateUser({ ...user, about: editAbout });
    }
    setIsEditingAbout(false);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && onUpdateUser) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onUpdateUser({ ...user, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className={`flex flex-col h-full bg-gray-100 overflow-hidden ${className}`}>
      {/* Header */}
      <div className="px-4 py-3 flex items-center gap-3 bg-nexus-teal text-white shadow-md shrink-0">
        <button onClick={onClose} className="hover:bg-teal-700 p-1 rounded-full transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h2 className="font-semibold text-lg">{isOwnProfile ? 'Profile' : 'Contact Info'}</h2>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        
        {/* Avatar Section */}
        <div className="bg-white py-8 mb-3 shadow-sm flex flex-col items-center justify-center relative group">
          <div 
            className={`relative w-40 h-40 md:w-48 md:h-48 ${isOwnProfile ? 'cursor-pointer' : ''}`}
            onClick={() => isOwnProfile && fileInputRef.current?.click()}
          >
            <img 
              src={user.avatar} 
              alt={user.name} 
              className="w-full h-full rounded-full object-cover shadow-lg hover:opacity-90 transition-opacity"
            />
            {isOwnProfile && (
              <>
                <div className="absolute inset-0 bg-black/40 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="text-white mb-2" size={24} />
                  <span className="text-white text-xs uppercase font-semibold text-center">Change<br/>Profile Photo</span>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  hidden 
                  accept="image/*" 
                  onChange={handleFileChange} 
                />
              </>
            )}
          </div>
          {isOwnProfile && (
             <p className="text-gray-500 text-xs mt-4">Click photo to upload new image</p>
          )}
        </div>

        {/* Name Section */}
        <div className="bg-white px-6 py-4 mb-3 shadow-sm">
          <span className="text-nexus-teal text-sm font-medium mb-1 block">Name</span>
          <div className="flex items-center justify-between gap-2">
            {isEditingName ? (
              <div className="flex items-center w-full gap-2">
                <input 
                  type="text" 
                  value={editName} 
                  onChange={(e) => setEditName(e.target.value)}
                  className="flex-1 border-b-2 border-nexus-teal focus:outline-none pb-1 text-gray-800"
                  autoFocus
                />
                <button onClick={handleSaveName} className="text-gray-500 hover:bg-gray-100 p-2 rounded-full">
                  <Check size={20} />
                </button>
              </div>
            ) : (
              <>
                <h3 className="text-lg text-gray-800 leading-normal">{user.name}</h3>
                {isOwnProfile && (
                  <button onClick={() => setIsEditingName(true)} className="text-gray-400 hover:text-nexus-teal transition-colors">
                    <Edit2 size={18} />
                  </button>
                )}
              </>
            )}
          </div>
          {isOwnProfile && (
            <p className="text-xs text-gray-500 mt-2">
              This is not your username or pin. This name will be visible to your Nexus contacts.
            </p>
          )}
        </div>

        {/* About Section */}
        <div className="bg-white px-6 py-4 mb-3 shadow-sm">
          <span className="text-nexus-teal text-sm font-medium mb-1 block">About</span>
          <div className="flex items-center justify-between gap-2">
            {isEditingAbout ? (
              <div className="flex items-center w-full gap-2">
                <input 
                  type="text" 
                  value={editAbout} 
                  onChange={(e) => setEditAbout(e.target.value)}
                  className="flex-1 border-b-2 border-nexus-teal focus:outline-none pb-1 text-gray-800"
                  autoFocus
                />
                <button onClick={handleSaveAbout} className="text-gray-500 hover:bg-gray-100 p-2 rounded-full">
                  <Check size={20} />
                </button>
              </div>
            ) : (
              <>
                <p className="text-base text-gray-800">{user.about || 'Available'}</p>
                {isOwnProfile && (
                  <button onClick={() => setIsEditingAbout(true)} className="text-gray-400 hover:text-nexus-teal transition-colors">
                    <Edit2 size={18} />
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Contact Details (Phone) */}
        <div className="bg-white px-6 py-4 mb-3 shadow-sm">
           <span className="text-nexus-teal text-sm font-medium mb-1 block">Phone number</span>
           <div className="flex items-center gap-4">
              <p className="text-base text-gray-800 flex-1">{user.phoneNumber || '+1 (555) 000-0000'}</p>
              {!isOwnProfile && (
                  <div className="flex gap-3">
                    <button className="p-2 bg-gray-100 rounded-full text-nexus-teal hover:bg-gray-200 transition-colors">
                        <Phone size={18} />
                    </button>
                    <button className="p-2 bg-gray-100 rounded-full text-nexus-teal hover:bg-gray-200 transition-colors">
                        <Mail size={18} />
                    </button>
                  </div>
              )}
           </div>
        </div>

        {/* Action Buttons (Only for Contacts) */}
        {!isOwnProfile && (
          <div className="bg-white px-6 py-4 mb-8 shadow-sm flex flex-col gap-4">
             <button className="flex items-center gap-4 text-red-500 hover:bg-red-50 p-2 -ml-2 rounded-lg transition-colors font-medium text-sm w-full text-left">
                <Shield size={20} />
                <span>Block {user.name}</span>
             </button>
             <button className="flex items-center gap-4 text-red-500 hover:bg-red-50 p-2 -ml-2 rounded-lg transition-colors font-medium text-sm w-full text-left">
                <ThumbsDown size={20} />
                <span>Report contact</span>
             </button>
             <button className="flex items-center gap-4 text-red-500 hover:bg-red-50 p-2 -ml-2 rounded-lg transition-colors font-medium text-sm w-full text-left">
                <Trash2 size={20} />
                <span>Delete chat</span>
             </button>
          </div>
        )}
        
        {/* Footer Spacer */}
        <div className="h-8"></div>
      </div>
    </div>
  );
};