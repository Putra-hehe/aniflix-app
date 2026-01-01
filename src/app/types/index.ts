// Types untuk Firebase Integration
export interface User {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  /**
   * Peran pengguna di aplikasi. Nilai `admin` menandakan pengguna memiliki
   * akses khusus seperti mengunggah video dan mengelola konten. Nilai default
   * adalah `user`. Ketika tidak didefinisikan maka dianggap sebagai
   * `user`.
   */
  role?: 'admin' | 'user';
}

export interface Movie {
  movieId: string;
  title: string;
  description: string;
  thumbnail: string;
  backdrop: string;
  year: number;
  rating: number;
  duration: string;
  genres: string[];
  type: 'movie' | 'series';
}

export interface WatchlistItem {
  userId: string;
  movieId: string;
  addedAt: Date;
}

export interface ViewingHistory {
  userId: string;
  movieId: string;
  progress: number; // 0-100
  lastWatched: Date;
}
