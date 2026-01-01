import React from 'react';
import { Play, Info, Plus } from 'lucide-react';
import { Movie } from '../types';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

interface HeroBannerProps {
  movie: Movie;
  onPlayClick: () => void;
  onInfoClick: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ movie, onPlayClick, onInfoClick }) => {
  const { user } = useAuth();

  const handleAddToList = () => {
    if (!user) {
      toast.error('Silakan login untuk menambahkan ke My List');
      return;
    }
    // TODO: Implement Firestore add to watchlist
    toast.success('Ditambahkan ke My List');
  };

  return (
    <div className="relative h-[80vh] w-full">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={movie.backdrop}
          alt={movie.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
      </div>

      {/* Content */}
      <div className="relative container mx-auto px-4 h-full flex items-center">
        <div className="max-w-2xl space-y-4">
          <h1 className="text-5xl md:text-6xl lg:text-7xl">{movie.title}</h1>
          
          <div className="flex items-center gap-4 text-sm">
            <span className="text-[#E50914]">{movie.rating} ★</span>
            <span>{movie.year}</span>
            <span>{movie.duration}</span>
            <span className="px-2 py-1 border border-gray-600 text-xs">
              {movie.type === 'series' ? 'Series' : 'Movie'}
            </span>
          </div>

          <p className="text-lg text-gray-300 max-w-xl">
            {movie.description}
          </p>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={onPlayClick}
              className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded hover:bg-gray-200 transition-all transform hover:scale-105"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Putar</span>
            </button>

            <button
              onClick={onInfoClick}
              className="flex items-center gap-2 bg-gray-700/80 text-white px-6 py-3 rounded hover:bg-gray-600 transition-all"
            >
              <Info className="w-5 h-5" />
              <span>Selengkapnya</span>
            </button>

            <button
              onClick={handleAddToList}
              className="flex items-center gap-2 bg-transparent border-2 border-white/60 text-white px-4 py-2.5 rounded hover:border-white hover:bg-white/10 transition-all"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2 mt-4">
            {movie.genres.map((genre) => (
              <span
                key={genre}
                className="text-xs text-gray-400"
              >
                {genre}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
