# Firebase Integration Guide

## Overview
Aplikasi StreamFlix ini telah dipersiapkan dengan struktur yang siap untuk integrasi Firebase. Semua fungsi autentikasi dan database saat ini menggunakan mock data untuk demonstrasi.

## Langkah Integrasi Firebase

### 1. Install Firebase SDK
```bash
npm install firebase
```

### 2. Konfigurasi Firebase
Buat file `/src/firebase/config.ts`:
```typescript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

### 3. Update AuthContext
File: `/src/app/context/AuthContext.tsx`

Ganti placeholder functions dengan implementasi Firebase yang sebenarnya:

```typescript
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, GoogleAuthProvider, FacebookAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../../firebase/config';

// handleLogin
const handleLogin = async (email: string, password: string) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  setUser({
    uid: userCredential.user.uid,
    email: userCredential.user.email!,
    displayName: userCredential.user.displayName || undefined,
    photoURL: userCredential.user.photoURL || undefined,
  });
};

// handleRegister
const handleRegister = async (email: string, password: string, displayName?: string) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) {
    await updateProfile(userCredential.user, { displayName });
  }
  setUser({
    uid: userCredential.user.uid,
    email: userCredential.user.email!,
    displayName: displayName,
  });
};

// handleGoogleLogin
const handleGoogleLogin = async () => {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  setUser({
    uid: result.user.uid,
    email: result.user.email!,
    displayName: result.user.displayName || undefined,
    photoURL: result.user.photoURL || undefined,
  });
};

// handleLogout
const handleLogout = async () => {
  await signOut(auth);
  setUser(null);
};
```

### 4. Firestore Collections Structure

#### Collection: `movies`
```typescript
{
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
```

#### Collection: `watchlist`
```typescript
{
  userId: string;
  movieId: string;
  addedAt: Timestamp;
}
```

#### Collection: `viewingHistory`
```typescript
{
  userId: string;
  movieId: string;
  progress: number; // 0-100
  lastWatched: Timestamp;
}
```

### 5. Implementasi Firestore Operations

#### Menambah ke Watchlist
```typescript
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase/config';

const addToWatchlist = async (userId: string, movieId: string) => {
  await addDoc(collection(db, 'watchlist'), {
    userId,
    movieId,
    addedAt: serverTimestamp(),
  });
};
```

#### Mendapatkan Watchlist User
```typescript
import { collection, query, where, getDocs } from 'firebase/firestore';

const getUserWatchlist = async (userId: string) => {
  const q = query(collection(db, 'watchlist'), where('userId', '==', userId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => doc.data());
};
```

### 6. Komponen yang Perlu Diupdate

1. **HeroBanner.tsx** - Line 14: Implement `handleAddToList`
2. **MovieCard.tsx** - Line 13: Implement `handleAddToList`
3. **MovieDetail.tsx** - Line 14: Implement `handleAddToList`
4. **HomePage.tsx** - Fetch user's watchlist dan viewing history
5. **MyListPage.tsx** - Fetch dari Firestore berdasarkan `user.uid`

### 7. Security Rules (Firestore)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Movies collection - read only
    match /movies/{movieId} {
      allow read: if true;
      allow write: if false;
    }
    
    // Watchlist - user can only access their own
    match /watchlist/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    
    // Viewing History - user can only access their own
    match /viewingHistory/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

## File Locations

- **Auth Context**: `/src/app/context/AuthContext.tsx`
- **Types**: `/src/app/types/index.ts`
- **Mock Data**: `/src/app/data/mockData.ts`
- **Components dengan movieId**: 
  - `/src/app/components/MovieCard.tsx`
  - `/src/app/components/HeroBanner.tsx`
  - `/src/app/components/MovieDetail.tsx`

## Testing

Setelah integrasi, pastikan untuk test:
1. ✅ Login/Register dengan email/password
2. ✅ Login dengan Google
3. ✅ Login dengan Facebook
4. ✅ Add to My List
5. ✅ View My List page
6. ✅ Continue Watching functionality
7. ✅ Logout

## Notes

- Aplikasi saat ini menggunakan mock data dan akan berfungsi tanpa Firebase
- Semua placeholder sudah ditandai dengan komentar `// TODO: Implement Firebase...`
- User yang belum login tetap bisa browse konten, tapi tidak bisa menggunakan fitur personalisasi
