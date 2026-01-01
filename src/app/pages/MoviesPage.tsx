import React, { useState } from 'react';
import { CategoryCarousel } from '../components/CategoryCarousel';
import { MovieDetail } from '../components/MovieDetail';
import { mockMovies } from '../data/mockData';
import { Movie } from '../types';

export const MoviesPage: React.FC = () => {
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const moviesList = mockMovies.filter((m) => m.type === 'movie');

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

  return (
    <div className="min-h-screen bg-black text-white pt-24">
      <div className="container mx-auto">
        <h1 className="px-4 md:px-8 mb-8">Movies</h1>

        <CategoryCarousel
          title="Action Movies"
          movies={moviesList}
          onPlay={handlePlayMovie}
          onInfo={handleShowInfo}
        />

        <CategoryCarousel
          title="Thriller Movies"
          movies={moviesList}
          onPlay={handlePlayMovie}
          onInfo={handleShowInfo}
        />

        <CategoryCarousel
          title="Sci-Fi Movies"
          movies={moviesList}
          onPlay={handlePlayMovie}
          onInfo={handleShowInfo}
        />
      </div>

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
