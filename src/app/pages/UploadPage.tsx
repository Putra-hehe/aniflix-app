import React, { useState, ChangeEvent, FormEvent } from 'react';
import { Movie } from '../types';
import { useAuth } from '../context/AuthContext';
// Import Firestore and Storage helpers from Firebase
import { firestore, storage } from '../firebase';
import {
  collection,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
} from 'firebase/storage';

/**
 * Admin upload page. Allows an admin user to add new movies to the
 * application. This page is only visible to users with the `admin`
 * role. When a video is uploaded, the file is stored in Firebase
 * Storage and metadata is saved to Firestore. Upload progress is
 * displayed and errors are handled gracefully.
 */
export const UploadPage: React.FC = () => {
  const { user } = useAuth();

  // Form state for the new movie
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [year, setYear] = useState('');
  const [duration, setDuration] = useState('');
  const [genres, setGenres] = useState('');
  const [type, setType] = useState<'movie' | 'series'>('movie');
  const [file, setFile] = useState<File | null>(null);
  const [uploadedList, setUploadedList] = useState<Movie[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  // Only admins can access this page
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-black text-white p-8">
        <h2 className="text-2xl font-semibold mb-4">Admin Only</h2>
        <p>Anda tidak memiliki akses ke halaman ini.</p>
      </div>
    );
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    } else {
      setFile(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    // Reset messages
    setMessage(null);
    setUploadProgress(null);
    // Basic validation
    if (!title || !description || !year || !duration || !genres || !file) {
      setMessage('Lengkapi semua field dan pilih file video sebelum mengunggah.');
      return;
    }
    try {
      // Generate a unique ID for the movie; Firestore will also auto‑generate
      // its own document ID when we add metadata.
      const videoId = `video-${Date.now()}`;
      // Create a storage reference. Prefix path with `videos/` to match
      // storage.rules policy. File name includes timestamp to avoid
      // collisions.
      const storageRef = ref(storage, `videos/${videoId}-${file.name}`);
      // Start upload
      const uploadTask = uploadBytesResumable(storageRef, file);

      // Listen to state changes to update progress
      await new Promise<void>((resolve, reject) => {
        uploadTask.on(
          'state_changed',
          (snapshot) => {
            const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
            setUploadProgress(Math.round(progress));
          },
          (error) => {
            console.error('Upload error:', error);
            setMessage('Terjadi kesalahan saat mengunggah video.');
            reject(error);
          },
          async () => {
            // Upload complete, get download URL
            const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
            // Save metadata to Firestore
            const moviesCollection = collection(firestore, 'videos');
            const genresArray = genres.split(',').map((g) => g.trim());
            const docRef = await addDoc(moviesCollection, {
              title,
              description,
              thumbnail: '',
              backdrop: '',
              year: parseInt(year, 10),
              rating: 0,
              duration,
              genres: genresArray,
              type,
              videoUrl: downloadURL,
              createdAt: serverTimestamp(),
            });
            // Add to local list so admin can see what they just uploaded
            const newMovie: Movie = {
              movieId: docRef.id,
              title,
              description,
              thumbnail: '',
              backdrop: '',
              year: parseInt(year, 10),
              rating: 0,
              duration,
              genres: genresArray,
              type,
            };
            setUploadedList((prev) => [...prev, newMovie]);
            setMessage('Video berhasil diunggah.');
            // Reset form
            setTitle('');
            setDescription('');
            setYear('');
            setDuration('');
            setGenres('');
            setType('movie');
            setFile(null);
            setUploadProgress(null);
            resolve();
          }
        );
      });
    } catch (error) {
      console.error('Error during upload:', error);
      // Message already set inside the listener; do nothing here
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <h2 className="text-2xl font-semibold mb-6">Upload Video</h2>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
        <div>
          <label className="block mb-1">Judul</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 rounded bg-gray-800 text-white"
          />
        </div>
        <div>
          <label className="block mb-1">Deskripsi</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full h-24 px-3 py-2 rounded bg-gray-800 text-white"
          />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block mb-1">Tahun Rilis</label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full px-3 py-2 rounded bg-gray-800 text-white"
            />
          </div>
          <div className="flex-1">
            <label className="block mb-1">Durasi</label>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="e.g. 2h 15m"
              className="w-full px-3 py-2 rounded bg-gray-800 text-white"
            />
          </div>
        </div>
        <div>
          <label className="block mb-1">Genre (pisahkan dengan koma)</label>
          <input
            type="text"
            value={genres}
            onChange={(e) => setGenres(e.target.value)}
            placeholder="Action, Drama"
            className="w-full px-3 py-2 rounded bg-gray-800 text-white"
          />
        </div>
        <div>
          <label className="block mb-1">Jenis</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as 'movie' | 'series')}
            className="w-full px-3 py-2 rounded bg-gray-800 text-white"
          >
            <option value="movie">Film</option>
            <option value="series">Serial</option>
          </select>
        </div>
        <div>
          <label className="block mb-1">File Video</label>
          <input
            type="file"
            accept="video/*"
            onChange={handleFileChange}
            className="w-full px-3 py-2 rounded bg-gray-800 text-white"
          />
        </div>
        {uploadProgress !== null && (
          <p className="text-sm text-blue-400">Mengunggah: {uploadProgress}%</p>
        )}
        {message && <p className="text-sm text-green-400">{message}</p>}
        <button
          type="submit"
          className="mt-2 bg-[#E50914] hover:bg-[#c11119] px-4 py-2 rounded text-white"
        >
          Upload
        </button>
      </form>

      {uploadedList.length > 0 && (
        <div className="mt-8">
          <h3 className="text-xl mb-4">Video yang Diunggah</h3>
          <ul className="space-y-2">
            {uploadedList.map((m) => (
              <li key={m.movieId} className="border-b border-gray-700 pb-2">
                <span className="font-semibold">{m.title}</span> – {m.year}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};