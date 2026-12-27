# SYSTEM ARCHITECTURE

Dokumen Penanggung Jawab: PEREKAYASA
Status: Frozen V1

---

## 01 System Overview

```text
[Developer / Analis]
        │
        ▼ (salin *.html ke artifacts/ lalu git push ke main)
[GitHub Repository: Kamen-Rider-Busdev/EXECUTIVE-SUMMARY]
        │
        ├── GitHub Actions: .github/workflows/UPDATE-MANIFEST.yml
        │       └── menjalankan: node scripts/generate-manifest.mjs
        │               └── menulis ulang: artifacts/manifest.js
        │
        └── GitHub Pages (branch main, root /, .nojekyll)
                └── menyajikan: index.html + assets/* + artifacts/*
                        │
                        ▼
                [Peramban Pengguna]
                        ├── Canvas ASCII Black Hole (assets/black-hole.js)
                        ├── Daftar + Search (assets/app.js + artifacts/manifest.js)
                        └── Overlay Iframe Viewer (./artifacts/<file>.html)
```

## 02 Tech Stack
Seluruh pustaka dan runtime terbatas pada tabel ini (zero runtime npm dependency):

| Ranah Sistem | Teknologi Terpilih | Keterangan |
|---|---|---|
| Markup | HTML5 Semantik | Path relatif `./...` untuk kompatibilitas sub-path GitHub Pages |
| Styling | CSS3 Murni | Custom properties, Flexbox, backdrop-filter, mobile-first |
| Logika Klien | Vanilla JavaScript (ES6+) | Tanpa bundler, tanpa framework, DOM API aman (`textContent`) |
| Latar Belakang | HTML5 Canvas 2D API | Animasi ASCII black hole prosedural orisinal |
| Generator Manifest | Node.js built-in (`fs`, `path`, `child_process`) | Zero external package |
| CI/CD Indeks | GitHub Actions | `actions/checkout@v4` + `actions/setup-node@v4` |
| Hosting | GitHub Pages | Mode deploy dari branch `main` folder `/ (root)` dengan `.nojekyll` |

## 03 Project Structure

```text
EXECUTIVE-SUMMARY/
├── .github/
│   └── workflows/
│       └── UPDATE-MANIFEST.yml
├── .nojekyll
├── AGENTS.md
├── CLAUDE.md
├── README.md
├── index.html
├── artifacts/
│   ├── manifest.js
│   └── DASHBOARD-LEADTIME-PSB-DUMMY.html
├── assets/
│   ├── style.css
│   ├── black-hole.js
│   └── app.js
├── scripts/
│   └── generate-manifest.mjs
└── docs/
    ├── PRD.md
    ├── DESIGN-SYSTEM.md
    └── ARCHITECTURE.md
```

## 04 Data Flow
1. **Penambahan Artifact:** Berkas `.html` baru ditempatkan di folder `artifacts/` lalu di-push ke `main`.
2. **Pemindaian Manifest:** GitHub Actions (atau pengguna lokal) menjalankan `node scripts/generate-manifest.mjs` yang membaca `<title>`/`<h1>`, ukuran berkas, dan tanggal komit terakhir via `git log`.
3. **Pembaruan Registri:** Skrip menghasilkan `artifacts/manifest.js` berisi `window.ARTIFACT_MANIFEST`. Jika tidak ada perubahan byte, CI tidak membuat commit baru.
4. **Inisialisasi Portal:** `index.html` memuat `./artifacts/manifest.js` secara sinkron (aman untuk HTTPS maupun `file://`), lalu `assets/app.js` merender daftar artifact terurut.
5. **Interaksi Viewer:** Saat tombol `Buka` diklik, `assets/app.js` mengunci scroll body, menjeda animasi kanvas latar, memuat `./artifacts/<file>` ke dalam `<iframe sandbox="allow-scripts allow-same-origin allow-forms allow-downloads allow-popups">`, dan mengaktifkan tautan `Tab Baru`.

## 05 Modular Rules & Guardrails
1. **Pemisahan Peran:** `black-hole.js` khusus animasi kanvas latar (mengekspos API minimal `pause()` dan `resume()`); `app.js` khusus daftar, pencarian, dan viewer; `style.css` khusus tampilan.
2. **Keamanan DOM:** Seluruh nilai dari `manifest.js` dirender memakai `textContent` dan atribut tervalidasi, tidak memakai `innerHTML` dari data dinamis.
3. **Anti-Loop CI:** Workflow wajib menyertakan filter `paths`, pemeriksaan aktor bot (`github.actor != 'github-actions[bot]'`), serta tag `[skip ci]` pada pesan komit otomatis.
4. **Path Relatif Mutlak:** Dilarang menulis `href="/..."` atau `src="/..."` karena situs GitHub Pages disajikan pada sub-path `/EXECUTIVE-SUMMARY/`.
