import type { StoryLesson } from "@/types/curriculum";

/**
 * 3 materi Story Lesson untuk Dunia 4: Responsive City.
 */
export const RESPONSIVE_CITY_LESSONS: readonly StoryLesson[] = [
  {
    slug: "responsive-unit-relatif",
    questSlug: "quest-responsive-unit-relatif",
    questTitle: "Membebaskan Kontainer Berita Kota",
    worldSlug: "responsive-city",
    worldName: "Responsive City",
    chapterOrder: 1,
    title: "Viewport & Unit Relatif",
    estimatedMinutes: 8,
    xpReward: 10,
    storyIntro: {
      settingTag: "DISTRIK SURAT KABAR",
      title: "Mengatasi Halaman Kaku yang Meluber di Layar Ponsel",
      narrative:
        "Tiba di Responsive City, kamu menemukan portal berita kota dibangun dengan lebar tetap 680px. Akibatnya, saat warga membuka halaman dari layar ponsel 375px, separuh teks terpotong keluar layar!",
    },
    dialogue: [
      {
        speaker: "Aria",
        role: "Ahli Kota Adaptif",
        characterId: "aria",
        text: "Di Responsive City, ukuran layar pengguna sangat beragam—mulai dari HP 375px hingga monitor lebar! Lebar tetap seperti width: 680px akan selalu bikin horizontal scroll di ponsel.",
      },
      {
        speaker: "Bima",
        role: "Rekan Belajar",
        characterId: "bima",
        text: "Jadi gantinya, kita pakai width: 100% berpasangan dengan max-width: 680px, dan gambar juga diberi max-width: 100%; height: auto; ya!",
      },
    ],
    objectives: [
      "Mengganti width tetap menjadi pasangan cair width: 100% dan max-width.",
      "Membuat gambar otomatis mengecil mengikuti lebar kontainer tanpa merusak rasio aspek.",
      "Mengatur jarak baca line-height >= 1.5 dan atribut alt gambar yang deskriptif.",
    ],
    explanations: [
      {
        heading: "1. Fluid Container dengan max-width & width: 100%",
        paragraphs: [
          "Dengan memberi width: 100% dan max-width: 640px, kotak berita tetap terasa ramping dan nyaman dibaca di layar laptop, namun otomatis menyusut rapi mengikuti layar 375px di ponsel tanpa memicu scroll samping.",
        ],
        codeInline: ["max-width: 640px", "width: 100%", "box-sizing: border-box"],
      },
      {
        heading: "2. Gambar Responsif & Tipografi Nyaman",
        paragraphs: [
          "Jangan lupa atur img { max-width: 100%; height: auto; display: block; } agar foto tidak menembus kotak. Selain itu, beri alt teks yang jelas untuk aksesibilitas dan line-height: 1.6 agar paragraf panjang tetap mudah dipindai mata.",
        ],
        codeInline: ["max-width: 100%", "height: auto", "line-height: 1.6"],
        tip: "Gunakan unit rem untuk padding atau ukuran font agar konsisten terhadap pengaturan ukuran teks pengguna.",
      },
    ],
    codeExample: {
      title: "Artikel Berita Cair yang Aman di Layar 375px",
      caption:
        "Kombinasi width: 100%, max-width, padding aman, dan max-width: 100% pada gambar menghilangkan overflow.",
      htmlCode: `<article class="wadah-berita">
  <h1>Kereta Listrik Baru Beroperasi</h1>
  <p class="ringkas">Mulai pekan ini warga kota dapat menikmati jalur cepat antar distrik setiap sepuluh menit.</p>
</article>`,
      cssCode: `.wadah-berita {
  width: 100%;
  max-width: 640px;
  margin: 0 auto;
  padding: 20px;
  border-radius: 12px;
  background-color: #1f2937;
}
.ringkas {
  line-height: 1.6;
}`,
    },
    quickPractice: {
      prompt:
        "Aturan CSS mana yang menjaga kontainer tidak melebihi 600px di desktop, sekaligus mengecil penuh tanpa overflow di ponsel 375px?",
      codeSnippet: `.kartu {\n  /* pilih aturan lebar terbaik */\n}`,
      options: [
        {
          id: "opt-fixed",
          label: "width: 600px; overflow: visible;",
          isCode: true,
          isCorrect: false,
          feedback:
            "Salah. width: 600px memaksa kotak tetap 600px sehingga pasti meluber di layar ponsel 375px.",
        },
        {
          id: "opt-fluid",
          label: "width: 100%; max-width: 600px;",
          isCode: true,
          isCorrect: true,
          feedback:
            "Tepat! width: 100% memungkinkannya mengecil di ponsel, sementara max-width membatasi lebarnya di layar besar.",
        },
        {
          id: "opt-min",
          label: "min-width: 600px;",
          isCode: true,
          isCorrect: false,
          feedback:
            "Kurang tepat. min-width justru memaksa kotak berukuran minimal 600px sehingga memicu overflow horizontal di ponsel.",
        },
      ],
      hint: "Cari kombinasi lebar penuh (100%) dan batas maksimum (max-width).",
    },
  },
  {
    slug: "responsive-media-queries",
    questSlug: "quest-responsive-media-queries",
    questTitle: "Membangun Panel Adaptif Mobile-First",
    worldSlug: "responsive-city",
    worldName: "Responsive City",
    chapterOrder: 2,
    title: "Media Queries Mobile-First",
    estimatedMinutes: 8,
    xpReward: 10,
    storyIntro: {
      settingTag: "STASIUN TRANSIT",
      title: "Menumpuk di Ponsel, Berdampingan di Layar Lebar",
      narrative:
        "Layar jadwal di Stasiun Transit perlu tampil vertikal satu kolom pada ponsel agar teks lega, namun berubah berdampingan dua panel saat dibuka dari tablet atau laptop.",
    },
    dialogue: [
      {
        speaker: "Aria",
        role: "Ahli Kota Adaptif",
        characterId: "aria",
        text: "Dengan pendekatan Mobile-First, kita menulis gaya default untuk layar kecil terlebih dahulu—misalnya flex-direction: column.",
      },
      {
        speaker: "Bima",
        role: "Rekan Belajar",
        characterId: "bima",
        text: "Baru kemudian kita tambahkan @media (min-width: 768px) untuk mengubah flex-direction menjadi row saat layar cukup lebar!",
      },
    ],
    objectives: [
      "Menerapkan pola penulisan gaya Mobile-First sebagai aturan CSS dasar.",
      "Menggunakan breakpoint @media (min-width: 768px) untuk tata letak tablet dan desktop.",
      "Mengubah arah Flexbox antara column (mobile) dan row (desktop) tanpa memicu overflow.",
    ],
    explanations: [
      {
        heading: "1. Mengapa Mobile-First Lebih Bersih?",
        paragraphs: [
          "Layar kecil umumnya membutuhkan susunan satu kolom vertikal yang sederhana. Menulis CSS default untuk mobile membuat aturan lebih ringkas dan mudah dirawat daripada menimpa puluhan aturan desktop yang kompleks.",
        ],
        codeInline: ["flex-direction: column", "@media (min-width: 768px)"],
      },
      {
        heading: "2. Mengubah Susunan di Breakpoint Tablet/Desktop",
        paragraphs: [
          "Di dalam blok @media (min-width: 768px) { .panel { flex-direction: row; } }, browser hanya menjalankan aturan row ketika lebar viewport >= 768px. Di layar 375px, panel tetap bertumpuk vertikal dengan aman.",
        ],
        tip: "Pastikan anak-anak di dalam flex row memiliki flex: 1; agar terbagi rapi saat berdampingan.",
      },
    ],
    codeExample: {
      title: "Panel Dua Kolom Berbasis Mobile-First",
      caption:
        "Default bertumpuk vertikal (mobile), lalu otomatis sejajar horizontal saat layar minimal 768px.",
      htmlCode: `<section class="panel-kota">
  <div class="kolom">Jadwal Keberangkatan</div>
  <div class="kolom">Peta Jalur Utama</div>
</section>`,
      cssCode: `.panel-kota {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.kolom {
  flex: 1;
  padding: 16px;
  border-radius: 10px;
  background-color: #1f2937;
}
@media (min-width: 768px) {
  .panel-kota {
    flex-direction: row;
  }
}`,
    },
    quickPractice: {
      prompt:
        "Saat menerapkan pendekatan Mobile-First, aturan CSS apa yang diletakkan DI LUAR media query untuk kontainer Flex dua panel?",
      options: [
        {
          id: "opt-row",
          label: "flex-direction: row;",
          isCode: true,
          isCorrect: false,
          feedback:
            "Kurang tepat. Susunan row untuk layar lebar ditaruh di dalam @media (min-width: 768px), bukan sebagai default mobile.",
        },
        {
          id: "opt-col",
          label: "flex-direction: column;",
          isCode: true,
          isCorrect: true,
          feedback:
            "Benar! Default Mobile-First menyusun elemen secara vertikal (column) agar nyaman di layar ponsel sempit.",
        },
        {
          id: "opt-none",
          label: "display: none;",
          isCode: true,
          isCorrect: false,
          feedback:
            "Salah. Menyembunyikan konten pada ponsel bukan pendekatan responsif yang baik.",
        },
      ],
      hint: "Pikirkan arah susunan alami di layar ponsel selebar 375px.",
    },
  },
  {
    slug: "responsive-navigasi-adaptif",
    questSlug: "quest-responsive-navigasi-adaptif",
    questTitle: "Merancang Navigasi & Grid Layanan Kota",
    worldSlug: "responsive-city",
    worldName: "Responsive City",
    chapterOrder: 3,
    title: "Grid & Navigasi Adaptif",
    estimatedMinutes: 9,
    xpReward: 10,
    storyIntro: {
      settingTag: "BALAI LAYANAN KOTA",
      title: "Menggabungkan Navigasi Wrap dan Grid Layanan Adaptif",
      narrative:
        "Portal layanan warga memiliki menu di bagian atas dan kartu layanan di bawahnya. Saatnya menyatukan Flexbox responsif dan CSS Grid adaptif agar seluruh halaman bekerja mulus di ponsel hingga desktop!",
    },
    dialogue: [
      {
        speaker: "Aria",
        role: "Ahli Kota Adaptif",
        characterId: "aria",
        text: "Menu navigasi yang memakai display: flex bersama flex-wrap: wrap dan gap tidak akan pernah berantakan atau memotong tombol saat layar mengecil.",
      },
      {
        speaker: "Bima",
        role: "Rekan Belajar",
        characterId: "bima",
        text: "Dan untuk kartu layanannya, CSS Grid dengan minmax yang aman membuat kotak selalu muat baik di lebar 375px maupun 1024px!",
      },
    ],
    objectives: [
      "Membangun navigasi horizontal yang sanggup membungkus baris rapi dengan flex-wrap: wrap.",
      "Mengombinasikan navbar Flexbox dengan grid kartu CSS Grid pada halaman yang sama.",
      "Memastikan seluruh komponen halaman tetap memiliki 0 overflow horizontal di viewport 375px.",
    ],
    explanations: [
      {
        heading: "1. Navbar Fleksibel Anti Terpotong",
        paragraphs: [
          "Dengan memberi nav { display: flex; flex-wrap: wrap; gap: 10px; }, item menu berderet dalam satu baris saat muat, lalu otomatis turun ke baris kedua ketika layar dipersempit tanpa harus bersembunyi di luar layar.",
        ],
        codeInline: ["display: flex", "flex-wrap: wrap", "gap: 10px"],
      },
      {
        heading: "2. Grid Layanan Tanpa Lebar Tetap",
        paragraphs: [
          "Lepaskan width piksel besar yang terkunci di grid layanan, lalu gunakan display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 14px;.",
        ],
        tip: "Selalu uji tombol Preview 'Mobile 375px' pada Coding Playground untuk memastikan nol scrollbar samping.",
      },
    ],
    codeExample: {
      title: "Halaman Layanan Warga Lengkap yang Adaptif",
      caption:
        "Navbar wrapping dengan Flexbox dipadukan grid kartu responsif memastikan pengalaman rapi di semua ukuran layar.",
      htmlCode: `<header>
  <nav class="nav-layanan">
    <a href="#surat">Surat Warga</a>
    <a href="#kesehatan">Kesehatan</a>
    <a href="#transportasi">Transportasi</a>
  </nav>
</header>
<main class="kisi-layanan">
  <article class="item">Pengurusan KTP</article>
  <article class="item">Klinik Kota</article>
  <article class="item">Jadwal Bus</article>
</main>`,
      cssCode: `.nav-layanan {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}
.nav-layanan a {
  display: inline-block;
  padding: 8px 14px;
  border-radius: 8px;
  background-color: #1f2937;
  color: #78bceb;
  text-decoration: none;
}
.kisi-layanan {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 14px;
}
.item {
  padding: 16px;
  border-radius: 10px;
  background-color: #1f2937;
}`,
    },
    quickPractice: {
      prompt:
        "Properti Flexbox manakah yang paling krusial ditambahkan pada navbar agar tautan tidak keluar layar saat viewport menyempit menjadi 375px?",
      options: [
        {
          id: "opt-wrap",
          label: "flex-wrap: wrap;",
          isCode: true,
          isCorrect: true,
          feedback:
            "Tepat! flex-wrap: wrap mengizinkan link turun ke baris baru secara alami jika lebar layar tidak mencukupi.",
        },
        {
          id: "opt-nowrap",
          label: "flex-wrap: nowrap;",
          isCode: true,
          isCorrect: false,
          feedback:
            "Salah. nowrap justru memaksa seluruh link bertahan di satu baris dan berisiko overflow horizontal.",
        },
        {
          id: "opt-static",
          label: "position: static;",
          isCode: true,
          isCorrect: false,
          feedback:
            "Kurang tepat. position: static adalah posisi default dan tidak mengatur pembungkusan item Flex.",
        },
      ],
      hint: "Pilih properti yang mengizinkan item Flex membungkus ke baris berikutnya.",
    },
  },
];
