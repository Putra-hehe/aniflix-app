
  # Streaming App Design

  This is a code bundle for Streaming App Design. The original project is available at https://www.figma.com/design/3nVjbwm0ZdO805XPkPFrDP/Streaming-App-Design.

## Menjalankan kode

1. Jalankan `npm install` untuk menginstal dependensi.
2. Jalankan `npm run dev` untuk memulai server pengembangan.

### Struktur Project

Repositori ini berisi kode klien untuk aplikasi streaming. Beberapa file penting yang perlu Anda ketahui:

- `.env.example` – Berkas contoh variabel lingkungan yang harus Anda salin menjadi `.env` dan diisi dengan kredensial Firebase proyek Anda sendiri. **Jangan** commit file `.env` yang berisi kunci rahasia ke repositori publik.
- `service-account.json` – Kunci akun layanan Firebase yang digunakan oleh skrip admin untuk menetapkan klaim `admin`. Berkas ini *tidak* disertakan di repositori dan diabaikan via `.gitignore` karena mengandung kredensial sensitif. Anda harus mengunduhnya sendiri dari Firebase Console (lihat bagian *Menetapkan peran admin* di bawah).
- `scripts/assignAdmin.cjs` – Skrip Node.js yang memanfaatkan Firebase Admin SDK untuk menetapkan klaim `admin` pada akun pengguna. Skrip ini memuat `service-account.json` sehingga juga diabaikan dari versi kontrol.

Selain itu, direktori `src/app` berisi kode React untuk halaman utama, halaman pencarian, halaman unggah (khusus admin), dan halaman pembaruan. File `firebase.ts` menangani inisialisasi Firebase dengan variabel lingkungan.

### Konfigurasi Lingkungan

Project ini menggunakan variabel lingkungan untuk konfigurasi Firebase demi menjaga kredensial tetap privat. Salin file `.env.example` menjadi `.env` di akar proyek lalu isi nilai yang sesuai dengan informasi Firebase Anda. Pastikan prefiks `VITE_` tetap ada karena Vite hanya mengekspos variabel dengan prefiks ini ke klien.

File `.gitignore` telah ditambahkan untuk mengecualikan `node_modules`, berkas build, dan file `.env` dari repositori. Jangan pernah mengunggah file `.env` yang berisi kunci rahasia ke repositori publik.

### Kredensial Admin

Tidak ada akun admin bawaan pada integrasi Firebase. Untuk menunjuk seorang pengguna sebagai admin, Anda perlu menetapkan klaim kustom `admin` pada akun tersebut menggunakan Firebase Admin SDK. Setelah klaim ditetapkan dan pengguna login, aplikasi akan membaca token ID dan mengenali peran `admin`, sehingga menu **Upload** muncul di header. Lihat bagian *Aturan Keamanan Firebase* di bawah untuk mengetahui cara menambahkan klaim kustom.

#### Menetapkan peran admin menggunakan skrip

1. **Buat kunci akun layanan** – Di Firebase Console buka *Project settings* → *Service accounts* lalu klik **Generate new private key** untuk mengunduh berkas JSON. Simpan berkas tersebut sebagai `service-account.json` pada direktori akar proyek. File ini mengandung kredensial rahasia dan **tidak boleh** diunggah ke repositori.
2. **Instal Firebase Admin SDK** – Jalankan `npm install firebase-admin` di root proyek. Ini menambah modul yang diperlukan untuk menjalankan skrip.
3. **Jalankan skrip** – Gunakan skrip `scripts/assignAdmin.cjs` dengan perintah:

   ```bash
   node scripts/assignAdmin.cjs user@example.com
   ```

   Ganti `user@example.com` dengan alamat email pengguna yang ingin Anda jadikan admin. Skrip akan mencari pengguna berdasarkan email, lalu menetapkan klaim `{ admin: true }` menggunakan Firebase Admin SDK. Setelah klaim ditetapkan, minta pengguna untuk **logout** dan **login kembali** supaya token ID mereka diperbarui. Untuk mencabut hak admin, jalankan metode `setCustomUserClaims(uid, {})` dari Admin SDK.
4. **Pastikan keamanan** – `service-account.json` dan direktori `scripts/` sudah terdaftar di `.gitignore` agar tidak ter‑commit. Selalu lindungi kunci ini dan rotasi jika tidak sengaja terekspos.

#### Verifikasi email pengguna

Disarankan agar email pengguna diverifikasi sebelum penetapan peran admin. Anda dapat mengirim tautan verifikasi melalui Firebase Authentication dari sisi klien:

```js
import { getAuth, sendEmailVerification } from 'firebase/auth';

const auth = getAuth();
sendEmailVerification(auth.currentUser).then(() => {
  console.log('Email verifikasi telah dikirim. Minta pengguna untuk memeriksanya.');
});
```

Setelah pengguna mengklik tautan verifikasi, panggil `auth.currentUser.reload()` untuk menyegarkan objek pengguna dan periksa `user.emailVerified` sebelum menetapkan klaim admin.

### Integrasi Firebase

Proyek ini telah terintegrasi penuh dengan Firebase. File `src/app/firebase.ts` menginisialisasi aplikasi Firebase dengan kredensial dari variabel lingkungan, dan mengekspor instance `auth`, `firestore`, dan `storage` untuk digunakan di seluruh aplikasi. Komponen `AuthContext.tsx` menggunakan Firebase Authentication untuk login, registrasi, login Google/Facebook, serta logout. Ketika pengguna login, aplikasi mengambil token ID untuk memeriksa klaim kustom `admin` dan menetapkan peran yang sesuai.

Halaman **Upload** kini terhubung ke Firebase Storage dan Cloud Firestore. Ketika admin mengunggah video:

1. Berkas disimpan di folder `videos/` pada Cloud Storage menggunakan `uploadBytesResumable`, sehingga progress dapat dipantau. Setelah selesai, URL unduhan diambil dengan `getDownloadURL()`.
2. Metadata film (judul, sinopsis, tahun, durasi, genre, jenis, `videoUrl`, dan timestamp) disimpan ke koleksi `videos` di Cloud Firestore menggunakan `addDoc()`【394229445897561†L290-L298】【394229445897561†L308-L311】.
3. Admin melihat daftar film yang baru diunggah pada halaman Upload.

Untuk menggunakan integrasi ini:

1. Pastikan semua layanan (Authentication, Firestore, Storage) sudah diaktifkan di Firebase Console sebagaimana dijelaskan pada panduan `FIREBASE_SETUP_GUIDE.md`.
2. Salin `.env.example` menjadi `.env` dan isi dengan konfigurasi proyek Firebase Anda. Contoh nilai telah disediakan untuk proyek `animestream-b49b9`.
3. Jalankan `npm install` lalu `npm run dev` untuk memulai aplikasi.
4. Daftarkan akun baru atau login dengan akun yang ada menggunakan halaman login.
5. Tambahkan klaim kustom `admin` pada akun yang harus menjadi admin agar bisa mengakses halaman Upload.

### Aturan Keamanan Firebase

Repositori ini menyertakan berkas `firestore.rules` dan `storage.rules` di direktori proyek yang menerapkan kontrol akses berbasis peran menggunakan klaim kustom `admin`.

- **Firestore** – Koleksi `videos` dapat dibaca oleh semua pengguna, tetapi hanya pengguna dengan klaim `admin` (`request.auth.token.admin == true`) yang dapat membuat, memperbarui, atau menghapus dokumen【212469808984573†L1601-L1608】. Koleksi `watchlist` dan `viewingHistory` memiliki aturan yang memastikan pengguna hanya bisa membaca dan menulis dokumen miliknya sendiri. Koleksi lain bersifat read‑only secara default.
- **Storage** – Folder `videos/` di bucket Cloud Storage menyimpan berkas video. Seluruh pengguna dapat mengunduh berkas, namun hanya admin yang dapat mengunggah atau menghapus berkas tersebut【212469808984573†L1631-L1638】. Path lain di bucket bersifat read‑only secara default.

Untuk menerapkan aturan ini ke proyek Firebase Anda:

1. **Login** ke Firebase CLI dengan `firebase login`.
2. **Inisialisasi** project (jika belum) dengan `firebase init` dan pilih Firestore dan Storage.
3. **Salin** berkas `firestore.rules` dan `storage.rules` dari repositori ini ke direktori Firebase project Anda.
4. **Deploy** aturan dengan menjalankan `firebase deploy --only firestore:rules,storage:rules`.

Pastikan Anda juga menetapkan klaim kustom `admin` pada akun admin menggunakan Firebase Admin SDK. Contoh Node.js:

```js
const { getAuth } = require('firebase-admin/auth');

// Memberikan hak admin pada user dengan UID tertentu
await getAuth().setCustomUserClaims(uid, { admin: true });
```

Kode ini harus dijalankan di lingkungan tepercaya seperti Cloud Functions atau server backend. Setelah klaim ditetapkan, minta pengguna untuk login ulang agar token mereka memuat klaim baru【212469808984573†L1601-L1608】.
  # aniflix-app
