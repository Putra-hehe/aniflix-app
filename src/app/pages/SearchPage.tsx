import React, { useState } from 'react';
import { mockMovies } from '../data/mockData';
import { Movie } from '../types';
import { MovieCard } from '../components/MovieCard';
import { MovieDetail } from '../components/MovieDetail';

/**
 * Search page for Streamflix.
 *
 * This page enables users to search across all movies and series in the
 * application. A text input filters the `mockMovies` array by
 * matching the query string against the movie title. Results are
 * displayed using the existing `MovieCard` component. When a result
 * is clicked the `MovieDetail` modal is shown. This component
 * integrates with the global navigation so that the search icon in
 * the header opens this page.
 */
export const SearchPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  // Filter movies based on the query. If the query is empty or
  // whitespace, return an empty array to avoid showing all movies by
  // default.
  const filteredMovies = query.trim()
    ? mockMovies.filter((m) =>
        m.title.toLowerCase().includes(query.toLowerCase()),
      )
    : [];

  const handlePlayMovie = (movieId: string) => {
    // Placeholder for playing a movie. In a production build this
    // function would initialize a video player or navigate to a
    // player view.
    console.log('Play movie:', movieId);
  };

  const handleShowInfo = (movieId: string) => {
    const movie = mockMovies.find((m) => m.movieId === movieId);
    if (movie) {
      setSelectedMovie(movie);
      setShowDetail(true);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pt-24 px-4 md:px-8">
      <h1 className="text-2xl mb-4">Search</h1>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Cari film atau serial..."
        className="w-full md:w-1/2 px-3 py-2 rounded bg-gray-800 text-white mb-6 placeholder:text-gray-500"
      />
      {query && filteredMovies.length === 0 && (
        <p className="text-sm text-gray-400">Tidak ada hasil yang ditemukan.</p>
      )}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {filteredMovies.map((m) => (
          <MovieCard
            key={m.movieId}
            movie={m}
            onPlay={handlePlayMovie}
            onInfo={handleShowInfo}
          />
        ))}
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