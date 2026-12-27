# EXECUTIVE-SUMMARY

Portal statis minimalis untuk menayangkan daftar dan tampilan artifact HTML melalui GitHub Pages.

## Cara Menambah Artifact Baru

1. Salin berkas `.html` statis (disarankan self-contained) ke dalam folder `artifacts/`.
2. Jalankan commit dan `git push` ke branch `main`.
3. GitHub Actions (`.github/workflows/UPDATE-MANIFEST.yml`) akan otomatis memindai folder `artifacts/` dan memperbarui `artifacts/manifest.js`.
4. Artifact langsung muncul di portal dengan tombol `Buka` (viewer layar penuh di dalam portal) serta tombol `Tab Baru`.

Untuk memperbarui daftar secara lokal sebelum push:

```bash
node scripts/generate-manifest.mjs
```

## Cara Membuka Secara Lokal

- **Langsung (tanpa server):** buka `index.html` di peramban. Berkas `artifacts/manifest.js` tetap terbaca tanpa kendala CORS.
- **Dengan server lokal (opsional):**

```bash
python -m http.server 8765
```

Lalu buka `http://localhost:8765/`.

## Shortcut Keyboard

- `/` : Fokus ke kolom pencarian artifact.
- `Escape` : Tutup viewer artifact (atau bersihkan pencarian jika viewer sedang tertutup).

## Aktivasi GitHub Pages (Satu Kali)

1. Buka repositori di GitHub -> **Settings** -> **Pages**.
2. Pada bagian **Build and deployment**, pilih **Source: Deploy from a branch**.
3. Pilih branch `main` dan folder `/ (root)`, lalu klik **Save**.
4. Berkas `.nojekyll` sudah disertakan agar aset statis disajikan apa adanya tanpa pemrosesan Jekyll.

## Struktur Direktori

```text
EXECUTIVE-SUMMARY/
├── .github/workflows/UPDATE-MANIFEST.yml   # Generator manifest otomatis di GitHub Actions
├── .nojekyll                               # Nonaktifkan Jekyll di GitHub Pages
├── index.html                              # Shell portal minimalis & full-screen viewer
├── artifacts/                              # Folder tunggal penempatan file HTML artifact
│   ├── manifest.js                         # Registri otomatis (window.ARTIFACT_MANIFEST)
│   └── DASHBOARD-LEADTIME-PSB-DUMMY.html   # Contoh artifact
├── assets/
│   ├── style.css                           # Tema minimalis dark-glass responsif
│   ├── black-hole.js                       # Animasi latar ASCII black hole prosedural
│   └── app.js                              # Logika daftar, pencarian, & iframe viewer
├── scripts/
│   └── generate-manifest.mjs               # Skrip pemindai folder artifacts/ (Node zero-dep)
└── docs/                                   # Spesifikasi PRD, Design System, & Architecture
```
