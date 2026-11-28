# Dokumentasi Aset Pixel Art Placeholder

Dokumen ini mencatat aset ilustrasi pixel art sementara (*placeholder assets*) yang dibuat pada **Fase 3 — Landing Page**. Aset disimpan terpisah di `public/assets/pixel/` agar mudah diganti oleh ilustrator atau ditingkatkan tanpa mengubah logika antarmuka.

---

## Daftar Aset (`public/assets/pixel/`)

| File | Dimensi (`viewBox` / Render) | Kegunaan | Status |
| :--- | :--- | :--- | :--- |
| `hero-adventure.svg` | `160×110` (`640×440`) | Ilustrasi utama Hero Adventure (karakter pemula, pondok HTML Village, menara suar kode, peti XP) | Placeholder SVG siap pakai |
| `world-html-village.svg` | `96×64` (`192×128`) | Ikon/kartu dunia 1 (**HTML Village**) | Placeholder SVG siap pakai |
| `world-css-workshop.svg` | `96×64` (`192×128`) | Ikon/kartu dunia 2 (**CSS Workshop**) | Placeholder SVG siap pakai |
| `world-layout-kingdom.svg` | `96×64` (`192×128`) | Ikon/kartu dunia 3 (**Layout Kingdom**) | Placeholder SVG siap pakai |
| `world-responsive-city.svg` | `96×64` (`192×128`) | Ikon/kartu dunia 4 (**Responsive City**) | Placeholder SVG siap pakai |
| `world-creators-realm.svg` | `96×64` (`192×128`) | Ikon/kartu dunia 5 (**Creator's Realm**) | Placeholder SVG siap pakai |
| `avatar-emerald.svg` | `24×24` (`64×64`) | Avatar karakter pemain tema hijau (`coder-emerald`) | Placeholder SVG siap pakai |
| `avatar-sky.svg` | `24×24` (`64×64`) | Avatar karakter pemain tema biru (`coder-sky`) | Placeholder SVG siap pakai |
| `avatar-gold.svg` | `24×24` (`64×64`) | Avatar karakter pemain tema emas (`coder-gold`) | Placeholder SVG siap pakai |
| `avatar-purple.svg` | `24×24` (`64×64`) | Avatar karakter pemain tema ungu (`coder-purple`) | Placeholder SVG siap pakai |
| `world-map-backdrop.svg` | `320×200` (`960×600`) | Latar dekoratif peta kepulauan 5 dunia belajar (terpisah dari tombol `<WorldHotspot>`) | Placeholder SVG dekoratif |
| `npc-aria.svg` | `24×24` (`64×64`) | Potret NPC pemandu HTML Village (**Aria**) untuk dialog Story Lesson | Placeholder SVG siap pakai |
| `npc-bima.svg` | `24×24` (`64×64`) | Potret NPC pengrajin CSS Workshop (**Bima**) untuk dialog Story Lesson | Placeholder SVG siap pakai |

---

## Aturan Teknis & Aksesibilitas (TD-05)

1. **Pemisahan Visual dan Kontrol Interaktif:**
   - Seluruh aset SVG murni bersifat ilustrasi visual (`shape-rendering="crispEdges"`, kelas `.pixel-art` dengan `image-rendering: pixelated`).
   - Tidak ada tombol, tautan, atau teks navigasi interaktif yang ditempel (*baked*) ke dalam file gambar. Elemen HUD dan tombol aksi selalu berupa elemen HTML semantik terpisah di komponen `components/pixel/*` dan `components/landing/*`.
2. **Kompatibilitas Next.js `<Image>`:**
   - Seluruh SVG dirender menggunakan `next/image` dengan properti `unoptimized` agar tepi piksel tetap tajam tanpa optimasi ulang yang memburamkan piksel.
3. **Aksesibilitas:**
   - Setiap `<Image>` wajib membawa atribut `alt` deskriptif Bahasa Indonesia atau `alt=""` bila murni dekoratif.
4. **Kepatuhan Palet:**
   - Semua ilustrasi memakai palet gelap aplikasi (`#111827`, `#1F2937`, `#283449`) dan aksen PRD (`#69D391`, `#78BCEB`, `#F4C96B`, `#A78BFA`).
