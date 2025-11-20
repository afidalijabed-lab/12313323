import React from 'react';
import { Lock } from 'lucide-react';

export const EmptyState: React.FC = () => {
  return (
    <div className="hidden md:flex flex-col items-center justify-center h-full bg-gray-100 border-b-8 border-nexus-teal">
      <div className="flex flex-col items-center max-w-md text-center px-10">
        <img 
           src="https://ouch-cdn2.icons8.com/B-O5K17zK84Fj92Q-qF7Z8K8b7L5hD0c3.png" // Placeholder illustration
           alt="Nexus Chat Web"
           className="w-64 h-64 object-contain opacity-80 mb-8"
           onError={(e) => {
             e.currentTarget.src = "https://picsum.photos/400/300?grayscale&blur=2";
           }}
        />
        <h1 className="text-3xl font-light text-gray-700 mb-4">Nexus Chat Web</h1>
        <p className="text-gray-500 mb-8 text-sm leading-6">
          Send and receive messages without keeping your phone online.<br/>
          Use Nexus Chat on up to 4 linked devices and 1 phone.
        </p>
      </div>
      
      <div className="mt-auto mb-10 flex items-center gap-2 text-gray-400 text-xs">
        <Lock size={12} />
        <span>End-to-end encrypted</span>
      </div>
    </div>
  );
};