import React, { useState } from 'react';
import { HeroBanner } from '../components/HeroBanner';
import { CategoryCarousel } from '../components/CategoryCarousel';
import { MovieDetail } from '../components/MovieDetail';
import { mockMovies, categories } from '../data/mockData';
import { Movie } from '../types';
import { useAuth } from '../context/AuthContext';
import { EmptyState } from '../components/EmptyState';

export const HomePage: React.FC = () => {
  const { user } = useAuth();
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const featuredMovie = mockMovies[0];

  const handlePlayMovie = (movieId: string) => {
    console.log('Play movie:', movieId);
    // TODO: Implement video player
  };

  const handleShowInfo = (movieId: string) => {
    const movie = mockMovies.find((m) => m.movieId === movieId);
    if (movie) {
      setSelectedMovie(movie);
      setShowDetail(true);
    }
  };

  const handlePlayFromBanner = () => {
    handlePlayMovie(featuredMovie.movieId);
  };

  const handleInfoFromBanner = () => {
    handleShowInfo(featuredMovie.movieId);
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero Banner */}
      <HeroBanner
        movie={featuredMovie}
        onPlayClick={handlePlayFromBanner}
        onInfoClick={handleInfoFromBanner}
      />

      {/* Category Carousels */}
      <div className="relative -mt-32 z-10">
        {categories.map((category) => (
          <CategoryCarousel
            key={category.id}
            title={category.title}
            movies={category.movies}
            onPlay={handlePlayMovie}
            onInfo={handleShowInfo}
          />
        ))}

        {/* My List - Shows only for logged in users */}
        <div className="py-8 px-4 md:px-8">
          <h2 className="mb-4">My List</h2>
          {user ? (
            <CategoryCarousel
              title=""
              movies={mockMovies.slice(0, 3)}
              onPlay={handlePlayMovie}
              onInfo={handleShowInfo}
            />
          ) : (
            <EmptyState
              message="Login untuk menyimpan film favorit Anda"
              action={{
                label: 'Login Sekarang',
                onClick: () => {
                  // Will trigger login modal from header
                  console.log('Login click');
                },
              }}
            />
          )}
        </div>

        {/* Continue Watching - Shows only for logged in users */}
        <div className="py-8 px-4 md:px-8">
          <h2 className="mb-4">Continue Watching</h2>
          {user ? (
            <CategoryCarousel
              title=""
              movies={mockMovies.slice(2, 5)}
              onPlay={handlePlayMovie}
              onInfo={handleShowInfo}
            />
          ) : (
            <EmptyState
              message="Login untuk melanjutkan tontonan Anda"
            />
          )}
        </div>
      </div>

      {/* Movie Detail Modal */}
      {showDetail && selectedMovie && (
        <MovieDetail
          movie={selectedMovie}
          onClose={() => setShowDetail(false)}
          onPlay={() => handlePlayMovie(selectedMovie.movieId)}
        />
      )}
    </div>
  );
};
