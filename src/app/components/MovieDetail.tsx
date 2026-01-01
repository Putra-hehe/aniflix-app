import React from 'react';
import { X, Play, Plus, Star } from 'lucide-react';
import { Movie } from '../types';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

interface MovieDetailProps {
  movie: Movie;
  onClose: () => void;
  onPlay: () => void;
}

export const MovieDetail: React.FC<MovieDetailProps> = ({ movie, onClose, onPlay }) => {
  const { user } = useAuth();

  const handleAddToList = () => {
    if (!user) {
      toast.error('Silakan login untuk menambahkan ke My List');
      return;
    }
    // TODO: Implement Firestore add to watchlist
    toast.success(`${movie.title} ditambahkan ke My List`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 overflow-y-auto">
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-gray-900 rounded-lg max-w-4xl w-full overflow-hidden">
          {/* Header with backdrop */}
          <div className="relative h-[50vh] md:h-[60vh]">
            <img
              src={movie.backdrop}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent"></div>
            
            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-10 h-10 bg-black/60 rounded-full flex items-center justify-center hover:bg-black/80 transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>

            {/* Title and buttons */}
            <div className="absolute bottom-8 left-8 right-8">
              <h1 className="text-4xl md:text-5xl mb-4">{movie.title}</h1>
              
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  onClick={onPlay}
                  className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded hover:bg-gray-200 transition-all"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>Putar</span>
                </button>

                <button
                  onClick={handleAddToList}
                  className="flex items-center gap-2 bg-gray-700/80 text-white px-6 py-3 rounded hover:bg-gray-600 transition-all"
                >
                  <Plus className="w-5 h-5" />
                  <span>My List</span>
                </button>
              </div>
            </div>
          </div>

          {/* Movie Info */}
          <div className="p-8 space-y-6">
            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-1 text-[#E50914]">
                <Star className="w-4 h-4 fill-current" />
                {movie.rating}
              </span>
              <span className="text-gray-400">{movie.year}</span>
              <span className="text-gray-400">{movie.duration}</span>
              <span className="px-2 py-1 border border-gray-600 text-xs text-gray-300">
                {movie.type === 'series' ? 'Series' : 'Movie'}
              </span>
            </div>

            <div>
              <h3 className="mb-2 text-gray-400">Sinopsis</h3>
              <p className="text-gray-300 leading-relaxed">{movie.description}</p>
            </div>

            <div>
              <h3 className="mb-2 text-gray-400">Genre</h3>
              <div className="flex flex-wrap gap-2">
                {movie.genres.map((genre) => (
                  <span
                    key={genre}
                    className="px-3 py-1 bg-gray-800 text-gray-300 rounded-full text-sm"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            </div>

            {/* Placeholder untuk data tambahan dari Firestore */}
            <div className="pt-6 border-t border-gray-800">
              <h3 className="mb-3 text-gray-400">Rekomendasi Lainnya</h3>
              <p className="text-sm text-gray-500">
                Konten rekomendasi akan muncul dari Firestore
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
