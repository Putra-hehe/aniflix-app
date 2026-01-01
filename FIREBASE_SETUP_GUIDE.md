# Panduan Lengkap Integrasi Firebase dengan Aplikasi StreamFlix

Panduan ini menjelaskan langkah demi langkah untuk mengintegrasikan aplikasi StreamFlix (repositori ini) dengan layanan Firebase. Mulai dari pembuatan proyek, konfigurasi autentikasi, penyimpanan video, hingga pengaturan peran admin. Tujuan utamanya adalah memastikan data tersimpan aman, operasi upload hanya bisa dilakukan admin, dan fitur personalisasi (seperti watchlist) berjalan mulus.

---

## Prasyarat

Sebelum memulai, pastikan Anda memiliki:

- Akun Google yang aktif untuk mengakses Firebase Console.
- Node.js dan npm terpasang di komputer.
- Paket proyek StreamFlix yang tersedia di repositori ini.

---

## 1. Membuat Proyek Firebase

1. Buka [Firebase Console](https://console.firebase.google.com/). Klik **Add project** atau **Create project**.
2. Masukkan nama proyek (misal: `streamflix-app`) dan ikuti petunjuk. Anda boleh menonaktifkan Google Analytics jika tidak diperlukan.
3. Setelah proyek dibuat, klik **Continue** untuk masuk ke dashboard proyek.
4. Di bagian **Project settings** (ikon roda gigi), pilih tab **General**. Di bagian **Your apps**, klik ikon web (</>) untuk mendaftarkan aplikasi web:
   - Masukkan nama aplikasi (misal: `streamflix-web`).
   - Pilih apakah ingin mengaktifkan Firebase Hosting (opsional).
   - Setelah mendaftar, Firebase akan menampilkan potongan kode konfigurasi. Salin nilai seperti `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`, dan `measurementId`. Nilai‑nilai ini akan digunakan pada file `.env` nanti.

---

## 2. Mengaktifkan Layanan Firebase yang Diperlukan

Di panel navigasi sebelah kiri, aktifkan layanan berikut:

### a. Authentication

1. Klik **Authentication** → **Get started**.
2. Pilih tab **Sign‑in method** dan aktifkan metode yang diperlukan (Email/Password, Google, Facebook). Pastikan untuk mengkonfigurasi OAuth seperti client ID dan secret jika menggunakan Google/Facebook.

### b. Cloud Firestore

1. Klik **Firestore Database** → **Create database**.
2. Pilih mode **Production** (untuk aplikasi yang aman) dan pilih lokasi (region) sesuai kebutuhan.
3. Setelah selesai, Firestore siap digunakan untuk menyimpan metadata video, watchlist, dan riwayat menonton.

### c. Cloud Storage

1. Klik **Storage** → **Get started**.
2. Pilih lokasi bucket (region). Mode default biasanya “Production mode” untuk keamanan. Bucket ini akan menyimpan berkas video.

---

## 3. Menyiapkan Variabel Lingkungan (.env)

1. Salin file `.env.example` di root proyek menjadi `.env`. Pastikan file `.env` **tidak** ditambahkan ke repositori publik karena berisi kunci API.
2. Isi variabel berikut dengan nilai yang Anda dapatkan dari Firebase Console:

   ```
   VITE_FIREBASE_API_KEY=AIza...               # apiKey
   VITE_FIREBASE_AUTH_DOMAIN=projectId.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=projectId
   VITE_FIREBASE_STORAGE_BUCKET=projectId.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   VITE_FIREBASE_MEASUREMENT_ID=...
   ```

3. Jangan lupa menambahkan `.env` ke `.gitignore` sehingga tidak ter‑commit.

---

## 4. Menginstal dan Menginisialisasi Firebase di Aplikasi

1. Jalankan perintah berikut di direktori proyek untuk memasang Firebase SDK:

   ```bash
   npm install firebase
   ```

2. File `src/app/firebase.ts` telah dikonfigurasi untuk membaca konfigurasi dari variabel lingkungan. Pastikan berkas ini tidak berisi kunci API secara langsung. Contoh konfigurasi:

   ```typescript
   import { initializeApp } from 'firebase/app';
   import { getAuth } from 'firebase/auth';
   import { getFirestore } from 'firebase/firestore';
   import { getStorage } from 'firebase/storage';

   const firebaseConfig = {
     apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
     authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
     projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
     storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
     messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
     appId: import.meta.env.VITE_FIREBASE_APP_ID,
     measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
   };
   const app = initializeApp(firebaseConfig);
   export const auth = getAuth(app);
   export const firestore = getFirestore(app);
   export const storage = getStorage(app);
   ```

3. Pastikan proses build mengetahui variabel lingkungan. Vite secara otomatis memuat file `.env` dan mengekspose variabel berawalan `VITE_` ke kode front‑end.

---

## 5. Mengkonfigurasi Autentikasi di `AuthContext.tsx`

Komponen `AuthContext.tsx` saat ini menggunakan data simulasi. Berikut langkah untuk menghubungkannya dengan Firebase Authentication:

1. Import fungsi dari Firebase:

   ```typescript
   import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, GoogleAuthProvider, FacebookAuthProvider, signInWithPopup } from 'firebase/auth';
   import { auth } from '../firebase';
   ```

2. Ubah implementasi `handleRegister`:

   ```typescript
   const handleRegister = async (email: string, password: string, displayName?: string) => {
     const userCredential = await createUserWithEmailAndPassword(auth, email, password);
     // Opsi: set display name
     if (displayName) {
       await updateProfile(userCredential.user, { displayName });
     }
     setUser({
       uid: userCredential.user.uid,
       email: userCredential.user.email!,
       displayName: displayName ?? userCredential.user.displayName ?? undefined,
       photoURL: userCredential.user.photoURL ?? undefined,
       role: 'user',
     });
   };
   ```

3. Ubah implementasi `handleLogin` untuk menggunakan `signInWithEmailAndPassword`:

   ```typescript
   const handleLogin = async (email: string, password: string) => {
     const userCredential = await signInWithEmailAndPassword(auth, email, password);
     // Ambil custom claims untuk role (lihat langkah 7)
     const tokenResult = await userCredential.user.getIdTokenResult();
     const isAdmin = tokenResult.claims.admin === true;
     setUser({
       uid: userCredential.user.uid,
       email: userCredential.user.email!,
       displayName: userCredential.user.displayName ?? undefined,
       photoURL: userCredential.user.photoURL ?? undefined,
       role: isAdmin ? 'admin' : 'user',
     });
   };
   ```

4. Implementasikan `handleGoogleLogin` dan `handleFacebookLogin` menggunakan `signInWithPopup`:

   ```typescript
   const handleGoogleLogin = async () => {
     const provider = new GoogleAuthProvider();
     const result = await signInWithPopup(auth, provider);
     const tokenResult = await result.user.getIdTokenResult();
     const isAdmin = tokenResult.claims.admin === true;
     setUser({
       uid: result.user.uid,
       email: result.user.email!,
       displayName: result.user.displayName ?? undefined,
       photoURL: result.user.photoURL ?? undefined,
       role: isAdmin ? 'admin' : 'user',
     });
   };
   ```

5. Ubah `handleLogout` menjadi:

   ```typescript
   const handleLogout = async () => {
     await signOut(auth);
     setUser(null);
   };
   ```

Dengan perubahan di atas, aplikasi akan menggunakan Firebase Authentication sepenuhnya. Jangan lupa untuk menangani error (misalnya email sudah terdaftar, password salah) menggunakan `try/catch` dan menampilkan pesan ke pengguna.

---

## 6. Menyiapkan Koleksi di Firestore

Kami menyarankan struktur koleksi seperti berikut:

| Koleksi | Deskripsi | Contoh Field |
|---------|-----------|--------------|
| `videos` | Metadata setiap film/serial | `movieId`, `title`, `description`, `thumbnailURL`, `backdropURL`, `year`, `rating`, `duration`, `genres` (array), `type` (`movie` atau `series`), `videoUrl` |
| `watchlist` | Daftar film yang disimpan oleh user | `userId`, `movieId`, `addedAt` (Timestamp) |
| `viewingHistory` | Riwayat tontonan pengguna | `userId`, `movieId`, `progress` (0‑100), `lastWatched` (Timestamp) |

Contoh operasi Firestore:

- **Menambah ke watchlist**

  ```typescript
  import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
  import { firestore } from '../firebase';

  const addToWatchlist = async (userId: string, movieId: string) => {
    await addDoc(collection(firestore, 'watchlist'), {
      userId,
      movieId,
      addedAt: serverTimestamp(),
    });
  };
  ```

- **Mendapatkan watchlist user**

  ```typescript
  import { collection, query, where, getDocs } from 'firebase/firestore';
  import { firestore } from '../firebase';

  const getUserWatchlist = async (userId: string) => {
    const q = query(collection(firestore, 'watchlist'), where('userId', '==', userId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((doc) => doc.data());
  };
  ```

---

## 7. Mengatur Peran Admin dengan Custom Claims

Firebase tidak menyediakan peran admin secara default, sehingga Anda harus menambahkannya sendiri menggunakan Firebase Admin SDK. Custom claims akan muncul di token ID pengguna dan dapat diakses di rules sebagai `request.auth.token.admin`【212469808984573†L1601-L1608】.

### a. Instalasi Admin SDK (di backend atau Cloud Functions)

Anda perlu lingkungan backend (Node.js) yang terhubung dengan service account. Contoh inisialisasi:

```bash
npm install firebase-admin
```

```javascript
// admin.js
const admin = require('firebase-admin');
admin.initializeApp({
  credential: admin.credential.applicationDefault(),
});

// Fungsi untuk menetapkan klaim admin pada user
async function grantAdmin(uid) {
  await admin.auth().setCustomUserClaims(uid, { admin: true });
  console.log('Admin claim set for user', uid);
}

grantAdmin('UID_USER_ADMIN');
```

Skrip di atas harus dijalankan di server tepercaya seperti Cloud Functions, server Express, atau skrip admin lokal (pastikan `GOOGLE_APPLICATION_CREDENTIALS` menunjuk ke file kunci service account). Dokumentasi Firebase menunjukkan bahwa klaim kustom dapat diberikan dengan `setCustomUserClaims(uid, { admin: true })`【212469808984573†L1601-L1608】.

### b. Memeriksa klaim di klien

Setelah klaim ditetapkan, user harus logout lalu login kembali agar token baru dimuat. Di klien, Anda bisa memeriksa klaim dengan memanggil `getIdTokenResult()` seperti ditunjukkan pada langkah 5. Jika `claims.admin === true`, maka atur `role` user menjadi `admin` dan tampilkan fitur upload.

---

## 8. Menulis Aturan Keamanan

Untuk mencegah pengguna biasa mengunggah video atau menulis metadata, Anda harus menulis aturan keamanan yang menggunakan klaim admin. Contoh berikut diambil dari dokumentasi Firebase:

### Cloud Firestore

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Koleksi videos: semua bisa baca, hanya admin bisa menulis【212469808984573†L1601-L1608】
    match /videos/{videoId} {
      allow read: true;
      allow write: if request.auth != null && request.auth.token.admin == true;
    }
    // Koleksi watchlist: user hanya bisa akses data miliknya sendiri
    match /watchlist/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    // Koleksi viewingHistory: aturan serupa dengan watchlist
    match /viewingHistory/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
    // Fallback: koleksi lain hanya read‑only
    match /{document=**} {
      allow read: true;
      allow write: if false;
    }
  }
}
```

### Cloud Storage

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // folder videos: siapa pun boleh baca, hanya admin boleh menulis【212469808984573†L1631-L1638】
    match /videos/{file} {
      allow read: true;
      allow write: if request.auth != null && request.auth.token.admin == true;
    }
    // default: path lain hanya read‑only
    match /{allPaths=**} {
      allow read: true;
      allow write: if false;
    }
  }
}
```

### Menerapkan aturan

1. Pastikan Anda sudah menginstal Firebase CLI: `npm install -g firebase-tools`.
2. Login ke CLI: `firebase login`.
3. Inisialisasi proyek (jika belum): `firebase init`. Pilih Firestore dan Storage; ketika diminta path rules, arahkan ke file `firestore.rules` dan `storage.rules` dalam repositori.
4. Deploy aturan: `firebase deploy --only firestore:rules,storage:rules`.

Aturan di atas memastikan bahwa operasi tulis (upload/hapus) untuk metadata video dan berkas video hanya boleh dilakukan oleh admin. Pengguna biasa tetap bisa membaca/streaming.

---

## 9. Mengunggah Video ke Cloud Storage dan Menyimpan Metadata

Untuk mengunggah video dari klien admin dan menyimpan metadata ke Firestore:

1. Import fungsi yang diperlukan di `UploadPage.tsx`:

   ```typescript
   import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
   import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
   import { storage, firestore } from '../firebase';
   ```

2. Dalam `handleSubmit`, setelah validasi dan sebelum reset form, lakukan:

   ```typescript
   const storageRef = ref(storage, `videos/${file.name}`);
   const uploadTask = uploadBytesResumable(storageRef, file);
   uploadTask.on('state_changed',
     (snapshot) => {
       // Bisa update progress bar jika diperlukan
       const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
       console.log(`Upload is ${progress}% done`);
     },
     (error) => {
       console.error('Upload error', error);
       // Tangani error seperti permission‑denied
     },
     async () => {
       const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
       // Simpan metadata ke Firestore
       const movieId = `movie-${Date.now()}`;
       await setDoc(doc(firestore, 'videos', movieId), {
         title,
         description,
         year: parseInt(year, 10),
         duration,
         genres: genres.split(',').map((g) => g.trim()),
         type,
         videoUrl: downloadURL,
         thumbnailURL: '', // Anda dapat menambahkan pembuatan thumbnail via Cloud Functions
         uploadedAt: serverTimestamp(),
       });
       setMessage('Video berhasil diunggah');
     }
   );
   ```

3. Penjelasan:
   - `ref(storage, 'videos/${file.name}')` membuat referensi file di folder `videos`.
   - `uploadBytesResumable()` mengunggah file dan menyediakan callback untuk progress dan error. Dokumentasi mencatat bahwa fungsi ini dapat dijeda/dilanjutkan serta mengekspor progress【394229445897561†L290-L298】.
   - Setelah upload selesai, dapatkan URL streaming dengan `getDownloadURL()`【394229445897561†L308-L311】.
   - Simpan metadata ke koleksi `videos` di Firestore.

---

## 10. Menarik dan Menampilkan Data di Aplikasi

Untuk menampilkan daftar film di halaman beranda, Anda perlu mengambil data dari Firestore:

```typescript
import { collection, getDocs } from 'firebase/firestore';
import { firestore } from '../firebase';

const fetchAllVideos = async () => {
  const snapshot = await getDocs(collection(firestore, 'videos'));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};
```

Panggil fungsi ini di komponen `HomePage.tsx` menggunakan React Hook (misal `useEffect`) dan simpan ke state. Pastikan untuk menangani loading dan error.

---

## 11. Membangun dan Men-deploy Aplikasi

1. Jalankan `npm run build` untuk menghasilkan berkas statis di folder `dist/`.
2. Anda bisa men‑deploy folder ini ke layanan hosting apa pun (Vercel, Netlify, atau Firebase Hosting).
3. Jika menggunakan **Firebase Hosting**:
   - Jalankan `firebase init hosting` (pilih folder `dist` sebagai direktori publik, dan pilih “No” untuk SPA rewrite jika menggunakan server‑side rendering lain).
   - Deploy dengan `firebase deploy --only hosting`.

---

## 12. Pengujian dan Validasi

1. **Login/Registrasi**: Uji login dan registrasi dengan email/password, Google, atau Facebook. Pastikan token berisi klaim admin untuk admin.
2. **Upload Video**: Login sebagai admin, akses halaman Upload, dan coba unggah file video. Periksa progress upload di konsol (atau implementasikan progress bar). Pastikan metadata tersimpan di Firestore dan file ada di Storage.
3. **Keamanan**: Uji bahwa pengguna non‑admin tidak bisa mengunggah video. Jika mereka mencoba, Firebase Storage akan melempar error `permission-denied`.
4. **Watchlist & History**: Tambahkan film ke watchlist, pastikan hanya user terkait yang bisa melihat/menghapus entri tersebut.
5. **Streaming**: Pastikan video dapat diputar menggunakan URL dari Storage. Untuk produksi, pertimbangkan memproses video menjadi format adaptif (HLS) dengan Cloud Functions atau layanan video lainnya.

---

## Kesimpulan

Dengan mengikuti panduan ini, Anda akan:

- Membuat proyek Firebase lengkap dengan Authentication, Firestore, dan Cloud Storage.
- Menyimpan konfigurasi sensitif di file `.env` sehingga tidak terekspos publik.
- Mengintegrasikan Firebase Authentication ke aplikasi React/Vite.
- Mengatur peran admin menggunakan custom claims, lalu memanfaatkan klaim tersebut dalam aturan keamanan Firestore dan Storage【212469808984573†L1601-L1608】【212469808984573†L1631-L1638】.
- Mengunggah video ke Cloud Storage, menyimpan metadata ke Firestore, dan menampilkan kontennya di aplikasi.

Pastikan untuk selalu menguji aturan keamanan dan memanfaatkan Firebase Emulator Suite sebelum menerapkannya ke produksi. Jika terjadi error, periksa log Firebase Console untuk informasi lebih lanjut.