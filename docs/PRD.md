# PRODUCT REQUIREMENTS DOCUMENT

Dokumen Penanggung Jawab: ANALIS
Status: Frozen V1

---

## 01 Product Overview
- **Product Name:** Portal Executive Summary
- **Tagline:** Portal statis minimalis untuk menayangkan artifact HTML melalui GitHub Pages.
- **Description:** Aplikasi web statis murni tanpa server yang menampilkan daftar berkas HTML dari satu folder `artifacts/`. Pengguna dapat mencari laporan secara cepat dan membuka setiap artifact dalam viewer layar penuh langsung di dalam portal atau di tab baru.

## 02 Problem
Berkas laporan HTML statis yang diunggah ke repositori GitHub Pages sulit ditelusuri karena halaman indeks tidak dibuat otomatis dan server statis tidak menyediakan daftar isi direktori (*directory listing*). Membagikan satu per satu URL file menyulitkan eksekutif menemukan laporan terbaru.

## 03 Goal
Memungkinkan tim cukup menaruh berkas `.html` baru ke dalam folder `artifacts/` lalu melakukan push ke GitHub, sehingga artifact tersebut otomatis terdaftar dan dapat dibuka dalam satu klik melalui portal GitHub Pages.

## 04 Target Users
- **Eksekutif & Pemangku Kepentingan:** Membutuhkan akses cepat satu klik ke ringkasan dan dashboard HTML terbaru.
- **Tim Busdev / Analis:** Mempublikasikan artifact HTML mandiri tanpa harus menyunting kode antarmuka portal setiap kali ada laporan baru.

## 05 Core Features (Version 1)
- **Daftar Artifact Otomatis:** Menampilkan seluruh berkas `.html` dari `artifacts/` melalui berkas indeks `artifacts/manifest.js` yang dihasilkan otomatis oleh skrip lokal maupun GitHub Actions.
- **Pencarian Cepat:** Kolom pencarian real-time berdasarkan judul dokumen atau nama berkas (shortcut keyboard `/`).
- **Full-Screen Iframe Viewer:** Tombol `Buka` menampilkan artifact di dalam overlay layar penuh dengan latar solid putih (agar dashboard bertema terang tampil akurat), dilengkapi tombol `Tab Baru` dan `Kembali` (`Escape`).
- **Latar Belakang ASCII Black Hole Orisinal:** Animasi kanvas ASCII piringan akresi orisinal sebagai latar atmosfer minimalis yang otomatis dijeda ketika viewer terbuka atau tab tidak aktif.
- **Kompatibilitas Offline & GitHub Pages:** Bekerja mulus baik melalui sub-path GitHub Pages (`https://...`) maupun dibuka langsung secara lokal (`file://`).

## 06 Out of Scope (For Now)
- Sistem autentikasi, login, atau pembatasan peran pengguna.
- Backend API, basis data, atau fitur unggah berkas melalui antarmuka web.
- Filter kategori/tag bertingkat atau pengelompokan folder bersarang di UI.
- Deep-linking URL hash untuk membuka artifact tertentu secara otomatis saat refresh.
- Analitik pengunjung atau pelacakan pihak ketiga.

## 07 Success Metrics
- Waktu publikasi artifact baru: cukup 1 aksi salin berkas ke `artifacts/` + `git push`.
- Zero console error pada mode lokal (`file://`), HTTP server lokal, dan GitHub Pages.
- Zero external runtime dependency (0 CDN, 0 `node_modules`).

## 08 Acceptance Criteria
- Skrip `scripts/generate-manifest.mjs` menghasilkan `artifacts/manifest.js` secara deterministik dan idempoten.
- Antarmuka responsif tanpa overflow horizontal pada lebar `360px` hingga `1280px+`.
- Tombol `Buka`, pencarian, `Tab Baru`, dan `Kembali` berfungsi baik dengan klik maupun keyboard (`/` dan `Escape`).
- Seluruh berkas bebas dari karakter emoji dan path root absolut (`/assets/...`).
