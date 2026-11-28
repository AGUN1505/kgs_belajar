# Product Requirements Document (PRD)

## Platform Pembelajaran HTML & CSS Berbasis Game

-   **Status:** Draft v1.0
-   **Nama produk:** Belum ditentukan (gunakan nama placeholder
    sementara)
-   **Jenis produk:** Web learning platform
-   **Model bisnis:** Gratis
-   **Target utama:** Pemula yang ingin belajar HTML dan CSS dari nol
-   **Bahasa awal:** Bahasa Indonesia (disiapkan agar mudah dilokalkan)
-   **Dokumen:** Product Requirements Document

------------------------------------------------------------------------

## 1. Ringkasan Produk

Produk ini adalah platform pembelajaran HTML dan CSS untuk pemula yang
menggabungkan pendekatan belajar konvensional dengan pengalaman bermain
game (*hybrid gamified learning*). Materi disampaikan melalui cerita,
karakter, dunia permainan, misi, dan tantangan coding. Pengguna belajar
konsep, menulis kode pada editor terintegrasi, melihat hasilnya secara
langsung, lalu menyelesaikan quest untuk memperoleh XP dan achievement.

Antarmuka menggabungkan **modern UI** dengan ilustrasi **pixel art**.
Navigasi utama menggunakan pola **game HUD**. Pada halaman latihan
desktop, editor HTML dan CSS ditampilkan berdampingan dengan live
preview. Produk harus gratis digunakan.

Nama produk belum diputuskan. Jangan menetapkan nama final, domain,
logo, atau identitas merek permanen tanpa persetujuan pemilik produk.

## 2. Latar Belakang dan Masalah

Pemula sering mengalami beberapa hambatan ketika belajar HTML dan CSS:

1.  Materi terasa abstrak karena konsep langsung disajikan tanpa
    konteks.
2.  Tutorial pasif membuat pengguna hanya menyalin kode tanpa memahami
    hasilnya.
3.  Pemula kesulitan menghubungkan teori dengan praktik.
4.  Tidak ada struktur progres yang terasa seperti perjalanan belajar.
5.  Kesalahan kode sering ditampilkan tanpa petunjuk perbaikan yang
    mudah dipahami.

Platform ini menjawab masalah tersebut dengan pembelajaran bertahap,
cerita yang memberi konteks, latihan langsung, umpan balik yang jelas,
dan progres yang terlihat.

## 3. Visi dan Tujuan Produk

### Visi

Membuat proses belajar HTML dan CSS dari nol terasa seperti petualangan
yang menyenangkan, terarah, dan berorientasi pada praktik.

### Tujuan

-   Membantu pemula memahami dasar HTML dan CSS.
-   Mendorong pengguna menulis dan menguji kode sendiri.
-   Menyediakan jalur belajar yang terstruktur dari dasar sampai mampu
    membuat halaman web sederhana.
-   Meningkatkan motivasi melalui quest, XP, level, dan achievement.
-   Memberikan umpan balik yang menjelaskan kesalahan dan cara
    memperbaikinya.
-   Menyediakan pengalaman belajar gratis dan responsif.

### Indikator keberhasilan awal

Target berikut merupakan sasaran awal yang perlu divalidasi melalui
pengujian, bukan klaim performa:

-   Pengguna baru dapat memulai materi pertama tanpa bantuan langsung.
-   Pengguna dapat menyelesaikan satu pelajaran dan satu coding
    challenge.
-   Hasil kode dapat dilihat di live preview tanpa perlu menyiapkan
    lingkungan lokal.
-   Progres pelajaran dan quest dapat dipahami dengan jelas.
-   Antarmuka dapat digunakan pada desktop, tablet, dan ponsel.
-   Tidak ada hambatan kritis pada alur utama belajar.

## 4. Target Pengguna dan Persona

### Target utama

Pemula yang: - Belum pernah belajar HTML/CSS atau baru mengenal
dasarnya. - Ingin belajar melalui praktik, bukan hanya membaca. -
Membutuhkan panduan langkah demi langkah. - Menggunakan laptop/desktop
atau ponsel. - Menginginkan akses belajar gratis.

### Persona utama: Pemula

**Kebutuhan** - Penjelasan sederhana dan bertahap. - Contoh visual dari
kode yang dipelajari. - Editor yang mudah digunakan. - Petunjuk saat
terjadi kesalahan. - Progres belajar yang mudah dilihat.

**Hambatan** - Belum memahami istilah teknis. - Takut salah menulis
kode. - Mudah kehilangan motivasi jika materi terlalu panjang atau
monoton.

## 5. Prinsip Pengalaman Produk

1.  **Beginner first:** istilah teknis dijelaskan dengan bahasa
    sederhana.
2.  **Learn by doing:** setiap konsep penting diikuti contoh atau
    latihan.
3.  **Story with purpose:** cerita memberi konteks, bukan sekadar
    dekorasi.
4.  **Feedback is guidance:** kesalahan disertai petunjuk yang dapat
    ditindaklanjuti.
5.  **Progress is visible:** pengguna tahu posisi, pencapaian, dan
    langkah berikutnya.
6.  **Accessible and responsive:** kontrol mudah digunakan dengan mouse,
    keyboard, dan layar kecil.
7.  **Free core experience:** fitur inti belajar tidak dikunci oleh
    pembayaran.

## 6. Ruang Lingkup

### 6.1 Termasuk dalam produk

-   Landing page publik.
-   Dashboard pemain.
-   Profil pemain dan progres.
-   Peta dunia belajar.
-   Pelajaran berbasis cerita.
-   Materi HTML dan CSS bertahap.
-   Editor HTML dan CSS terintegrasi.
-   Live preview.
-   Coding challenge/quest.
-   Evaluasi otomatis berbasis aturan dan test case.
-   XP, level, achievement, dan riwayat penyelesaian.
-   Desain responsif.
-   Autentikasi dan penyimpanan progres pada tahap implementasi backend.
-   Panel pengelolaan konten sederhana untuk materi/quest, bila
    disepakati pada tahap teknis.

### 6.2 Tidak termasuk dalam MVP

-   Kursus berbayar, subscription, atau marketplace.
-   Kelas live/video conference.
-   Forum sosial, chat antarpengguna, dan feed komunitas.
-   Sertifikat resmi yang memiliki pengakuan eksternal.
-   AI tutor atau generative AI sebagai fitur wajib.
-   Bahasa pemrograman selain HTML dan CSS.
-   Aplikasi native Android/iOS.
-   Sistem kompetisi real-time atau leaderboard global kompleks.

Fitur di luar MVP harus melalui persetujuan perubahan ruang lingkup.

## 7. Struktur Dunia dan Kurikulum

Dunia berikut adalah struktur konseptual awal. Urutan dan isi detail
perlu divalidasi ketika kurikulum disusun.

  -----------------------------------------------------------------------
  Dunia                   Fokus pembelajaran      Hasil belajar
  ----------------------- ----------------------- -----------------------
  HTML Village            Struktur dokumen,       Membuat halaman HTML
                          elemen, heading,        sederhana
                          paragraf, link, image,  
                          list                    

  CSS Workshop            Selector, warna,        Memberi gaya pada
                          typography, box model,  halaman
                          spacing                 

  Layout Kingdom          Display, Flexbox, Grid, Menyusun layout yang
                          positioning             rapi

  Responsive City         Media queries, fluid    Membuat halaman
                          layout, responsive      responsif
                          units                   

  Creator's Realm         Menggabungkan HTML dan  Membuat mini website
                          CSS dalam proyek        mandiri
  -----------------------------------------------------------------------

Setiap dunia terdiri dari beberapa chapter. Setiap chapter berisi story
intro, tujuan belajar, penjelasan konsep, contoh visual, latihan, coding
quest, dan evaluasi.

## 8. Arsitektur Informasi dan Halaman

### 8.1 Landing Page

Tujuan: menjelaskan manfaat produk dan mengarahkan pengunjung untuk
memulai.

Bagian: - Game HUD navigation. - Hero adventure. - Ringkasan fitur. -
Kartu dunia belajar. - Alur belajar: Explore, Learn, Practice, Create. -
Preview coding playground. - CTA. - Footer.

CTA dan tautan harus mengarah ke tujuan nyata setelah alur terkait
tersedia. Jangan membuat tombol dekoratif yang tampak berfungsi tetapi
tidak melakukan apa pun.

### 8.2 Dashboard Pemain

Menampilkan: - Profil/karakter pemain. - XP dan level. - Progres
belajar. - Quest yang sedang berjalan. - Tombol melanjutkan pelajaran
terakhir. - Achievement terbaru. - Rekomendasi langkah selanjutnya.

### 8.3 World Map

Menampilkan dunia belajar sebagai peta bergaya game. Setiap titik dunia
adalah elemen UI interaktif terpisah, bukan bagian dari satu gambar
statis. Status dunia dapat berupa locked, available, atau completed.
Aturan pembukaan dunia harus konsisten dan dijelaskan.

### 8.4 Story Lesson

Menampilkan: - Pembuka cerita. - Dialog karakter. - Tujuan
pembelajaran. - Penjelasan konsep. - Contoh kode dan hasil visual. -
Latihan singkat. - Tombol melanjutkan ke quest.

Cerita tidak boleh menghalangi akses ke materi inti. Dialog harus dapat
dilewati atau dibaca ulang bila sesuai desain.

### 8.5 Coding Playground

Desktop: - Panel instruksi/quest. - Editor HTML. - Editor CSS. - Live
preview. - Tombol run/reset/check. - Area feedback.

Layout desktop menggunakan split view. Pada layar kecil, gunakan tab
atau drawer untuk berpindah antara instruksi, editor, dan preview.

Persyaratan: - Perubahan kode dapat dijalankan dan terlihat pada
preview. - HTML dan CSS dipisahkan. - Ada kode awal yang relevan dengan
tugas. - Pengguna dapat mengembalikan kode ke kondisi awal. - Error atau
hasil evaluasi disampaikan dengan jelas. - Preview diisolasi dari
aplikasi utama, misalnya menggunakan iframe sandbox dengan kebijakan
yang sesuai. - Jangan menjalankan kode pengguna di konteks aplikasi
utama.

Monaco Editor dapat dipertimbangkan, tetapi pemilihan library final
harus mempertimbangkan ukuran bundle, aksesibilitas, performa, dan
pengalaman perangkat mobile.

### 8.6 Quest Result

Menampilkan: - Status berhasil/belum berhasil. - Ringkasan test yang
lolos dan gagal. - Umpan balik per kriteria. - XP yang diperoleh. -
Tombol coba lagi atau lanjut.

### 8.7 Achievements dan Profile

Menampilkan: - Achievement yang diperoleh dan yang belum diperoleh. -
XP, level, dan progres. - Riwayat dunia/chapter/quest. - Informasi
profil yang aman dan dapat diedit.

## 9. Fitur Fungsional dan Kriteria Penerimaan

### FR-01 --- Landing page

Pengunjung dapat memahami tujuan platform, melihat fitur utama, dan
menemukan CTA untuk memulai.

**Acceptance criteria** - Semua bagian utama tampil dengan konsisten. -
Navigasi berfungsi pada desktop dan mobile. - CTA tidak mengarah ke
halaman yang belum tersedia tanpa penjelasan. - Tidak ada overflow
horizontal pada ukuran layar yang didukung.

### FR-02 --- Registrasi, login, dan sesi

Pengguna dapat membuat akun, masuk, keluar, dan mempertahankan sesi
secara aman.

**Acceptance criteria** - Validasi input tersedia. - Pesan kesalahan
tidak membocorkan informasi sensitif. - Rute privat dilindungi. - Sesi
dapat berakhir dan diperbarui sesuai strategi autentikasi.

### FR-03 --- Dashboard dan progres

Pengguna dapat melihat level, XP, quest aktif, dan progres belajar.

**Acceptance criteria** - Data yang ditampilkan sesuai data tersimpan. -
Kondisi pengguna baru (belum ada progres) memiliki empty state. - Tombol
lanjut mengarah ke pelajaran yang benar.

### FR-04 --- World map

Pengguna dapat melihat daftar dunia dan status aksesnya.

**Acceptance criteria** - Status locked/available/completed jelas. -
Dunia yang tersedia dapat dibuka. - Dunia terkunci menampilkan syarat
pembukaan.

### FR-05 --- Story lesson

Pengguna dapat membaca materi, melihat contoh, dan berpindah
antarbagian.

**Acceptance criteria** - Tujuan pembelajaran terlihat. - Materi
tersusun dari dasar ke lanjutan. - Navigasi chapter konsisten. - Progres
pelajaran diperbarui sesuai aturan.

### FR-06 --- Editor dan live preview

Pengguna dapat mengedit HTML/CSS dan melihat hasilnya.

**Acceptance criteria** - Editor HTML dan CSS dapat digunakan. - Preview
diperbarui setelah pengguna menjalankan kode atau sesuai mekanisme yang
dipilih. - Reset mengembalikan kode awal quest. - Preview terisolasi. -
Pengalaman tetap dapat digunakan pada layar kecil dengan layout
alternatif.

### FR-07 --- Evaluasi quest

Sistem memeriksa hasil pekerjaan berdasarkan test case yang ditentukan.

**Acceptance criteria** - Setiap quest memiliki instruksi dan kriteria
evaluasi yang jelas. - Evaluasi tidak hanya mengandalkan pencocokan
string mentah jika struktur DOM atau computed style lebih tepat. - Hasil
menampilkan kriteria yang lolos/gagal. - Pesan feedback menjelaskan
langkah perbaikan tanpa langsung membocorkan seluruh solusi, kecuali
memang dirancang sebagai hint.

### FR-08 --- XP, level, dan achievement

Sistem memberikan reward berdasarkan aturan yang konsisten.

**Acceptance criteria** - XP diberikan hanya untuk kondisi yang valid. -
Penyelesaian quest yang sama tidak menghasilkan reward berulang tanpa
aturan replay yang eksplisit. - Level dihitung dari aturan XP yang
terdokumentasi. - Achievement memiliki kriteria yang dapat diuji.

### FR-09 --- Responsivitas dan aksesibilitas

**Acceptance criteria** - Layout beradaptasi pada desktop, tablet, dan
mobile. - Navigasi dapat dioperasikan dengan keyboard. - Focus state
terlihat. - Kontras teks dan kontrol memadai. - Pengguna dapat
mengurangi animasi melalui preferensi reduced motion. - Status tidak
hanya dibedakan dengan warna.

### FR-10 --- Pengelolaan konten

Jika panel admin termasuk implementasi: - Admin dapat membuat/mengubah
dunia, chapter, lesson, quest, starter code, test case, dan reward. -
Konten tervalidasi sebelum dipublikasikan. - Perubahan konten tidak
merusak progres pengguna yang sudah ada.

## 10. Aturan Gamifikasi

-   XP diberikan atas tindakan belajar yang terdefinisi, bukan sekadar
    membuka halaman.
-   Level berasal dari total XP menggunakan tabel/rumus yang disepakati.
-   Achievement memiliki kriteria eksplisit.
-   Quest dapat memiliki status not started, in progress, completed.
-   Reward dan progres harus idempotent: request berulang tidak
    menggandakan reward.
-   Hindari hukuman berlebihan ketika pengguna gagal; pengguna harus
    dapat mencoba lagi.
-   Jangan membuat streak atau tekanan harian sebagai syarat akses
    materi.

Nilai XP, batas level, dan syarat achievement adalah konfigurasi produk
yang harus ditetapkan sebelum implementasi final.

## 11. Evaluasi Kode dan Keamanan Playground

Evaluasi sebaiknya menggunakan kombinasi: - Pemeriksaan struktur DOM. -
Pemeriksaan atribut/elemen yang diwajibkan. - Pemeriksaan computed
CSS. - Pemeriksaan layout/responsive pada viewport yang ditentukan. -
Test case khusus untuk setiap quest.

Keamanan: - Jalankan preview dalam iframe sandbox terpisah. - Batasi
kemampuan iframe sesuai kebutuhan; jangan memberi izin yang tidak
diperlukan. - Jangan memasukkan kode pengguna ke DOM aplikasi utama. -
Jangan menyimpan atau mengeksekusi kode pengguna di server kecuali ada
kebutuhan yang ditinjau secara khusus. - Batasi ukuran input dan
frekuensi evaluasi. - Hindari penggunaan `eval` pada aplikasi utama. -
Validasi semua data yang dikirim ke server. - Jangan pernah menyimpan
secret di frontend.

## 12. Persyaratan Nonfungsional

### Performa

-   Halaman utama dan materi harus terasa cepat pada koneksi umum.
-   Hindari memuat editor berat sebelum diperlukan.
-   Gunakan lazy loading untuk aset/komponen yang tidak langsung
    dibutuhkan.
-   Optimalkan ukuran ilustrasi pixel art.

### Keandalan

-   Progres tidak boleh hilang akibat refresh atau navigasi biasa
    setelah backend tersedia.
-   Kegagalan menyimpan progres harus diberi status yang jelas.
-   Evaluasi quest harus menghasilkan hasil yang konsisten untuk input
    yang sama.

### Keamanan dan privasi

-   Minimalkan data pribadi yang dikumpulkan.
-   Lindungi autentikasi dan endpoint privat.
-   Terapkan otorisasi pada setiap operasi yang membutuhkan hak akses.
-   Jangan mengekspos data pengguna lain.
-   Sediakan kebijakan privasi dan ketentuan penggunaan sebelum
    peluncuran publik.

### Maintainability

-   Pisahkan komponen UI, domain logic, data access, dan konfigurasi
    konten.
-   Gunakan TypeScript secara konsisten.
-   Terapkan linting, formatting, dan test.
-   Dokumentasikan keputusan teknis penting.

### Aksesibilitas

-   Gunakan semantic HTML.
-   Sediakan label untuk kontrol.
-   Pastikan fokus keyboard terlihat.
-   Sediakan teks alternatif untuk gambar bermakna.
-   Hindari animasi yang mengganggu dan hormati reduced motion.

## 13. Arah Visual dan Design System

### Gaya

**Hybrid Pixel Art × Modern Interface** - UI modern menjadi fondasi
keterbacaan. - Pixel art digunakan pada karakter, lingkungan, ikon
dekoratif, dan elemen reward. - Jangan menjadikan seluruh teks atau
kontrol bergaya pixel jika mengurangi keterbacaan.

### Navigasi

**Game HUD** - Profil/level/XP. - Navigasi dunia/quest/achievement. -
Indikator progres. - Menu akun.

### Palet warna awal

  Token              Nilai       Penggunaan
  ------------------ ----------- --------------------
  Background         `#111827`   Latar utama
  Surface            `#1F2937`   Panel/kartu
  Surface elevated   `#283449`   Panel bertingkat
  Primary            `#69D391`   Aksi utama/progres
  Secondary          `#78BCEB`   Aksen sekunder
  Gold               `#F4C96B`   XP/reward
  Purple             `#A78BFA`   Aksen khusus
  Text               `#F9FAFB`   Teks utama
  Muted              `#A1AAB8`   Teks sekunder

### Tipografi

-   Sans-serif modern untuk isi dan UI.
-   Pixel font hanya untuk label pendek/dekoratif.
-   Monospace untuk kode.
-   Pastikan ukuran teks isi tetap nyaman dibaca.

### Komponen

-   HUD navigation.
-   Button primary/secondary/ghost.
-   Card.
-   World card.
-   Quest card.
-   XP/level progress bar.
-   Badge/status.
-   Dialog karakter.
-   Code editor panel.
-   Live preview panel.
-   Feedback panel.
-   Empty/loading/error state.

## 14. Teknologi Awal

Stack berikut adalah baseline yang dapat dikonfirmasi atau disesuaikan
sebelum coding. Jangan menganggap semua pilihan library sudah final.

### Frontend baseline

-   Next.js App Router.
-   React.
-   TypeScript.
-   Tailwind CSS.
-   lucide-react untuk ikon UI.
-   Code editor: evaluasi Monaco Editor atau alternatif lebih ringan.
-   Preview: iframe sandbox.

### Backend (fase terpisah)

-   Belum dimulai pada tahap desain dan implementasi landing page.
-   Pilihan framework, database, hosting, autentikasi, dan skema data
    harus disepakati setelah kebutuhan frontend dan domain model
    divalidasi.

**Batas penting:** selesaikan dan tinjau fase frontend awal terlebih
dahulu. Jangan membuat backend, database, API, atau autentikasi sebelum
pemilik produk memberi persetujuan untuk masuk ke fase tersebut.

## 15. Data Domain Konseptual

Entitas yang kemungkinan diperlukan pada fase backend: - User -
PlayerProfile - World - Chapter - Lesson - Quest - QuestTestCase -
LessonProgress - QuestSubmission - Achievement - UserAchievement -
XPTransaction

Relasi, atribut, dan aturan penyimpanan harus dirancang dalam dokumen
teknis terpisah. Ini bukan instruksi untuk langsung membuat database.

## 16. Prioritas MVP

### P0 --- Wajib untuk fondasi

-   Design system dan layout responsif.
-   Landing page.
-   Dashboard dengan data mock.
-   World map dengan status mock.
-   Story lesson.
-   Playground HTML/CSS dengan live preview.
-   Quest result dan feedback dasar.

### P1 --- Wajib untuk MVP yang dapat dipakai

-   Registrasi/login.
-   Penyimpanan progres.
-   Evaluasi quest berbasis test case.
-   XP, level, achievement.
-   Pengelolaan konten minimum.

### P2 --- Setelah MVP tervalidasi

-   Analitik pembelajaran.
-   Hint adaptif.
-   Lebih banyak dunia dan quest.
-   Peningkatan editor dan pengalaman mobile.
-   Fitur sosial/leaderboard jika memang dibutuhkan.

## 17. Risiko dan Mitigasi

  -----------------------------------------------------------------------
  Risiko                  Dampak                  Mitigasi
  ----------------------- ----------------------- -----------------------
  Ruang lingkup melebar   Produk tidak selesai    Gunakan prioritas
                                                  P0/P1/P2 dan
                                                  persetujuan perubahan

  Editor terlalu berat    Performa buruk          Lazy load dan evaluasi
                                                  alternatif editor

  Preview tidak aman      Risiko eksekusi kode    Iframe sandbox dan
                                                  pembatasan izin

  Evaluasi terlalu kaku   Jawaban valid dianggap  Gunakan DOM/computed
                          salah                   style dan test case
                                                  yang tepat

  Cerita lebih dominan    Tujuan edukasi tidak    Setiap cerita harus
  dari belajar            tercapai                mendukung tujuan
                                                  pembelajaran

  UI pixel art mengganggu UX menurun              Pixel art sebagai
  keterbacaan                                     aksen, modern UI
                                                  sebagai fondasi

  Progres/reward          Data tidak konsisten    Operasi idempotent dan
  terduplikasi                                    aturan reward eksplisit

  Nama produk belum final Rework branding         Gunakan placeholder
                                                  sementara
  -----------------------------------------------------------------------

## 18. Definisi Selesai Produk

Produk dapat dianggap siap untuk MVP ketika: - Semua alur P0 dan P1 yang
disepakati dapat digunakan dari awal sampai akhir. - Materi dan quest
HTML/CSS awal tersedia. - Editor, preview, evaluasi, dan feedback
bekerja. - Progres dan reward tersimpan konsisten. - Tidak ada bug
blocker atau critical yang diketahui. - Pengujian responsif,
aksesibilitas dasar, keamanan, dan alur pengguna selesai. - Dokumentasi
setup, konfigurasi, deployment, dan pengelolaan konten tersedia. -
Pemilik produk menyetujui hasil UAT.

## 19. Pertanyaan Terbuka

Hal berikut perlu diputuskan sebelum fase terkait: 1. Nama produk, logo,
dan domain. 2. Rentang usia pengguna yang dituju. 3. Apakah platform
hanya Bahasa Indonesia pada MVP. 4. Apakah login wajib sebelum mencoba
lesson pertama. 5. Detail kurikulum, jumlah chapter, dan jumlah quest
awal. 6. Aturan XP, level, achievement, dan pembukaan dunia. 7. Stack
backend, database, hosting, dan autentikasi. 8. Apakah panel admin masuk
MVP. 9. Kebijakan penyimpanan kode dan progres pengguna.

------------------------------------------------------------------------

**Catatan untuk AI agent:** PRD ini adalah sumber kebutuhan produk. Jika
ada konflik antara asumsi implementasi dan keputusan pemilik produk,
keputusan pemilik produk yang berlaku. Jangan mengubah scope, branding,
stack, atau memulai fase backend tanpa persetujuan.
