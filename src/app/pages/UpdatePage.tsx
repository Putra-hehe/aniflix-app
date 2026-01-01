import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { firestore } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import { Movie } from '../types';

/**
 * Update page for administrator users.
 *
 * This page allows admins to refresh application data by fetching
 * all videos stored in Firestore under the `videos` collection. It
 * displays a summary of the number of videos retrieved and shows
 * success or error messages. In a real application this action
 * could trigger additional state updates or caching logic.
 */
export const UpdatePage: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [videoCount, setVideoCount] = useState<number | null>(null);

  // Restrict access to admins only. Non-admin users see an error message.
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-black text-white pt-24 px-4 md:px-8">
        <h2 className="text-2xl font-semibold mb-4">Admin Only</h2>
        <p>Anda tidak memiliki akses ke halaman ini.</p>
      </div>
    );
  }

  const handleUpdate = async () => {
    setLoading(true);
    setMessage('');
    try {
      const snap = await getDocs(collection(firestore, 'videos'));
      const videos: Movie[] = snap.docs.map((doc) => ({
        movieId: doc.id,
        ...(doc.data() as any),
      }));
      setVideoCount(videos.length);
      setMessage(`Sistem diperbarui. ${videos.length} video berhasil disinkronkan.`);
    } catch (error) {
      console.error('Failed to update system:', error);
      setMessage('Gagal memperbarui sistem.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white pt-24 px-4 md:px-8">
      <h2 className="text-2xl font-semibold mb-4">Update Sistem</h2>
      <p className="mb-4">Klik tombol di bawah untuk memperbarui data video dari server.</p>
      <button
        onClick={handleUpdate}
        disabled={loading}
        className="bg-[#E50914] hover:bg-[#c11119] text-white px-4 py-2 rounded transition-colors disabled:opacity-50"
      >
        {loading ? 'Updating...' : 'Update Now'}
      </button>
      {message && <p className="mt-4 text-sm text-green-400">{message}</p>}
      {videoCount !== null && (
        <p className="text-sm text-gray-500 mt-1">Total video: {videoCount}</p>
      )}
    </div>
  );
};