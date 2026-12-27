# DESIGN SYSTEM

Dokumen Penanggung Jawab: PERANCANG
Status: Frozen V1

---

## 01 Brand Identity
Minimalis, tenang, atmosferik, kontras tinggi, presisi.

## 02 Colour Palette
Dilarang menggunakan nilai warna arbitrer di luar tabel token ini:

| Nama Token | Nilai | Peruntukan Elemen |
|---|---|---|
| Canvas Base | `#000000` | Latar belakang kanvas ASCII black hole |
| Surface Glass | `rgba(10, 10, 12, 0.72)` | Panel daftar artifact dan kolom pencarian (`backdrop-filter: blur(12px)`) |
| Surface Solid | `#09090B` | Toolbar atas viewer dan fallback tanpa blur |
| Viewer Canvas | `#FFFFFF` | Latar fallback iframe agar artifact bertema terang tampil akurat |
| Row Hover | `rgba(255, 255, 255, 0.04)` | Latar baris artifact saat disorot kursor |
| Border | `#27272A` | Garis pembatas panel, input, dan baris artifact |
| Border Subtle | `#1F1F23` | Garis pemisah tipis antar baris daftar |
| Text Primary | `#F4F4F5` | Judul portal, judul artifact, label tombol sekunder |
| Text Muted | `#A1A1AA` | Subjudul, metadata nama berkas, ukuran, tanggal, placeholder |
| Text Inverse | `#0A0A0A` | Teks di atas tombol aksen utama |
| Accent Primary | `#F97316` | Tombol `Buka`, ring fokus, aksen aktif |
| Accent Hover | `#EA580C` | Keadaan hover tombol utama |
| Hole Deep | `#4A140B` | Lapisan luar terdingin piringan akresi ASCII |
| Hole Crimson | `#9A2A12` | Lapisan gas rendah piringan akresi ASCII |
| Hole Ember | `#EA580C` | Lapisan gas menengah piringan akresi ASCII |
| Hole Amber | `#F59E0B` | Lapisan gas panas piringan akresi ASCII |
| Hole Core | `#FDE68A` | Puncak kilau piringan dan busur lensa gravitasi |
| Star Field | `#D4D4D8` | Bintang redup pada latar kosong luar horizon |

## 03 Typography
- **Font Family Utama:** `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
- **Font Family Monospace:** `"Cascadia Code", Consolas, "Liberation Mono", "Courier New", monospace`
- **H1 (Portal Title):** `28px`, Bold (`700`), Line-height `1.2`, Letter-spacing `0.06em`
- **Subtitle:** `14px`, Regular (`400`), Line-height `1.5`
- **Artifact Title:** `16px`, Semibold (`600`), Line-height `1.4`
- **Input Text:** `15px`, Regular (`400`), Line-height `1.5`
- **Metadata / Badge:** `12px`, Regular/Medium, Line-height `1.4` (monospace untuk nama berkas)
- **Button Text:** `14px`, Semibold (`600`), Line-height `1`

## 04 Spacing
Skala jarak kelipatan 8px secara konsisten:
- `4px` (0.5x): Jarak mikro antar teks dan ikon
- `8px` (1x): Jarak antar elemen dalam baris metadata
- `16px` (2x): Padding horizontal baris/tombol/input dan jarak vertikal antar seksi kecil
- `24px` (3x): Padding kontainer panel dan jarak header ke kontrol pencarian
- `32px` (4x): Padding vertikal shell portal di mobile
- `48px` (6x): Margin atas shell portal di desktop

## 05 Border Radius
- Lencana / Badge: `6px`
- Input Pencarian & Tombol: `8px`
- Panel Daftar Artifact: `12px`

## 06 Components
- **Primary Button (`Buka`):** Latar `#F97316`, teks `#0A0A0A`, radius `8px`, tinggi minimum `40px`, padding `0 16px`, hover `#EA580C`.
- **Secondary Button (`Kembali` / `Tab Baru`):** Latar transparan / `#18181B`, border `1px solid #27272A`, teks `#F4F4F5`, radius `8px`, tinggi minimum `36px`, padding `0 12px`, hover border `#52525B`.
- **Search Input:** Latar `rgba(10, 10, 12, 0.72)`, border `1px solid #27272A`, radius `8px`, tinggi `44px`, padding `0 16px 0 40px`. Fokus: border `#F97316` dengan ring `0 0 0 3px rgba(249, 115, 22, 0.2)`.
- **Artifact List Panel:** Latar `rgba(10, 10, 12, 0.72)`, `backdrop-filter: blur(12px)`, border `1px solid #27272A`, radius `12px`, lebar maksimum `780px`.

## 07 Icons
- Ikon inline SVG murni bergaya garis (*outline*), `stroke-width="1.5"`, `stroke-linecap="round"`, `stroke-linejoin="round"`.
- Ukuran standar: `16px` (inline tombol dan search), `18px` (navigasi viewer).

## 08 Breakpoints
- **Mobile:** `< 640px` (baris artifact dapat menumpuk tombol penuh atau sejajar ringkas tanpa overflow horizontal).
- **Desktop / Tablet:** `>= 640px` (baris horizontal: info di kiri, tombol `Buka` di kanan).

## 09 Aturan Mutlak Antarmuka
1. Zero emoji pada seluruh teks UI, tombol, judul, maupun placeholder.
2. Zero external font/icon CDN agar tetap berjalan offline dan di balik firewall.
3. Hormati `prefers-reduced-motion: reduce` pada animasi kanvas latar.
4. Latar belakang kanvas ASCII black hole menggunakan resolusi sel halus (`6x10` desktop, `7x11` mobile), siklus POV otomatis `36 detik` (3/4 heroic, high-angle spiral, edge-on wide shot, under-disk sweep), serta dual-layer soft bloom.
