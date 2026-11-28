# AI Agent Execution Plan

## Tahapan Pengerjaan Platform Pembelajaran HTML & CSS

-   **Versi:** 1.0
-   **Acuan utama:** `PRD.md`
-   **Mode kerja:** Bertahap, berbasis checkpoint, dan tidak melompati
    persetujuan
-   **Tujuan:** Mengarahkan AI coding agent dari persiapan repository
    sampai MVP selesai dan siap diuji/deploy.

------------------------------------------------------------------------

## 1. Instruksi Utama untuk AI Agent

Kamu bertindak sebagai senior product engineer, UI engineer, dan
full-stack engineer yang mengimplementasikan produk berdasarkan
`PRD.md`.

### Aturan wajib

1.  Baca `PRD.md` secara menyeluruh sebelum mengubah kode.
2.  Periksa kondisi repository terlebih dahulu. Jangan mengasumsikan
    project kosong.
3.  Jangan menghapus, menimpa, atau merombak file yang sudah ada tanpa
    memahami dampaknya.
4.  Kerjakan satu fase pada satu waktu.
5.  Setelah setiap checkpoint, laporkan:
    -   Apa yang dikerjakan.
    -   File yang dibuat/diubah.
    -   Perintah yang dijalankan.
    -   Hasil lint, typecheck, test, dan build yang relevan.
    -   Screenshot atau cara memverifikasi UI bila relevan.
    -   Masalah yang belum selesai.
6.  Jangan mengklaim test berhasil jika belum benar-benar
    menjalankannya.
7.  Jika ada keputusan produk yang belum jelas dan berdampak besar,
    berhenti dan ajukan satu pertanyaan yang paling penting.
8.  Jangan mengganti nama produk. Gunakan placeholder netral sampai nama
    final diberikan.
9.  Jangan membuat fitur dekoratif yang tidak berfungsi. Tombol, link,
    tab, dan kontrol harus memiliki perilaku nyata atau ditandai jelas
    sebagai belum aktif.
10. Jangan menambahkan dependency tanpa alasan. Jelaskan manfaat dan
    dampaknya.
11. Jaga aksesibilitas, responsive behavior, keamanan, dan
    maintainability.
12. Jangan memasukkan secret, token, atau kredensial ke repository.
13. Jangan menggunakan data pribadi nyata untuk seed/demo.
14. Perubahan scope harus mendapat persetujuan pemilik produk.

### Aturan checkpoint

-   Selesaikan fase yang sedang berjalan.
-   Jalankan verifikasi yang ditentukan.
-   Berikan laporan hasil.
-   **Berhenti dan tunggu persetujuan pengguna sebelum masuk ke fase
    berikutnya**, terutama pada batas yang ditandai approval gate.
-   Jangan mengerjakan banyak fase sekaligus hanya agar terlihat cepat.

## 2. Kondisi dan Batas Awal

Keputusan produk saat ini: - Target: pemula. - Materi: HTML dan CSS. -
Metode: hybrid learning dengan cerita dan praktik. - Identitas: game. -
Visual: hybrid pixel art dan modern UI. - Navigasi: game HUD. -
Playground: split view pada desktop. - Model bisnis: gratis. - Nama
produk: belum diputuskan. - Backend: **belum boleh dimulai pada fase
awal**.

Stack frontend baseline yang dapat digunakan setelah memeriksa
repository: - Next.js App Router. - TypeScript. - Tailwind CSS. -
lucide-react.

Jangan menginisialisasi ulang project jika project yang sesuai sudah
tersedia. Jika stack aktual berbeda, laporkan dan minta keputusan
sebelum migrasi besar.

------------------------------------------------------------------------

# Fase 0 --- Repository Audit dan Persiapan

## Tujuan

Memahami project saat ini dan memastikan lingkungan pengembangan siap.

## Tugas

1.  Periksa struktur folder dan file.
2.  Periksa `package.json`, lockfile, konfigurasi Next.js, TypeScript,
    Tailwind, ESLint, dan scripts.
3.  Periksa versi Node.js dan package manager.
4.  Jalankan aplikasi yang sudah ada jika memungkinkan.
5.  Identifikasi halaman, komponen, style, dan dependency yang sudah
    tersedia.
6.  Baca dokumentasi project seperti README dan instruksi agent.
7.  Catat kondisi awal Git dan perubahan pengguna. Jangan membuang
    perubahan yang belum di-commit.

## Output

-   Ringkasan kondisi repository.
-   Daftar teknologi dan versi.
-   Daftar masalah awal.
-   Rencana perubahan minimum.

## Verifikasi

-   Project dapat dijalankan atau kegagalan awal terdokumentasi.
-   Tidak ada file pengguna yang terhapus.
-   Agent memahami struktur project.

## Checkpoint 0

Laporkan audit dan tunggu persetujuan jika dibutuhkan perubahan
konfigurasi besar. Jangan mulai backend.

------------------------------------------------------------------------

# Fase 1 --- Product Breakdown dan Technical Plan

## Tujuan

Mengubah PRD menjadi rencana implementasi yang dapat dikerjakan.

## Tugas

1.  Pecah PRD menjadi halaman, komponen, dan alur pengguna.
2.  Buat daftar route frontend.
3.  Tentukan struktur folder yang sesuai dengan project.
4.  Tentukan strategi design tokens.
5.  Tentukan data mock untuk UI awal.
6.  Identifikasi library editor yang akan dievaluasi, tetapi jangan
    memasangnya sebelum diperlukan.
7.  Buat daftar acceptance criteria untuk setiap halaman.
8.  Catat keputusan teknis dan pertanyaan terbuka.

## Output

-   `docs/implementation-plan.md`
-   `docs/route-map.md`
-   `docs/ui-component-inventory.md`
-   `docs/technical-decisions.md` bila diperlukan.

## Verifikasi

-   Semua halaman dan alur P0 dari PRD terpetakan.
-   Tidak ada backend/API/database yang dibuat.
-   Semua asumsi yang belum disetujui ditandai.

## Checkpoint 1

Tampilkan rencana implementasi dan tunggu persetujuan sebelum membangun
UI.

------------------------------------------------------------------------

# Fase 2 --- Design System dan Fondasi UI

## Tujuan

Membangun fondasi visual yang konsisten sebelum membuat semua halaman.

## Tugas

1.  Buat token warna:
    -   Background `#111827`
    -   Surface `#1F2937`
    -   Surface elevated `#283449`
    -   Primary `#69D391`
    -   Secondary `#78BCEB`
    -   Gold `#F4C96B`
    -   Purple `#A78BFA`
    -   Text `#F9FAFB`
    -   Muted `#A1AAB8`
2.  Atur typography:
    -   Sans-serif modern untuk UI.
    -   Pixel font hanya untuk label/dekorasi pendek.
    -   Monospace untuk kode.
3.  Buat komponen dasar:
    -   Button.
    -   Card.
    -   Badge/status.
    -   Progress bar.
    -   HUD navigation primitives.
    -   Section/container.
    -   Dialog/modal jika diperlukan.
4.  Buat state komponen: default, hover, focus, disabled, loading,
    error.
5.  Terapkan reduced motion.
6.  Pastikan kontras, focus state, dan semantic HTML.

## Output

-   Design tokens.
-   Komponen UI dasar.
-   Dokumentasi singkat penggunaan komponen.

## Verifikasi

-   Komponen konsisten.
-   Navigasi keyboard dapat digunakan.
-   Tampilan tidak pecah pada mobile.
-   Lint dan typecheck lulus.

## Checkpoint 2

Minta review visual sebelum melanjutkan halaman landing.

------------------------------------------------------------------------

# Fase 3 --- Landing Page

## Tujuan

Membangun halaman publik pertama sesuai desain produk.

## Struktur

1.  Game HUD navigation.
2.  Hero adventure.
3.  Learning features.
4.  Explore worlds.
5.  How to play.
6.  Coding playground preview.
7.  Final CTA.
8.  Footer.

## Tugas

1.  Implementasikan layout responsif.
2.  Gunakan placeholder brand yang netral, bukan nama final.
3.  Buat ilustrasi pixel art sebagai aset terpisah atau placeholder yang
    jelas.
4.  Buat kartu dunia belajar.
5.  Hubungkan anchor navigation.
6.  Pastikan CTA menuju route yang tersedia atau tampilkan status yang
    jujur.
7.  Buat mobile navigation yang dapat dibuka dan ditutup.
8.  Hindari gambar peta/ilustrasi tunggal yang memuat seluruh kontrol
    interaktif.

## Output

-   Landing page berfungsi.
-   Komponen section reusable.
-   Aset placeholder terdokumentasi.

## Verifikasi

-   Desktop, tablet, dan mobile.
-   Tidak ada horizontal overflow.
-   Semua link dan tombol memiliki perilaku yang benar.
-   Lint, typecheck, dan build lulus.

## Checkpoint 3 --- Approval Gate

Berikan screenshot dan daftar implementasi. Berhenti sampai pemilik
produk menyetujui landing page. Jangan lanjut ke dashboard sebelum
persetujuan.

------------------------------------------------------------------------

# Fase 4 --- Dashboard Pemain dengan Mock Data

## Tujuan

Membuat pengalaman setelah pengguna masuk, tanpa backend dahulu.

## Tugas

1.  Buat layout dashboard dengan game HUD.
2.  Tampilkan profil pemain dummy.
3.  Tampilkan level dan XP dummy.
4.  Tampilkan progress dunia.
5.  Tampilkan quest aktif.
6.  Tampilkan tombol melanjutkan petualangan.
7.  Buat empty state dan loading state visual.
8.  Pisahkan data mock dari komponen UI agar mudah diganti sumber
    datanya nanti.

## Output

-   Dashboard UI.
-   Mock data terstruktur.
-   Komponen progress dan quest.

## Verifikasi

-   Data dummy ditampilkan konsisten.
-   Empty state tersedia.
-   Navigasi menuju world map dan lesson bekerja menggunakan route
    frontend.
-   Responsive layout lulus pemeriksaan.

## Checkpoint 4

Tampilkan dashboard dan tunggu review.

------------------------------------------------------------------------

# Fase 5 --- World Map

## Tujuan

Membuat peta dunia belajar yang interaktif.

## Tugas

1.  Buat layout peta dengan ilustrasi/ornamen pixel art.
2.  Buat setiap world hotspot sebagai elemen UI independen.
3.  Implementasikan status locked, available, dan completed menggunakan
    mock data.
4.  Tampilkan detail dunia ketika hotspot/kartu dipilih.
5.  Tampilkan syarat pembukaan dunia terkunci.
6.  Sediakan alternatif daftar/kartu untuk aksesibilitas dan layar
    kecil.
7.  Pastikan peta tetap mudah digunakan pada mobile.

## Output

-   World map interaktif.
-   World card/detail panel.
-   Status dunia dari mock data.

## Verifikasi

-   Semua hotspot dapat diakses dengan keyboard.
-   Status dunia dapat dibedakan selain melalui warna.
-   Navigasi ke chapter/lesson yang tersedia bekerja.
-   Mobile tidak mengandalkan hover.

## Checkpoint 5

Tampilkan peta dan tunggu review.

------------------------------------------------------------------------

# Fase 6 --- Story Lesson dan Konten Awal

## Tujuan

Membuat template lesson berbasis cerita dan menyiapkan materi HTML/CSS
awal.

## Tugas

1.  Buat struktur lesson:
    -   Story intro.
    -   Character dialogue.
    -   Learning objectives.
    -   Explanation.
    -   Code example.
    -   Visual result.
    -   Practice.
    -   Continue to quest.
2.  Simpan konten lesson dalam struktur data terpisah dari UI.
3.  Buat materi awal HTML Village:
    -   Struktur dokumen HTML.
    -   Heading dan paragraph.
    -   Link dan image.
    -   List.
    -   Semantic HTML dasar.
4.  Buat materi awal CSS Workshop:
    -   Cara menghubungkan CSS.
    -   Selector.
    -   Color dan typography.
    -   Box model.
    -   Margin dan padding.
5.  Pastikan bahasa ramah pemula dan setiap lesson memiliki tujuan
    terukur.
6.  Tambahkan navigasi lesson sebelumnya/berikutnya.
7.  Sediakan cara melewati/membaca ulang dialog jika sesuai.

## Output

-   Template story lesson.
-   Konten chapter awal.
-   Data lesson terpisah.

## Verifikasi

-   Konten dapat dibaca tanpa bergantung pada animasi.
-   Contoh kode benar.
-   Tujuan dan latihan sesuai dengan materi.
-   Navigasi antarlesson berfungsi.

## Checkpoint 6

Minta review pengalaman belajar dan materi. Jangan menambah banyak
konten sebelum pola lesson disetujui.

------------------------------------------------------------------------

# Fase 7 --- Coding Playground HTML/CSS

## Tujuan

Membangun editor kode terintegrasi dan live preview.

## Tugas

1.  Evaluasi editor:
    -   Monaco Editor.
    -   Alternatif lebih ringan jika Monaco terlalu berat.
2.  Catat alasan pemilihan editor.
3.  Buat split view desktop:
    -   Instruksi.
    -   HTML editor.
    -   CSS editor.
    -   Live preview.
4.  Buat layout mobile berbasis tab/drawer.
5.  Implementasikan starter code per quest.
6.  Implementasikan tombol run, reset, dan check.
7.  Buat preview menggunakan iframe sandbox.
8.  Pastikan kode pengguna tidak dijalankan pada konteks utama aplikasi.
9.  Buat error state dan empty state.
10. Pastikan perubahan kode tidak membuat seluruh halaman kehilangan
    responsivitas.

## Output

-   Playground fungsional.
-   Live preview.
-   Starter code dan reset.
-   Komponen editor reusable.

## Verifikasi

-   HTML dan CSS dapat diedit terpisah.
-   Preview menampilkan output yang sesuai.
-   Reset mengembalikan starter code.
-   Preview terisolasi.
-   Penggunaan keyboard dan mobile diuji.
-   Performa editor diperiksa.

## Checkpoint 7 --- Approval Gate

Tampilkan demo playground dan minta persetujuan sebelum mengembangkan
evaluator yang lebih kompleks.

------------------------------------------------------------------------

# Fase 8 --- Quest Evaluation dan Feedback (Frontend/Local Prototype)

## Tujuan

Membuat sistem evaluasi quest awal yang dapat diuji tanpa backend.

## Tugas

1.  Definisikan format quest dan test case.
2.  Implementasikan evaluator sisi client untuk prototype dengan batasan
    yang jelas.
3.  Gunakan DOM inspection untuk persyaratan struktur.
4.  Gunakan computed style untuk persyaratan tampilan.
5.  Gunakan viewport test untuk persyaratan responsif jika relevan.
6.  Tampilkan hasil per kriteria: passed, failed, dan hint.
7.  Hindari evaluasi yang hanya mencari substring kode bila hasil
    browser lebih tepat.
8.  Pisahkan evaluator dari komponen UI.
9.  Beri tahu pengguna jika test tidak dapat dijalankan.

## Output

-   Format quest test case.
-   Evaluator prototype.
-   Feedback panel.
-   Quest result UI.

## Verifikasi

-   Test case valid lulus.
-   Test case yang salah gagal dengan alasan yang benar.
-   Hasil konsisten untuk input yang sama.
-   Kode pengguna tetap terisolasi.

## Checkpoint 8

Minta review tingkat kesulitan dan kualitas feedback.

------------------------------------------------------------------------

# Fase 9 --- Gamification dan Frontend State

## Tujuan

Menyambungkan penyelesaian lesson/quest dengan XP, level, achievement,
dan progres pada prototype.

## Tugas

1.  Definisikan aturan XP.
2.  Definisikan batas level.
3.  Definisikan achievement dan kriterianya.
4.  Definisikan status lesson dan quest.
5.  Implementasikan state prototype secara terpusat.
6.  Cegah pemberian reward berulang pada satu sesi.
7.  Buat halaman achievements dan profile.
8.  Buat riwayat penyelesaian dari mock/local state.
9.  Dokumentasikan batasan data lokal yang belum persisten lintas
    perangkat.

## Output

-   XP/level calculation.
-   Achievement UI.
-   Profile UI.
-   Frontend progress state.

## Verifikasi

-   Reward hanya diberikan pada kondisi yang benar.
-   Penyelesaian ulang tidak menggandakan reward tanpa aturan.
-   Progress bar sesuai state.
-   Semua status memiliki tampilan yang jelas.

## Checkpoint 9 --- Frontend MVP Review

Demo alur frontend lengkap dari landing → dashboard → world map → lesson
→ playground → quest result → reward. Berhenti dan minta persetujuan
eksplisit sebelum backend dimulai.

------------------------------------------------------------------------

# Fase 10 --- Backend Discovery dan Approval Gate

## Tujuan

Mempersiapkan fase backend hanya setelah frontend MVP disetujui.

## Prasyarat

Pemilik produk secara eksplisit menyetujui dimulainya backend.

## Tugas

1.  Tinjau ulang PRD dan UI yang telah disetujui.
2.  Identifikasi data yang perlu persisten.
3.  Tentukan stack backend, database, hosting, dan strategi autentikasi
    bersama pemilik produk.
4.  Buat domain model dan ERD.
5.  Definisikan API contract.
6.  Rancang validasi, otorisasi, rate limiting, dan logging.
7.  Rancang migrasi dan strategi backup.
8.  Jangan membuat layanan/akun cloud atau mengeluarkan biaya tanpa
    persetujuan.

## Output

-   Technical architecture.
-   ERD.
-   API specification.
-   Security plan.
-   Backend implementation plan.

## Verifikasi

-   Setiap kebutuhan backend terhubung ke requirement PRD.
-   Tidak ada keputusan infrastruktur berbiaya yang dibuat sepihak.

## Checkpoint 10

Tunggu persetujuan stack dan rancangan backend.

------------------------------------------------------------------------

# Fase 11 --- Backend, Database, dan Authentication

## Tujuan

Menyediakan layanan persisten dan aman untuk pengguna.

## Tugas

1.  Setup backend sesuai stack yang disetujui.
2.  Setup database dan migration.
3.  Implementasikan model user dan profile.
4.  Implementasikan registrasi, login, logout, dan session/token
    strategy.
5.  Implementasikan authorization.
6.  Implementasikan API world, chapter, lesson, quest, progress, XP, dan
    achievement.
7.  Validasi seluruh input.
8.  Pastikan operasi reward/progress idempotent.
9.  Tambahkan error handling dan logging.
10. Buat seed data development tanpa data pribadi nyata.
11. Dokumentasikan environment variables tanpa memasukkan secret ke Git.

## Output

-   Backend API.
-   Database schema dan migration.
-   Authentication.
-   Seed data.
-   API documentation.

## Verifikasi

-   Unit/integration tests.
-   Unauthorized request ditolak.
-   User tidak dapat membaca/mengubah data user lain.
-   Reward tidak terduplikasi.
-   Migration dapat dijalankan pada environment bersih.

## Checkpoint 11

Tampilkan hasil test API dan minta review sebelum integrasi frontend.

------------------------------------------------------------------------

# Fase 12 --- Integrasi Frontend dan Backend

## Tujuan

Mengganti mock data dengan data API secara bertahap.

## Tugas

1.  Buat typed API client/service.
2.  Integrasikan autentikasi.
3.  Integrasikan dashboard dan profil.
4.  Integrasikan world map dan konten lesson.
5.  Integrasikan penyimpanan progres.
6.  Integrasikan submission dan hasil evaluasi jika evaluator
    membutuhkan server.
7.  Integrasikan XP dan achievement.
8.  Tambahkan loading, error, retry, dan empty state.
9.  Pastikan UI tidak menampilkan data palsu saat API gagal.
10. Tangani session expiry dengan benar.

## Output

-   Frontend terintegrasi.
-   Mock data dihapus dari alur production.
-   Error/loading handling.

## Verifikasi

-   Alur end-to-end berjalan.
-   Data tetap tersedia setelah refresh/login ulang.
-   Kegagalan API ditangani.
-   Tidak ada secret pada bundle frontend.

## Checkpoint 12

Demo end-to-end dan tunggu persetujuan.

------------------------------------------------------------------------

# Fase 13 --- Admin dan Content Management (Jika Masuk Scope)

## Tujuan

Memungkinkan pengelolaan materi dan quest tanpa mengubah source code
secara manual.

## Tugas

1.  Konfirmasi apakah admin panel termasuk MVP.
2.  Rancang role dan permission.
3.  Buat CRUD world/chapter/lesson/quest/test case.
4.  Buat validasi konten.
5.  Buat preview sebelum publish.
6.  Pastikan perubahan konten tidak merusak progres pengguna.

## Output

-   Admin panel.
-   Role/permission.
-   Content validation.

## Verifikasi

-   Hanya role berwenang dapat mengelola konten.
-   Konten tidak valid tidak dapat dipublikasikan.
-   Perubahan konten diuji pada lesson/quest yang sudah ada.

## Checkpoint 13

Jika admin panel tidak disetujui, tandai fase ini sebagai out of scope
dan jangan dikerjakan.

------------------------------------------------------------------------

# Fase 14 --- Quality Assurance, Security, dan Accessibility

## Tujuan

Memastikan MVP stabil, aman, dan mudah digunakan.

## Tugas

1.  Jalankan lint, typecheck, unit test, integration test, dan build.
2.  Uji alur pengguna utama dari awal sampai akhir.
3.  Uji browser dan ukuran viewport yang disepakati.
4.  Uji keyboard navigation dan focus order.
5.  Uji kontras dan semantic structure.
6.  Uji reduced motion.
7.  Uji iframe sandbox dan input kode berbahaya.
8.  Uji autentikasi, authorization, validasi input, dan rate limiting.
9.  Uji kondisi jaringan/API gagal.
10. Periksa dependency dan secret handling.
11. Perbaiki bug berdasarkan prioritas blocker/critical/high/medium/low.

## Output

-   QA checklist.
-   Test report.
-   Daftar bug dan status.
-   Security review ringkas.
-   Accessibility review ringkas.

## Verifikasi

-   Tidak ada blocker/critical yang terbuka.
-   Semua acceptance criteria MVP diuji.
-   Hasil test dilaporkan berdasarkan eksekusi nyata.

## Checkpoint 14

Minta persetujuan untuk release candidate.

------------------------------------------------------------------------

# Fase 15 --- Deployment dan Dokumentasi

## Tujuan

Menyiapkan aplikasi agar dapat dijalankan dan dirilis.

## Tugas

1.  Konfirmasi target hosting dan biaya.
2.  Siapkan environment development/staging/production.
3.  Konfigurasi environment variables melalui secret manager/platform.
4.  Jalankan migration dengan prosedur aman.
5.  Deploy aplikasi.
6.  Verifikasi domain, HTTPS, routing, dan asset.
7.  Siapkan logging dan monitoring dasar.
8.  Siapkan backup database jika backend digunakan.
9.  Buat README setup lokal.
10. Buat dokumentasi deployment dan troubleshooting.
11. Buat panduan admin/content author bila relevan.

## Output

-   MVP ter-deploy.
-   README.
-   Deployment guide.
-   Environment variable reference tanpa nilai secret.
-   Release notes.

## Verifikasi

-   Smoke test production berhasil.
-   Tidak ada secret di source code atau log.
-   Alur utama dapat digunakan pada environment rilis.
-   Rollback plan tersedia.

## Checkpoint 15

Tampilkan URL rilis dan laporan smoke test. Tunggu persetujuan final.

------------------------------------------------------------------------

# Fase 16 --- User Acceptance Test dan Penutupan

## Tujuan

Memastikan produk memenuhi kebutuhan pemilik produk dan pengguna
sasaran.

## Skenario UAT minimum

1.  Pengunjung membuka landing page dan memahami fungsi produk.
2.  Pengguna memulai pengalaman belajar.
3.  Pengguna membuka dunia yang tersedia.
4.  Pengguna membaca story lesson.
5.  Pengguna mengedit HTML dan CSS.
6.  Pengguna melihat live preview.
7.  Pengguna mengirim/memeriksa quest.
8.  Pengguna menerima feedback yang sesuai.
9.  Pengguna menyelesaikan quest dan menerima reward.
10. Pengguna melihat progres pada dashboard/profile.
11. Pengguna refresh atau login ulang dan progres tetap benar (jika
    backend sudah aktif).
12. Pengguna dapat menyelesaikan alur pada layar kecil.

## Output

-   UAT checklist.
-   Daftar feedback.
-   Daftar perbaikan.
-   Keputusan release: approved atau perlu revisi.

## Definisi selesai

MVP selesai apabila: - Acceptance criteria P0/P1 yang disetujui
terpenuhi. - Seluruh alur utama berjalan. - Tidak ada bug
blocker/critical yang diketahui. - QA dan UAT telah dilakukan. -
Dokumentasi tersedia. - Pemilik produk menyetujui hasil akhir.

------------------------------------------------------------------------

## 3. Prioritas Eksekusi Ringkas

    Urutan Fase                             Status awal
  -------- -------------------------------- ------------------------
         0 Repository audit                 Belum dimulai
         1 Product breakdown                Belum dimulai
         2 Design system                    Belum dimulai
         3 Landing page                     Belum dimulai
         4 Dashboard mock                   Belum dimulai
         5 World map                        Belum dimulai
         6 Story lesson dan konten awal     Belum dimulai
         7 Coding playground                Belum dimulai
         8 Evaluasi quest prototype         Belum dimulai
         9 Gamification frontend            Belum dimulai
        10 Backend discovery dan approval   Menunggu persetujuan
        11 Backend dan database             Menunggu persetujuan
        12 Integrasi frontend/backend       Menunggu persetujuan
        13 Admin/content management         Perlu konfirmasi scope
        14 QA/security/accessibility        Belum dimulai
        15 Deployment                       Belum dimulai
        16 UAT dan penutupan                Belum dimulai

## 4. Format Laporan Setiap Fase

AI agent wajib menggunakan format berikut saat menyelesaikan fase:

### Phase \[nomor\] --- \[nama fase\]

**Status:** Completed / Blocked / Needs review

**Ringkasan** - Apa yang selesai.

**File berubah** - `path/file`: tujuan perubahan.

**Verifikasi** - `npm run lint` --- Passed/Failed/Not configured. -
`npm run typecheck` --- Passed/Failed/Not configured. - `npm test` ---
Passed/Failed/Not configured. - `npm run build` --- Passed/Failed/Not
configured. - Pemeriksaan manual --- langkah dan hasil.

**Masalah tersisa** - Daftar masalah atau `Tidak ada`.

**Keputusan yang dibutuhkan** - Pertanyaan spesifik, jika ada.

**Langkah berikutnya** - Fase berikutnya yang direncanakan, tetapi
jangan mulai sebelum checkpoint disetujui.

## 5. Instruksi Mulai untuk AI Agent

Mulai dari **Fase 0 --- Repository Audit dan Persiapan**.

Jangan langsung membuat ulang project, jangan mulai backend, jangan
membuat database, dan jangan mengerjakan seluruh fase sekaligus.

Setelah audit selesai: 1. Sajikan ringkasan kondisi project. 2. Laporkan
file dan konfigurasi yang relevan. 3. Berikan rencana perubahan minimum.
4. Tunggu persetujuan pengguna sebelum melanjutkan ke Fase 1.

**Sumber kebutuhan utama:** `PRD.md`. Jika dokumen ini dan instruksi
terbaru pemilik produk bertentangan, hentikan pekerjaan pada bagian
terkait dan minta klarifikasi; jangan memilih sendiri keputusan yang
berdampak besar.
