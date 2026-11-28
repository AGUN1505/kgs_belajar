# Inventaris Komponen UI (UI Component Inventory)

- **Acuan utama:** [PRD_Platform_Pembelajaran_HTML_CSS.md](file:///D:/laragon/www/kgs/kgs_web/PRD_Platform_Pembelajaran_HTML_CSS.md) & [docs/implementation-plan.md](file:///D:/laragon/www/kgs/kgs_web/docs/implementation-plan.md)
- **Ikon UI:** `lucide-react` (dipasang pada Fase 2; belum dipasang pada Fase 1)
- **Aturan Umum Komponen:**
  - Komponen UI hanya menangani presentasi dan interaksi antarmuka; data kurikulum dan kalkulasi gamifikasi berasal dari `data/` dan `lib/`.
  - Semua komponen interaktif wajib mendukung `default`, `hover`, `focus-visible`, dan `disabled` (serta `loading`/`empty`/`error` bila relevan).
  - Status pembelajaran tidak boleh hanya mengandalkan warna — wajib disertai ikon dan label teks.

---

## 1. Primitif Design System (`components/ui/`) — Fase 2

| Komponen | Peran & Varian | Props / State Utama | Aksesibilitas & Catatan Teknis |
| :--- | :--- | :--- | :--- |
| `Button` | Tombol aksi utama & sekunder. Varian: `primary`, `secondary`, `ghost`, `danger`. Ukuran: `sm`, `md`, `lg`. | `variant`, `size`, `isLoading`, `disabled`, `leftIcon`, `rightIcon`, `asChild` / `ButtonLink` untuk `<Link>` | Kontras teks gelap `#0B1F14` pada varian `primary` (`#69D391`). State loading menonaktifkan klik dan menampilkan `aria-busy="true"`. |
| `Card` | Wadah konten/panel. Varian: `default` (`#1F2937`), `elevated` (`#283449`), `interactive`, `pixel-framed` (aksen sudut piksel halus). | `variant`, `padding`, `as` (`div`, `article`, `section`) | Border kontras memadai (`#374151`), tidak memicu animasi mencolok saat `prefers-reduced-motion`. |
| `Badge` / `StatusBadge` | Label status & tag. Varian: `completed`, `available`, `locked`, `xp`, `quest`, `passed`, `failed`, `coming-soon`. | `variant`, `label`, `icon`, `pixelLabel` (opsional font pixel untuk tag pendek) | Selalu menampilkan ikon `lucide-react` + teks eksplisit (mis. gembok + "Terkunci"). |
| `ProgressBar` | Indikator XP level dan progres chapter/dunia. Varian: `xp` (Gold `#F4C96B`), `world` (Primary `#69D391`). | `value`, `max`, `label`, `showPercentage`, `size` | Menggunakan `role="progressbar"`, `aria-valuenow`, `aria-valuemin={0}`, `aria-valuemax`, dan `aria-label`. |
| `SectionContainer` | Pembungkus lebar maksimal & padding responsif antar section. | `maxWidth` (`default`, `wide`, `narrow`), `id`, `className` | Menjaga keseragaman margin horizontal di desktop, tablet, dan mobile (mencegah overflow). |
| `Dialog` | Modal konfirmasi atau info detail aksesibel. | `open`, `onClose`, `title`, `description`, `children` | Menutup lewat `Esc`, mengembalikan fokus ke pemicu saat ditutup, `role="dialog"`, `aria-modal="true"`, serta mendukung cleanup `<Activity>` via `useLayoutEffect`. |
| `Tabs` | Navigasi tab untuk Playground mobile & filter halaman Achievements. | `tabs`, `activeTab`, `onChange`, `ariaLabel` | Mendukung navigasi panah kiri/kanan keyboard (`role="tablist"`, `role="tab"`, `aria-selected`). |
| `EmptyState` | Tampilan ketika data belum tersedia (mis. pemain baru belum punya achievement/riwayat). | `icon`, `title`, `description`, `action` | Ramah pemula, selalu menawarkan aksi langkah berikutnya yang nyata. |
| `LoadingState` | Skeleton loader untuk kartu, list, dan workspace playground. | `variant` (`card`, `dashboard`, `playground`), `count` | Memberi `aria-busy="true"` & teks `sr-only` `"Memuat..."`. |
| `ErrorState` | Panel pesan error ramah pengguna dengan opsi muat ulang. | `title`, `message`, `onRetry` | Tidak pernah menampilkan stack trace mentah kepada pemula. |

---

## 2. Game HUD & Navigasi (`components/hud/`) — Fase 2, 3, 4

| Komponen | Fase | Tanggung Jawab | Catatan Perilaku |
| :--- | :--- | :--- | :--- |
| `BrandMark` | Fase 2–3 | Menampilkan placeholder nama produk netral dari `data/brand.ts` + lencana pixel kecil | Mudah diubah satu tempat ketika nama & logo final disepakati. |
| `PublicHudNav` | Fase 3 | Navbar atas Landing Page gaya game HUD: `BrandMark`, anchor `#fitur`, `#dunia`, `#cara-bermain`, `#playground`, tombol CTA utama, dan tombol menu mobile | Sticky header dengan backdrop blur ringan, fokus terlihat jelas. |
| `GameHudBar` | Fase 4 | Navbar utama seluruh rute `(game)/*`: `BrandMark`, tautan aktif (`Dashboard`, `World Map`, `Achievements`, `Profile`), `HudPlayerStats`, dan tombol menu mobile | Link belum aktif (mis. sebelum Fase 9) ditampilkan jujur dengan badge `Segera Hadir` atau tidak dibuat mati. |
| `HudPlayerStats` | Fase 4 | Ringkasan ringkas di HUD: `PixelAvatar` mini, badge `LVL`, nilai XP + mini progress bar | Memakai `--font-pixel` hanya untuk label pendek `LVL` / `XP`. |
| `HudMobileDrawer` | Fase 3–4 | Drawer navigasi layar kecil (`< md`) | Menutup otomatis saat link diklik (`onNavigate`) dan memiliki cleanup `useLayoutEffect` agar tidak tertinggal terbuka akibat Next.js `<Activity>`. |

---

## 3. Aset & Ornamen Pixel Art (`components/pixel/`) — Fase 2 s.d. 5

| Komponen | Fase | Peran | Aturan Implementasi |
| :--- | :--- | :--- | :--- |
| `PixelHeroScene` | Fase 3 | Ilustrasi adegan petualangan pemula di Hero Landing Page | SVG pixel art terpisah & teroptimasi; diberi `aria-hidden="true"` jika dekoratif atau `role="img"` + `aria-label` bila bermakna. |
| `PixelAvatar` | Fase 4 | Avatar karakter pemain (beberapa pilihan aman non-PII) | Ukurannya terstandar (`sm`, `md`, `lg`) dengan border piksel halus dan `alt` deskriptif. |
| `PixelWorldArtwork` | Fase 3 & 5 | Ilustrasi ikonik masing-masing dari 5 dunia belajar | Setiap dunia punya ikon/aset tersendiri (bukan satu gambar raksasa berisi kontrol). |
| `PixelCharacterPortrait` | Fase 6 | Potret NPC pemandu untuk Story Lesson | Dipadukan dengan `CharacterDialogue` sebagai konteks cerita. |
| `PixelBadgeIcon` | Fase 9 | Ikon lencana pixel untuk achievement | Dilengkapi varian terkunci (monokrom/redup + ikon gembok) dan terbuka (berwarna). |

---

## 4. Komponen Landing Page (`components/landing/`) — Fase 3

| Komponen | Bagian PRD | Isi & Perilaku |
| :--- | :--- | :--- |
| `HeroAdventure` | Hero adventure | Headline jelas untuk pemula, subjudul gratis & berbasis praktik, CTA utama ke alur belajar + CTA sekunder lihat dunia, berpasangan dengan `PixelHeroScene`. |
| `LearningFeatures` | Ringkasan fitur (`#fitur`) | Grid kartu fitur utama (Cerita & Karakter, Editor HTML & CSS Langsung, Umpan Balik Terarah, XP & Achievement). |
| `ExploreWorlds` | Kartu dunia belajar (`#dunia`) | Menampilkan 5 dunia belajar (`HTML Village`, `CSS Workshop`, `Layout Kingdom`, `Responsive City`, `Creator's Realm`) beserta fokus materi & status ketersediaan awal secara jujur. |
| `HowToPlay` | Alur belajar (`#cara-bermain`) | 4 langkah terstruktur: **Explore → Learn → Practice → Create** dengan kartu bernomor pixel & deskripsi sederhana. |
| `PlaygroundPreview` | Preview coding playground (`#playground`) | Pratinjau UI split-view interaktif ringan (toggle contoh preset tema/teks sederhana atau tampilan statis interaktif) **tanpa** memuat library code editor penuh agar performa landing tetap cepat. |
| `FinalCta` | CTA Penutup | Ajakan memulai petualangan HTML & CSS gratis beserta tombol ke route yang aktif. |
| `LandingFooter` | Footer | Identitas placeholder netral, tautan bagian landing, status MVP gratis untuk pemula, tanpa klaim copyright/domain final. |

---

## 5. Komponen Dashboard Pemain (`components/dashboard/`) — Fase 4

| Komponen | Peran | State Wajib |
| :--- | :--- | :--- |
| `PlayerProfileCard` | Menampilkan avatar, nama dummy pemain, level, XP saat ini, dan progress bar menuju level berikutnya. | `default`, `loading` |
| `ContinueAdventureBanner` | Kartu hero utama dashboard dengan judul chapter/quest aktif terakhir dan tombol CTA "Lanjutkan Pelajaran Terakhir". | `default`, `empty` (untuk pemain baru → "Mulai Lesson Pertama") |
| `WorldProgressList` | Ringkasan progres tiap dunia dengan progress bar dan link langsung ke `/worlds/[worldSlug]`. | `default`, `loading` |
| `ActiveQuestCard` | Menampilkan daftar quest yang berstatus `in_progress` atau direkomendasikan berikutnya. | `default`, `empty` |
| `RecentAchievementsCard` | Menampilkan hingga 3 achievement terakhir yang diperoleh + tautan ke daftar achievement. | `default`, `empty` |
| `NextStepRecommendation` | Kartu panduan langkah berikutnya bagi pemula agar tidak bingung harus membuka apa. | `default` |
| `MockStateSwitcher` *(opsional UI uji)* | Kontrol kecil berlabel jelas `"Mode Preview Data Mock: Pemain Aktif / Pemain Baru"` untuk memverifikasi empty state di Fase 4 sebelum backend ada. | `default` |

---

## 6. Komponen World Map (`components/world-map/`) — Fase 5

| Komponen | Peran | Aturan Ketercapaian & Aksesibilitas |
| :--- | :--- | :--- |
| `InteractiveWorldMap` | Kanvas peta bergaya game dengan latar jalur petualangan pixel art dan 5 `WorldHotspot`. | Kontainer peta dekoratif terpisah dari elemen interaktif; responsif pada desktop/tablet. |
| `WorldHotspot` | Tombol posisi dunia (`<button type="button">`) yang berdiri sendiri di atas jalur peta. | Memiliki `aria-label` lengkap (nama dunia + status), indikator terpilih `aria-pressed`, status fokus jelas, dan ikon pembeda status. |
| `WorldDetailPanel` | Panel detail dunia yang dipilih: deskripsi, hasil belajar, daftar chapter, status (`completed`/`available`/`locked`), syarat pembukaan bila terkunci, dan tombol buka dunia (`/worlds/[worldSlug]`). | Jika terkunci, tombol membuka dunia dinonaktifkan/tidak ditampilkan dan alasan syarat ditampilkan jelas. |
| `WorldAccessibleList` | Tampilan daftar/kartu vertikal seluruh dunia. | Menjadi tampilan utama pada mobile dan tersedia sebagai alternatif aksesibel bagi pengguna keyboard/screen reader (tanpa ketergantungan hover). |

---

## 7. Komponen Story Lesson (`components/lesson/`) — Fase 6

| Komponen | Peran | Catatan UX & Aksesibilitas |
| :--- | :--- | :--- |
| `StoryIntro` | Banner pembuka narasi chapter yang mengaitkan konsep HTML/CSS dengan dunia game. | Teks kontras tinggi di atas surface `#1F2937`. |
| `CharacterDialogue` | Kotak dialog `PixelCharacterPortrait` + percakapan singkat pengantar materi. | Menyediakan tombol **"Lewati Dialog"** dan **"Baca Ulang"**; semua isi dialog tetap dapat dibaca langsung tanpa animasi. |
| `LearningObjectives` | Daftar poin tujuan belajar yang terukur untuk lesson tersebut. | Checklist jelas (ikon + teks). |
| `ConceptExplanation` | Penjelasan konsep inti dengan bahasa ramah pemula, callout tips, dan sorotan tag/properti. | Ukuran font minimum `16px`, spasi nyaman, tidak memakai pixel font pada teks penjelasan. |
| `CodeVisualExample` | Panel berdampingan berisi potongan kode HTML/CSS terformat dan hasil visual pratinjau. | Contoh kode benar secara sintaks; hasil visual dirender aman. |
| `QuickPractice` | Mini-latihan interaktif ringan (mis. tebak tag yang tepat atau lengkapi atribut) sebelum masuk ke coding playground penuh. | Memberi umpan balik langsung yang memandu, bukan menghukum kesalahan. |
| `LessonNavigation` | Bar navigasi bawah: tombol Lesson Sebelumnya, status penyelesaian lesson, dan CTA **"Lanjut ke Quest"** (`/play/[questSlug]`). | Konsisten di seluruh chapter. |

---

## 8. Komponen Coding Playground & Evaluasi (`components/playground/`) — Fase 7 & 8

| Komponen | Fase | Peran & Perilaku |
| :--- | :--- | :--- |
| `PlaygroundShell` | Fase 7 | Mengatur tata letak split-view desktop (kiri: instruksi & feedback; tengah: editor HTML & CSS terpisah; kanan: live preview) serta mode tab/drawer di mobile agar tidak ada scroll horizontal dan halaman tetap responsif saat user mengetik kode. |
| `QuestInstructionPanel` | Fase 7 | Menampilkan judul quest, ringkasan cerita singkat, daftar kriteria tugas, dan tombol petunjuk opsional. |
| `CodeEditorPanel` | Fase 7 | Wrapper lazy-loaded (`dynamic(..., { ssr: false })`) dengan skeleton `LoadingState` untuk editor HTML dan CSS terpisah (rekomendasi: CodeMirror 6, keputusan final saat Fase 7), lengkap dengan pembatas ukuran input wajar. |
| `LivePreviewFrame` | Fase 7 | Merender hasil gabungan HTML + CSS di dalam `<iframe>` dengan atribut `sandbox` ketat (terisolasi dari DOM dan storage aplikasi utama), mendukung toggle ukuran viewport preview (Desktop / Mobile) untuk menguji layout. |
| `PlaygroundToolbar` | Fase 7 | Tombol **Jalankan** (Run), **Reset Kode** (dengan dialog konfirmasi bila ada perubahan), dan **Periksa Quest** (Check), serta indikator status validasi. |
| `FeedbackPanel` | Fase 8 | Menampilkan daftar setiap kriteria test case quest dengan `StatusBadge` (`Passed` / `Failed`), pesan alasan gagal yang jelas, dan `hint` perbaikan per kriteria. |
| `QuestResultPanel` | Fase 8 | Panel/dialog ringkasan hasil pemeriksaan quest: status lulus/belum lulus, jumlah kriteria tercapai, XP yang diperoleh (serta keterangan bila quest sudah pernah diselesaikan sebelumnya), tombol **Coba Lagi** atau **Lanjut ke Lesson Berikutnya**. |

---

## 9. Komponen Gamification & Profile (`components/profile/`) — Fase 9

| Komponen | Peran | State Wajib |
| :--- | :--- | :--- |
| `AchievementCard` | Kartu satu lencana achievement (`PixelBadgeIcon`, judul, deskripsi, syarat terukur, status diraih/belum, tanggal/momen diraih di sesi lokal). | `unlocked`, `locked` |
| `AchievementGrid` | Daftar achievement dengan filter tab (`Semua`, `Sudah Diraih`, `Belum Diraih`). | `default`, `empty` |
| `ProfileEditorCard` | Ringkasan profil pemain + form edit aman (nama tampilan fiktif/panggilan dan pilihan avatar pixel). Validasi panjang/karakter input; tanpa email/data sensitif. | `default`, `editing`, `error` |
| `CompletionHistoryList` | Daftar riwayat penyelesaian lesson & quest dari state lokal, lengkap dengan keterangan jujur bahwa penyimpanan lintas perangkat aktif setelah fase backend. | `default`, `empty` |

---

## 10. Matriks State Komponen Wajib

Setiap komponen di atas akan diuji pada implementasinya untuk memastikan dukungan state berikut:
1. **Default:** Tampilan normal sesuai design tokens.
2. **Hover & Active:** Feedback visual halus yang menghormati `prefers-reduced-motion`.
3. **Focus-visible:** Ring fokus kontras (`2px solid #78BCEB`) yang tidak terpotong `overflow-hidden`.
4. **Disabled:** Opacity terkontrol, `cursor: not-allowed`, atribut `disabled` / `aria-disabled="true"`, dan alasan jelas pada konteks terkunci.
5. **Loading:** Skeleton stabil tanpa layout shift untuk rute/panel asinkron dan lazy-loaded editor.
6. **Empty:** Pesan informatif ramah pemula + tombol aksi lanjutan pada dashboard, achievement, riwayat, dan output preview kosong.
7. **Error:** Pesan kesalahan terlokalisasi + tombol coba lagi/reset (mis. CSS/HTML terlalu panjang atau gagal merender preview) tanpa merusak keseluruhan halaman.
