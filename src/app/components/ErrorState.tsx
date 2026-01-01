import React from 'react';
import { X } from 'lucide-react';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ message, onRetry }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 bg-red-900/20 rounded-full flex items-center justify-center mb-4">
        <X className="w-8 h-8 text-red-500" />
      </div>
      <p className="text-gray-400 text-center mb-4">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="bg-[#E50914] text-white px-6 py-2 rounded hover:bg-[#c11119] transition-colors"
        >
          Coba Lagi
        </button>
      )}
    </div>
  );
};
