import React, { useState } from 'react';
import { Play, Plus, Info, Star } from 'lucide-react';
import { Movie } from '../types';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

interface MovieCardProps {
  movie: Movie;
  onPlay: (movieId: string) => void;
  onInfo: (movieId: string) => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, onPlay, onInfo }) => {
  const { user } = useAuth();
  const [isHovered, setIsHovered] = useState(false);

  const handleAddToList = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      toast.error('Silakan login untuk menambahkan ke My List');
      return;
    }
    // TODO: Implement Firestore add to watchlist
    toast.success(`${movie.title} ditambahkan ke My List`);
  };

  return (
    <div
      className="relative group cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onInfo(movie.movieId)}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded transition-transform duration-300 group-hover:scale-105">
        <img
          src={movie.thumbnail}
          alt={movie.title}
          className="w-full h-full object-cover"
        />
        
        {/* Overlay on hover */}
        <div className={`absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent transition-opacity duration-300 ${
          isHovered ? 'opacity-100' : 'opacity-0'
        }`}>
          <div className="absolute bottom-0 left-0 right-0 p-4 space-y-2">
            <h3 className="text-sm line-clamp-1">{movie.title}</h3>
            
            <div className="flex items-center gap-2 text-xs text-gray-300">
              <span className="flex items-center gap-1">
                <Star className="w-3 h-3 fill-[#E50914] text-[#E50914]" />
                {movie.rating}
              </span>
              <span>•</span>
              <span>{movie.year}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onPlay(movie.movieId);
                }}
                className="flex items-center justify-center w-8 h-8 bg-white rounded-full hover:bg-gray-200 transition-colors"
              >
                <Play className="w-4 h-4 text-black fill-current" />
              </button>

              <button
                onClick={handleAddToList}
                className="flex items-center justify-center w-8 h-8 bg-gray-800/80 rounded-full hover:bg-gray-700 transition-colors border border-gray-600"
              >
                <Plus className="w-4 h-4 text-white" />
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onInfo(movie.movieId);
                }}
                className="flex items-center justify-center w-8 h-8 bg-gray-800/80 rounded-full hover:bg-gray-700 transition-colors border border-gray-600"
              >
                <Info className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
