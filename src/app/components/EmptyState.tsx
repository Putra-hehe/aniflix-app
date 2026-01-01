import React from 'react';
import { User } from 'lucide-react';

interface EmptyStateProps {
  message: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const EmptyState: React.FC<EmptyStateProps> = ({ message, action }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 bg-gray-800 rounded-full flex items-center justify-center mb-4">
        <User className="w-8 h-8 text-gray-600" />
      </div>
      <p className="text-gray-400 text-center mb-4">{message}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="bg-[#E50914] text-white px-6 py-2 rounded hover:bg-[#c11119] transition-colors"
        >
          {action.label}
        </button>
      )}
    </div>
  );
};
