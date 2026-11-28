# Panduan Admin & Penulis Konten Kurikulum (`/admin`)

Panduan praktis bagi kurator dan pengelola konten kurikulum untuk menambah, mengubah, mempratinjau, serta mempublikasikan Dunia, Chapter, Story Lesson, Coding Quest, dan Test Case Evaluator secara aman.

---

## 1. Akses & Persyaratan Akun Admin

- Hanya pengguna dengan role `ADMIN` di database yang dapat membuka rute `/admin` serta mengakses seluruh API `/api/v1/admin/*`.
- Akun `LEARNER` maupun tamu akan ditolak dengan HTTP `401` / `403` dan halaman pesan akses ditolak.
- Untuk membuat admin di lingkungan staging/production, jalankan utilitas operator:
  ```bash
  BOOTSTRAP_ADMIN_EMAIL="kurator@domain-anda.example" \
  BOOTSTRAP_ADMIN_PASSWORD="<min-12-karakter>" \
  npm run db:bootstrap-admin
  ```

---

## 2. Alur Kerja Kurasi Konten di `/admin`

Panel `/admin` terdiri dari tiga tab utama:

### Tab 1: Dunia & Chapter
- **Membuat / Mengedit Dunia:** Klik **Tambah Dunia Baru** atau **Edit Dunia**.
  - Field penting: `Nama Dunia`, `Slug URL`, `Urutan (Order)`, `Status Publikasi` (`DRAFT` atau `PUBLISHED`), `Status Landing`, `Total XP`, `Accent Tone`, `Prasyarat Dunia (Slug)`.
  - **Validasi Circular Prerequisite:** Backend menolak pengaturan prasyarat dunia yang membentuk siklus (mis. Dunia A mensyaratkan Dunia B dan sebaliknya) dengan status `400 VALIDATION_ERROR`.
- **Membuat / Mengedit Chapter:** Klik **+ Tambah Chapter** pada kartu dunia target atau tombol edit chapter.
  - Gunakan tombol cepat **Edit Lesson** atau **Edit Quest** di setiap baris chapter untuk langsung membuka tab editor terkait pada chapter tersebut.

### Tab 2: Story Lesson & Preview
1. Pilih chapter target di dropdown **Pilih Chapter / Story Lesson** (default membuka chapter pertama `HTML Village · Ch 1`).
2. Lengkapi metadata (`Judul Lesson`, `Slug URL`, `Status Publikasi`, `Estimasi Menit`, `Hadiah XP`), pengantar cerita, dialog pemandu (`Aria`/`Bima`), blok penjelasan konsep, contoh kode HTML/CSS berpratinjau, serta latihan singkat (`Quiz`).
   - Kuis wajib memiliki minimal **2 opsi** dan minimal **1 jawaban benar**.
3. Klik **Pratinjau Story Lesson** untuk meninjau tampilan persis seperti yang dilihat siswa (termasuk Live Preview HTML/CSS dalam `<iframe sandbox="">`) sebelum mengubah status ke `PUBLISHED`.
4. Klik **Simpan Story Lesson**.

### Tab 3: Coding Quest, Test Cases & Preview Sandbox
1. Pilih chapter target di dropdown **Pilih Chapter / Coding Quest**.
2. Isi metadata quest (`Judul Quest`, `Slug URL`, `Hadiah XP`, `Tag Skenario`, `Ringkasan`, `Instruksi Brief Quest`), `Starter HTML`, `Starter CSS`, `Daftar Petunjuk Bertahap`, dan `Kriteria Tampilan UI`.
3. Kelola **Test Cases Evaluator** (`+ Tambah Test Case`): tiap test case memeriksa hasil render DOM/CSS siswa secara objektif menggunakan salah satu dari 11 rule evaluator.
4. Gunakan mode **Preview & Uji Sandbox Quest** untuk menjalankan evaluator langsung terhadap `Kode Uji HTML/CSS (Sandbox)` dan memastikan seluruh test case lolos sebelum mempublikasikan.
5. Klik **Publikasikan Quest** (atau ubah `Status Publikasi` ke `PUBLISHED`). Quest yang memiliki `0` test case **ditolak** untuk dipublikasikan oleh backend (`400 VALIDATION_ERROR`).

---

## 3. Daftar 11 Tipe Rule Evaluator (`QuestTestRule`)

| Kode Rule | Fungsi Pemeriksaan | Parameter Wajib |
| :--- | :--- | :--- |
| `element_exists` | Memeriksa minimal ada 1 elemen yang cocok dengan CSS selector. | `selector` |
| `element_count` | Memeriksa jumlah elemen yang cocok berada di rentang `[min, max]`. | `selector`, `min`, *(opsional `max`)* |
| `text_min_length` | Memeriksa panjang teks bersih elemen pertama memenuhi batas minimal. | `selector`, `min` |
| `attribute_non_empty` | Memeriksa elemen memiliki atribut HTML tidak kosong (mis. `alt`, `href`, `for`). | `selector`, `attribute` |
| `attribute_min_length` | Memeriksa panjang nilai atribut memenuhi batas minimal. | `selector`, `attribute`, `min` |
| `computed_style_min_px` | Memeriksa properti computed style (`font-size`, `padding-top`, dll.) dalam `px >= min`. | `selector`, `property`, `min` |
| `computed_style_min_number` | Memeriksa nilai angka computed style (`font-weight`, `opacity`, dll.) `>= min`. | `selector`, `property`, `min` |
| `computed_style_not` | Memeriksa computed style elemen **tidak** sama dengan daftar nilai terlarang (mis. `transparent`, `rgba(0, 0, 0, 0)`). | `selector`, `property`, `disallowedValues` |
| `computed_style_differs` | Memeriksa properti computed style antara `selector` dan `compareSelector` berbeda. | `selector`, `compareSelector`, `property` |
| `computed_style_line_height_ratio` | Memeriksa rasio `line-height / font-size` pada elemen `>= min` (keterbacaan teks). | `selector`, `min` |
| `no_horizontal_overflow` | Memeriksa `scrollWidth <= clientWidth` pada lebar viewport tertentu (mis. `viewportWidth: 375`). | *(opsional `viewportWidth` di test case)* |

---

## 4. Aturan Keamanan & Proteksi Progres Siswa (`409 CONFLICT`)

- **Sanitasi Skrip Berbahaya:** Konten `Lesson` (`exampleHtml`, `exampleCss`) maupun `Coding Quest` (`starterHtml`, `starterCss`) yang mengandung `<script>`, event inline `on*=`, skema `javascript:`, tag tersemat (`<iframe>`, `<object>`, `<embed>`, `<meta refresh>`), atau breakout `</style` **ditolak** oleh validasi server (`400 VALIDATION_ERROR`).
- **Perlindungan Progres Siswa:**
  - Chapter yang sudah memiliki rekaman progres lesson (`LessonProgress`) atau pengumpulan quest (`QuestSubmission`) **tidak dapat dihapus** (`409 CONFLICT`) agar riwayat XP dan pencapaian siswa tetap utuh.
  - `Slug URL` pada Lesson maupun Quest yang sudah pernah dikerjakan siswa **dikunci** (`disabled` di UI dan ditolak backend dengan `409 CONFLICT`) agar tautan serta riwayat transaksi XP tetap konsisten.
- **Praktik Aman:** Buat materi baru dalam status `DRAFT`, uji menyeluruh di mode Preview, lalu ubah ke `PUBLISHED` bila sudah siap diakses siswa.
