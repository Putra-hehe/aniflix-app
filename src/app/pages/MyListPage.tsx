import React, { useState } from 'react';
import { CategoryCarousel } from '../components/CategoryCarousel';
import { MovieDetail } from '../components/MovieDetail';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { mockMovies } from '../data/mockData';
import { Movie } from '../types';

export const MyListPage: React.FC = () => {
  const { user } = useAuth();
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  // TODO: Fetch dari Firestore berdasarkan user.uid
  const myListMovies = user ? mockMovies.slice(0, 4) : [];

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
        <h1 className="px-4 md:px-8 mb-8">My List</h1>

        {!user ? (
          <div className="px-4 md:px-8">
            <EmptyState
              message="Silakan login untuk melihat daftar tontonan Anda"
              action={{
                label: 'Login Sekarang',
                onClick: () => {
                  console.log('Login click');
                },
              }}
            />
          </div>
        ) : myListMovies.length === 0 ? (
          <div className="px-4 md:px-8">
            <EmptyState
              message="Belum ada film di daftar Anda. Mulai tambahkan film favorit!"
            />
          </div>
        ) : (
          <>
            <CategoryCarousel
              title="My Watchlist"
              movies={myListMovies}
              onPlay={handlePlayMovie}
              onInfo={handleShowInfo}
            />

            <div className="py-8 px-4 md:px-8">
              <p className="text-sm text-gray-500">
                Total {myListMovies.length} items • Data disimpan di Firestore
              </p>
            </div>
          </>
        )}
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
