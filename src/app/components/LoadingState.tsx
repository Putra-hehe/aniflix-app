import React from 'react';

export const LoadingState: React.FC = () => {
  return (
    <div className="py-16 px-4">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {[...Array(12)].map((_, i) => (
          <div key={i} className="animate-pulse">
            <div className="aspect-[2/3] bg-gray-800 rounded"></div>
            <div className="mt-2 h-4 bg-gray-800 rounded w-3/4"></div>
            <div className="mt-1 h-3 bg-gray-800 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    </div>
  );
};
