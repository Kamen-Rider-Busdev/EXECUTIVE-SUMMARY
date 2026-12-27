# AGENT OPERATIONAL RULES AND CONTEXT LOADER

Lokasi Berkas: Root Repositori Proyek (`AGENTS.md`)

---

## 01 Purpose
Berkas ini berisi aturan operasional wajib bagi agen AI yang bekerja di repositori `EXECUTIVE-SUMMARY`.

## 02 Before You Start (Pre-Flight Checklist)
Sebelum mengubah kode:
1. Baca `docs/PRD.md` untuk memastikan perubahan tetap di dalam lingkup V1.
2. Baca `docs/DESIGN-SYSTEM.md` sebelum mengubah `assets/style.css`, `index.html`, atau palet `assets/black-hole.js`.
3. Baca `docs/ARCHITECTURE.md` sebelum menambah berkas, mengubah alur `manifest.js`, atau menyunting workflow CI.

## 03 General Engineering Rules
- Pertahankan arsitektur zero-dependency (tanpa `npm install`, tanpa bundler, tanpa CDN eksternal).
- Seluruh path aset dan tautan artifact wajib relatif (`./...`).
- Gunakan DOM API aman (`textContent`, `createElement`), hindari `innerHTML` untuk data manifest.
- Dilarang menambahkan karakter emoji di kode, komentar, dokumentasi, maupun teks antarmuka.
- Jangan memodifikasi isi file di dalam `artifacts/` secara otomatis (kecuali `artifacts/manifest.js` melalui skrip generator).

## 04 Useful Commands
```bash
node scripts/generate-manifest.mjs    # Regenerasi artifacts/manifest.js
node --check scripts/generate-manifest.mjs
node --check assets/black-hole.js
node --check assets/app.js
python -m http.server 8765            # Preview lokal opsional
```

## 05 When Unsure
1. Rujuk berkas spesifikasi di `docs/`.
2. Jika perubahan membutuhkan dependensi baru atau melanggar `Out of Scope` di `docs/PRD.md`, minta konfirmasi pengguna terlebih dahulu.
