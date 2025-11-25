# JasaTetangga

**JasaTetangga** adalah platform marketplace jasa super-lokal yang menghubungkan tetangga untuk saling membantu dalam radius 1-2 km. Pengguna bisa menawarkan atau meminta bantuan kecil seperti "bantu angkat galon", "bersihkan kipas angin", atau "temani lansia jalan pagi".

## 🚀 Fitur Utama

- **Marketplace Jasa Lokal**: Posting dan temukan jasa di sekitar Anda.
- **Peta Interaktif**: Pilih lokasi bantuan menggunakan peta (Leaflet).
- **Real-time Notifications**: Dapatkan notifikasi instan saat ada permintaan jasa baru.
- **Mobile-First Design**: Tampilan responsif yang optimal untuk perangkat mobile.
- **PWA Support**: Dapat diinstal sebagai aplikasi di smartphone.

## 🛠️ Tech Stack

### Frontend
- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Maps**: [React Leaflet](https://react-leaflet.js.org/)
- **Real-time**: [Socket.io Client](https://socket.io/)
- **PWA**: [next-pwa](https://www.npmjs.com/package/next-pwa)

### Backend
- **Runtime**: [Node.js](https://nodejs.org/)
- **Framework**: [Express.js](https://expressjs.com/)
- **Database**: [PostgreSQL](https://www.postgresql.org/) dengan ekstensi PostGIS (untuk fitur lokasi masa depan)
- **ORM**: [Prisma](https://www.prisma.io/)
- **Real-time**: [Socket.io](https://socket.io/)
- **Auth**: JWT & Mock WhatsApp OTP

## 📦 Persiapan Awal

Pastikan Anda telah menginstal:
- [Node.js](https://nodejs.org/) (v18+)
- [PostgreSQL](https://www.postgresql.org/)

### Setup Database
1. Buat database baru bernama `jasatetangga` di PostgreSQL.
2. Pastikan kredensial database sesuai dengan file `.env` di folder `backend`.

## 🏃‍♂️ Cara Menjalankan

### 1. Backend
```bash
cd backend
npm install
npx prisma migrate dev --name init  # Jalankan migrasi database
npm run dev
```
Backend akan berjalan di `http://localhost:3001`.

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend akan berjalan di `http://localhost:3000`.

## 📱 Cara Menggunakan

1. **Login**: Buka aplikasi, masukkan nomor HP (bebas), dan gunakan OTP `1234`.
2. **Posting Jasa**: Klik tombol "+" di tengah bawah, isi detail jasa, pilih lokasi di peta, dan kirim.
3. **Lihat Jasa**: Buka tab "Jasa" untuk melihat daftar permintaan di sekitar.
4. **Notifikasi**: Buka aplikasi di browser lain/incognito untuk melihat notifikasi real-time saat ada jasa baru diposting.

## 📂 Struktur Project

```
jasa-tetangga/
├── backend/         # Kode sumber Backend (Express + Prisma)
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   └── app.js
│   ├── prisma/      # Schema database
│   └── index.js     # Entry point
│
└── frontend/        # Kode sumber Frontend (Next.js)
    ├── src/
    │   ├── app/     # Halaman-halaman aplikasi
    │   └── components/
    └── public/
```

## 📝 Catatan Pengembangan
- **Autentikasi**: Saat ini menggunakan Mock OTP (kode: `1234`) untuk kemudahan development.
- **Lokasi**: Menggunakan OpenStreetMap dan Leaflet gratis tanpa API Key Google Maps.