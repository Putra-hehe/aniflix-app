import React, { useState } from 'react';
import { CategoryCarousel } from '../components/CategoryCarousel';
import { MovieDetail } from '../components/MovieDetail';
import { mockMovies } from '../data/mockData';
import { Movie } from '../types';

export const SeriesPage: React.FC = () => {
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const seriesMovies = mockMovies.filter((m) => m.type === 'series');

  const handlePlayMovie = (movieId: string) => {
    console.log('Play series:', movieId);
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
        <h1 className="px-4 md:px-8 mb-8">Series</h1>

        <CategoryCarousel
          title="Trending Series"
          movies={seriesMovies}
          onPlay={handlePlayMovie}
          onInfo={handleShowInfo}
        />

        <CategoryCarousel
          title="Popular Series"
          movies={seriesMovies}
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
