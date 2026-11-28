# Peta Route Frontend (Route Map)

- **Acuan utama:** [PRD_Platform_Pembelajaran_HTML_CSS.md](file:///D:/laragon/www/kgs/kgs_web/PRD_Platform_Pembelajaran_HTML_CSS.md) & [docs/implementation-plan.md](file:///D:/laragon/www/kgs/kgs_web/docs/implementation-plan.md)
- **Framework target:** Next.js `16.4.6` App Router (`cacheComponents: true`, `partialPrefetching: true`)

---

## 1. Arsitektur Routing & Kepatuhan Next.js 16

1. **Root Layout Tunggal (`app/layout.tsx`):**
   - Seluruh halaman (baik halaman publik `/` maupun area permainan `(game)/*`) berada di bawah satu Root Layout agar perpindahan dari Landing Page ke Dashboard/World Map tetap berupa client-side navigation tanpa full page reload (mengikuti aturan route groups Next.js).
   - Menggunakan tipe `LayoutProps<"/">`, atribut `<html lang="id">`, dan font dari `next/font/google`.
2. **Route Group Area Permainan (`app/(game)/layout.tsx`):**
   - Folder `(game)` membungkus rute aplikasi belajar tanpa mengubah segmen URL (`/dashboard`, `/worlds`, `/lessons/...`, `/play/...`, `/achievements`, `/profile`).
   - Menyediakan `GameHudBar` (level, XP, navigasi utama, mobile drawer).
   - Pada `/play/[questSlug]`, shell layout mengizinkan mode header ringkas agar ruang editor dan preview maksimal di desktop maupun mobile.
3. **Kepatuhan `cacheComponents: true` & Dynamic Segments:**
   - Rute dinamis (`/worlds/[worldSlug]`, `/lessons/[lessonSlug]`, `/play/[questSlug]`) **wajib** mendefinisikan `generateStaticParams()` berdasarkan katalog kurikulum statis di `data/` agar proses `next build` melakukan prerendering dengan aman tanpa error `cacheComponents`.
   - `params` ditangani sebagai `Promise` (`PageProps<'/...'>` dan `await params`). Jika ada parameter yang dibaca secara dinamis di luar static params, akses `params` wajib dibungkus `<Suspense>` atau memanggil `notFound()` untuk slug yang tidak valid.
4. **Penanganan React `<Activity>` pada Navigasi:**
   - Karena `cacheComponents: true` menjaga hingga 3 rute terakhir tetap ter-mount dalam kondisi hidden, semua menu dropdown, popover, dialog konfirmasi, dan `HudMobileDrawer` wajib menutup secara otomatis melalui cleanup `useLayoutEffect` atau handler `onNavigate` pada `<Link>`.

---

## 2. Daftar Route Frontend MVP

| Route | File App Router | Prioritas | Fase Target | Layout | Deskripsi & Kebutuhan PRD |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `/` | `app/page.tsx` | P0 | Fase 3 | Root + `PublicHudNav` | Landing page publik: hero, fitur, pratinjau dunia, alur belajar, preview playground, CTA, footer (**FR-01**) |
| `/dashboard` | `app/(game)/dashboard/page.tsx` | P0 | Fase 4 | Root + `(game)` HUD | Dashboard pemain: profil mock, level, XP, progres dunia, quest aktif, tombol lanjut, empty/loading state (**FR-03**) |
| `/worlds` | `app/(game)/worlds/page.tsx` | P0 | Fase 5 | Root + `(game)` HUD | Peta dunia interaktif: 5 hotspot dunia independen, status `completed`/`available`/`locked`, panel detail, daftar alternatif (**FR-04**) |
| `/worlds/[worldSlug]` | `app/(game)/worlds/[worldSlug]/page.tsx` | P0 | Fase 5–6 | Root + `(game)` HUD | Detail dunia: ringkasan cerita dunia, progres, daftar chapter, tautan ke setiap lesson & quest terkait (**FR-04, FR-05**) |
| `/lessons/[lessonSlug]` | `app/(game)/lessons/[lessonSlug]/page.tsx` | P0 | Fase 6 | Root + `(game)` HUD | Story lesson: intro cerita, dialog karakter, tujuan belajar, penjelasan, contoh kode + hasil visual, latihan singkat, navigasi (**FR-05**) |
| `/play/[questSlug]` | `app/(game)/play/[questSlug]/page.tsx` | P0 | Fase 7–8 | Root + `(game)` HUD | Coding playground HTML/CSS, live preview `iframe sandbox`, evaluasi per kriteria (`passed`/`failed` + `hint`), Quest Result (**FR-06, FR-07**) |
| `/achievements` | `app/(game)/achievements/page.tsx` | P0/P1 | Fase 9 | Root + `(game)` HUD | Daftar achievement terbuka & terkunci beserta syarat pembukaannya (**FR-08**) |
| `/profile` | `app/(game)/profile/page.tsx` | P0/P1 | Fase 9 | Root + `(game)` HUD | Profil pemain lokal, statistik XP/level, riwayat penyelesaian, edit nama/avatar lokal (**FR-08**) |

### Route Khusus Sistem
| File | Fungsi |
| :--- | :--- |
| `app/not-found.tsx` | Tampilan halaman tidak ditemukan (`404`) ramah pemula dengan tombol kembali ke `/` atau `/worlds`. |
| `app/(game)/loading.tsx` | Skeleton loading konsisten dengan tema gelap saat transisi segmen game. |
| `app/(game)/error.tsx` | Error boundary client dengan pesan ramah dan tombol coba lagi tanpa membocorkan stack trace ke pengguna. |

### Route Ditunda (BELUM DIBUAT Sebelum Persetujuan Fase Terkait)
| Route Rencana | Alasan Penundaan | Fase Terkait |
| :--- | :--- | :--- |
| `/login`, `/register` | Membutuhkan sistem autentikasi, sesi, dan persetujuan strategi backend (**FR-02**) | Fase 10 – Fase 12 |
| `/admin`, `/admin/*` | Pengelolaan konten memerlukan konfirmasi apakah admin panel masuk cakupan MVP (**FR-10**) | Fase 13 (opsional) |

---

## 3. Diagram Alur Navigasi Antar-Route

```text
                       ┌───────────────────────────┐
                       │     /  (Landing Page)     │
                       │  #fitur  #dunia  #cara    │
                       └─────────────┬─────────────┘
                                     │ CTA Mulai Belajar / Coba Peta
                        ┌────────────┴────────────┐
                        ▼                         ▼
             ┌─────────────────────┐   ┌─────────────────────┐
             │     /dashboard      │◄─►│       /worlds       │
             │ (Progres & Lanjut)  │   │  (Interactive Map)  │
             └──────────┬──────────┘   └──────────┬──────────┘
                        │                         │ pilih dunia available/completed
                        │                         ▼
                        │              ┌─────────────────────┐
                        │              │ /worlds/[worldSlug] │
                        │              │  (Daftar Chapter)   │
                        │              └──────────┬──────────┘
                        │                         │ pilih chapter
                        ▼                         ▼
             ┌───────────────────────────────────────────────┐
             │            /lessons/[lessonSlug]              │
             │   (Story Intro → Materi → Contoh → Latihan)   │
             └───────────────────────┬───────────────────────┘
                                     │ "Lanjut ke Quest"
                                     ▼
             ┌───────────────────────────────────────────────┐
             │              /play/[questSlug]                │
             │ (HTML/CSS Editor + Sandbox Preview + Result)  │
             └───────────────────────┬───────────────────────┘
                                     │ HUD Navigation
                        ┌────────────┴────────────┐
                        ▼                         ▼
             ┌─────────────────────┐   ┌─────────────────────┐
             │    /achievements    │   │      /profile       │
             └─────────────────────┘   └─────────────────────┘
```

---

## 4. Peta Slug Awal Kurikulum (Dummy & Materi Awal)

### 4.1 Slug Dunia (`/worlds/[worldSlug]`)
1. `html-village` — **HTML Village** (Fase 5–6: aktif & memiliki materi awal penuh)
2. `css-workshop` — **CSS Workshop** (Fase 5–6: aktif & memiliki materi awal penuh)
3. `layout-kingdom` — **Layout Kingdom** (Fase 5: terdaftar di peta sebagai `locked`, belum memiliki chapter/lesson aktif di MVP awal)
4. `responsive-city` — **Responsive City** (Fase 5: terdaftar di peta sebagai `locked`)
5. `creators-realm` — **Creator's Realm** (Fase 5: terdaftar di peta sebagai `locked`)

### 4.2 Slug Lesson & Quest Awal (`/lessons/[lessonSlug]` & `/play/[questSlug]`)

| Dunia | Urutan | Lesson Slug | Quest Slug | Topik Pembelajaran |
| :--- | :---: | :--- | :--- | :--- |
| `html-village` | 1 | `html-struktur-dokumen` | `quest-html-struktur-dokumen` | Struktur dokumen HTML (`<!DOCTYPE html>`, `html`, `head`, `body`) |
| `html-village` | 2 | `html-heading-paragraf` | `quest-html-heading-paragraf` | Heading (`h1`–`h3`) dan Paragraf (`p`) |
| `html-village` | 3 | `html-link-gambar` | `quest-html-link-gambar` | Link (`a`) dan Gambar (`img` dengan `alt`) |
| `html-village` | 4 | `html-list` | `quest-html-list` | Daftar berurutan & tidak berurutan (`ul`, `ol`, `li`) |
| `html-village` | 5 | `html-semantik-dasar` | `quest-html-semantik-dasar` | Elemen semantik (`header`, `main`, `section`, `footer`) |
| `css-workshop` | 1 | `css-menghubungkan-css` | `quest-css-menghubungkan-css` | Menghubungkan aturan CSS dengan elemen HTML |
| `css-workshop` | 2 | `css-selector-dasar` | `quest-css-selector-dasar` | Selector elemen, class (`.kelas`), dan id (`#unik`) |
| `css-workshop` | 3 | `css-warna-tipografi` | `quest-css-warna-tipografi` | Warna (`color`, `background-color`) dan ukuran/tinggi baris teks |
| `css-workshop` | 4 | `css-box-model` | `quest-css-box-model` | Konsep box model (`padding`, `border`, `margin`) |
| `css-workshop` | 5 | `css-margin-padding` | `quest-css-margin-padding` | Mengatur jarak antar elemen kartu dengan `margin` & `padding` |

---

## 5. Aturan Integritas Tautan & CTA Lintas Fase

Sesuai Aturan Wajib No. 9 pada `AI_Agent_Execution_Plan.md` dan `PRD` Bagian 8.1:
1. **Dilarang membuat tombol dekoratif palsu.** Setiap `<Link>` atau `<button>` harus melakukan aksi nyata atau secara jujur berstatus nonaktif (`disabled`) dengan label alasan (mis. `"Tersedia di Fase Berikutnya"` atau `"Selesaikan HTML Village terlebih dahulu"`).
2. **Transisi per Fase sebelum route target dibangun:**
   - Pada **Fase 3 (Landing Page)**: apabila route `/dashboard` atau `/worlds` belum dibangun, CTA utama di Landing Page boleh diarahkan ke bagian `#dunia` / `#playground` atau menampilkan dialog pratinjau jujur berlabel `"Mode Pratinjau — Dashboard & World Map aktif pada tahap berikutnya"` sampai Fase 4–5 menyambungkan route nyata.
   - Mulai **Fase 4 & Fase 5**: tautan HUD ke `/dashboard` dan `/worlds` langsung aktif menggunakan `<Link>`.
   - Pada Fase 4–8: tautan HUD ke `/achievements` dan `/profile` belum boleh menjadi link mati — tandai jujur sebagai `"Segera Hadir (Fase 9)"` atau sembunyikan sementara hingga Fase 9 dibangun, lalu aktifkan begitu route tersedia.
3. **Validasi Slug:** Mengakses `/worlds/slug-tidak-ada`, `/lessons/slug-tidak-ada`, atau `/play/slug-tidak-ada` wajib merender halaman `notFound()` yang ramah pengguna.

---

## 6. Ringkasan Acceptance Criteria Teknis per Route

- **Semua route:** Tidak ada horizontal overflow pada `375px`, `768px`, dan `1280px+`; semua interaksi dapat diakses via `Tab`/`Enter`/`Space`/`Esc`; fokus keyboard terlihat jelas (`#78BCEB`).
- **`/`:** 8 bagian landing lengkap, anchor scrolling berfungsi, drawer mobile menutup pada navigasi, tidak memuat bundle editor kode penuh di initial load.
- **`/dashboard`:** Menampilkan profil, level, XP, progres dunia, quest aktif, achievement terbaru, tombol lanjut valid, serta mendukung mode empty state pemain baru.
- **`/worlds` & `/worlds/[worldSlug]`:** Peta interaktif dengan hotspot terpisah + alternatif kartu/daftar aksesibel; status `locked` menjelaskan syarat pembukaan.
- **`/lessons/[lessonSlug]`:** Seluruh bagian lesson tampil berurutan, dialog dapat dilewati/diulang, contoh visual aman, navigasi antarlesson & ke quest berjalan.
- **`/play/[questSlug]`:** Editor HTML & CSS terpisah (lazy-loaded), preview di dalam `iframe sandbox`, tombol Run/Reset/Check berfungsi, feedback kriteria & Quest Result jelas.
- **`/achievements` & `/profile`:** Menampilkan status terkunci/terbuka dengan kriteria, riwayat penyelesaian lokal, edit profil aman, dan keterangan jelas bahwa penyimpanan masih lokal hingga fase backend.
