import type { StoryLesson } from "@/types/curriculum";

/**
 * 3 materi Story Lesson untuk Dunia 5: Creator's Realm.
 */
export const CREATORS_REALM_LESSONS: readonly StoryLesson[] = [
  {
    slug: "creator-wireframe-semantik",
    questSlug: "quest-creator-wireframe-semantik",
    questTitle: "Merakit Kerangka Portofolio Kreator",
    worldSlug: "creators-realm",
    worldName: "Creator's Realm",
    chapterOrder: 1,
    title: "Merancang Struktur Mini Website",
    estimatedMinutes: 8,
    xpReward: 10,
    storyIntro: {
      settingTag: "BENGKEL KREATOR",
      title: "Merakit Kerangka Portofolio Web yang Utuh dan Semantik",
      narrative:
        "Selamat datang di tantangan puncak Creator's Realm! Sebelum menghias halaman portofolio web pertamamu, mulailah dengan membangun kerangka semantik HTML yang lengkap dari kepala hingga kaki.",
    },
    dialogue: [
      {
        speaker: "Aria",
        role: "Mentor Proyek Puncak",
        characterId: "aria",
        text: "Sebuah mini website yang sehat dimulai dari pembagian wilayah jelas: <header> dengan <nav>, <main> yang dibagi menjadi beberapa <section>, dan <footer> sebagai penutup.",
      },
      {
        speaker: "Bima",
        role: "Rekan Belajar",
        characterId: "bima",
        text: "Di dalam tiap <section>, jangan lupa tambahkan heading <h2> agar pengunjung dan screen reader langsung memahami daftar bagian karyamu!",
      },
    ],
    objectives: [
      "Merancang struktur halaman lengkap memakai <header>, <nav>, <main>, <section>, dan <footer>.",
      "Menyediakan minimal 3 tautan navigasi di dalam <header><nav> menuju bagian halaman.",
      "Menyusun minimal 2 <section> bertajuk <h2> di dalam <main> serta penutup <footer> yang informatif.",
    ],
    explanations: [
      {
        heading: "1. Peta Wilayah Halaman Web Profesional",
        paragraphs: [
          "Hindari menaruh seluruh konten di dalam <div> polos. Gunakan <header> untuk identitas atas dan <nav> untuk menu loncatan (misalnya Tentang, Karya, Kontak). Bungkus isi utama dengan <main>, pisahkan topik ke dalam beberapa <section>, dan tutup dengan <footer>.",
        ],
        codeInline: ["<header>", "<nav>", "<main>", "<section>", "<footer>"],
      },
      {
        heading: "2. Hierarki Heading <h1> dan <h2> per Section",
        paragraphs: [
          "Halaman portofolio memiliki tepat satu <h1> di awal <main> (nama atau judul portofolio), diikuti subjudul <h2> pada masing-masing <section> seperti 'Tentang Saya' dan 'Daftar Karya'.",
        ],
        tip: "Pastikan teks pada <h1>, tiap <h2>, dan <footer> terisi kalimat nyata, bukan teks kosong.",
      },
    ],
    codeExample: {
      title: "Kerangka Semantik Portofolio Mini Website",
      caption:
        "Struktur <header><nav>, <main> berisi dua <section>, dan <footer> menghasilkan kerangka web yang bersih.",
      htmlCode: `<header>
  <nav>
    <a href="#tentang">Tentang</a>
    <a href="#karya">Karya</a>
    <a href="#kontak">Kontak</a>
  </nav>
</header>

<main>
  <h1>Portofolio Nadia Web</h1>
  <section id="tentang">
    <h2>Tentang Saya</h2>
    <p>Pelajar pengembang antarmuka web yang fokus pada HTML semantik dan CSS rapi.</p>
  </section>
  <section id="karya">
    <h2>Karya Pilihan</h2>
    <p>Halaman profil komunitas dan galeri kartu responsif.</p>
  </section>
</main>

<footer>
  <p>© 2026 Nadia Web · Dibangun dengan HTML & CSS murni.</p>
</footer>`,
      cssCode: `body { font-family: system-ui, sans-serif; }
nav { display: flex; gap: 12px; margin-bottom: 16px; }
nav a { color: #78bceb; text-decoration: none; }
section { margin-top: 16px; padding: 14px; border-radius: 10px; background: #1f2937; }
footer { margin-top: 20px; color: #a1aab8; font-size: 0.875rem; }`,
    },
    quickPractice: {
      prompt:
        "Elemen HTML manakah yang tepat digunakan untuk memisahkan bagian 'Tentang Saya' dan bagian 'Daftar Karya' secara terstruktur di dalam <main>?",
      options: [
        {
          id: "opt-section",
          label: "<section>",
          isCode: true,
          isCorrect: true,
          feedback:
            "Benar! Tag <section> mengelompokkan konten bertema terpisah lengkap dengan heading di dalam <main>.",
        },
        {
          id: "opt-head",
          label: "<head>",
          isCode: true,
          isCorrect: false,
          feedback:
            "Salah. <head> hanya untuk metadata halaman dan tidak boleh ditaruh di dalam <main>.",
        },
        {
          id: "opt-span",
          label: "<span>",
          isCode: true,
          isCorrect: false,
          feedback:
            "Kurang tepat. <span> adalah pembungkus inline untuk potongan teks kecil, bukan bagian utama dokumen.",
        },
      ],
      hint: "Gunakan tag semantik bahasa Inggris dari kata 'bagian'.",
    },
  },
  {
    slug: "creator-desain-tema-css",
    questSlug: "quest-creator-desain-tema-css",
    questTitle: "Menata Tema & Katalog Karya Kreator",
    worldSlug: "creators-realm",
    worldName: "Creator's Realm",
    chapterOrder: 2,
    title: "Menerapkan Desain & Tema CSS",
    estimatedMinutes: 9,
    xpReward: 10,
    storyIntro: {
      settingTag: "STUDIO TEMA VISUAL",
      title: "Menghidupkan Portofolio dengan Tipografi, Warna & Grid Karya",
      narrative:
        "Kerangka portofolio sudah berdiri kokoh, tetapi tampilannya masih datar: judul utamanya terlalu kecil, label unggulan tidak punya warna aksen berbeda, dan kartu proyek menumpuk tanpa padding lega.",
    },
    dialogue: [
      {
        speaker: "Aria",
        role: "Mentor Proyek Puncak",
        characterId: "aria",
        text: "Di tahap ini kita menggabungkan ilmu tipografi CSS Workshop dan Flexbox/Grid dari Layout Kingdom untuk mengangkat hierarki visual halamanmu.",
      },
      {
        speaker: "Bima",
        role: "Rekan Belajar",
        characterId: "bima",
        text: "Judul utama <h1> minimal 28px agar kontras dengan paragraf, teks sorotan diberi warna aksen berbeda, lalu susun daftar proyeknya dalam Grid dengan padding kartu minimal 16px!",
      },
    ],
    objectives: [
      "Membangun hierarki tipografi dengan font-size >= 26px pada judul utama <h1>.",
      "Membedakan warna teks sorotan (.sorotan) dari paragraf biasa dengan kontras jelas.",
      "Mengatur daftar proyek memakai CSS Grid/Flexbox beserta padding kartu yang lega.",
    ],
    explanations: [
      {
        heading: "1. Skala Tipografi & Aksen Terkendali",
        paragraphs: [
          "Pengunjung memindai halaman dari ukuran terbesar terlebih dahulu. Beri h1 ukuran sekitar 28px–32px, lalu gunakan warna aksen cerah (seperti #69D391 atau #78BCEB) pada elemen sorotan di atas latar gelap #1F2937 agar tetap terbaca tajam.",
        ],
        codeInline: ["font-size: 28px", "color: #69d391"],
      },
      {
        heading: "2. Ritme Ruang Katalog Proyek",
        paragraphs: [
          "Terapkan display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 16px; pada wadah katalog, dan berikan padding: 18px; di setiap kartu proyek agar konten tidak menempel pada garis tepi.",
        ],
        tip: "Batasi palet maksimal 1 warna latar utama, 1 warna permukaan kartu, dan 1–2 warna aksen.",
      },
    ],
    codeExample: {
      title: "Tema Gelap Kontras Tinggi untuk Katalog Proyek",
      caption:
        "Skala judul besar, warna sorotan aksen kontras, dan kisi kartu berpadding lega membuat portofolio tampak profesional.",
      htmlCode: `<main>
  <h1>Karya Pilihan Raka</h1>
  <p class="sorotan">Desainer & Pengembang Pemula</p>
  <p>Membangun web ringan dengan struktur semantik yang bersih.</p>
  <section class="daftar-proyek">
    <article class="kartu-proyek">Papan Info Desa</article>
    <article class="kartu-proyek">Katalog Bengkel CSS</article>
  </section>
</main>`,
      cssCode: `h1 { font-size: 28px; color: #f9fafb; margin: 0 0 8px 0; }
.sorotan { color: #69d391; font-weight: 700; margin: 0 0 8px 0; }
main p { color: #e5e7eb; line-height: 1.6; }
.daftar-proyek {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 16px;
  margin-top: 14px;
}
.kartu-proyek {
  padding: 18px;
  border-radius: 12px;
  border: 1px solid #374151;
  background-color: #1f2937;
}`,
    },
    quickPractice: {
      prompt:
        "Manakah praktik tata warna terbaik untuk memberi penekanan pada label peran di atas latar gelap (#111827)?",
      options: [
        {
          id: "opt-contrast",
          label: "Memakai warna aksen terang seperti #69D391 agar kontras tetap tinggi",
          isCorrect: true,
          feedback:
            "Tepat! Warna terang seperti #69D391 di atas latar gelap memberi aksen jelas sekaligus menjaga keterbacaan WCAG AA.",
        },
        {
          id: "opt-same",
          label: "Membuat warna teks hampir sama gelapnya dengan #182030",
          isCorrect: false,
          feedback:
            "Salah. Teks gelap di atas latar gelap sangat sulit dibaca oleh pengguna.",
        },
        {
          id: "opt-rainbow",
          label: "Memberi 8 warna neon berbeda pada setiap kata",
          isCorrect: false,
          feedback:
            "Kurang tepat. Terlalu banyak warna aksen membuat halaman terasa ramai dan mengurangi fokus.",
        },
      ],
      hint: "Pilih aturan yang menjaga keterbacaan tinggi di tema gelap.",
    },
  },
  {
    slug: "creator-audit-responsivitas",
    questSlug: "quest-creator-audit-responsivitas",
    questTitle: "Audit Akhir Mini Website Kreator",
    worldSlug: "creators-realm",
    worldName: "Creator's Realm",
    chapterOrder: 3,
    title: "Uji Tampilan Desktop & Mobile",
    estimatedMinutes: 10,
    xpReward: 10,
    storyIntro: {
      settingTag: "GERBANG RILIS AKHIR",
      title: "Audit Kualitas Akhir Sebelum Portofolio Diterbitkan",
      narrative:
        "Kamu tiba di ujian terakhir seluruh petualangan! Mini website sudah hampir siap dirilis, namun masih terdapat 4 cacat: kontainer terlalu lebar untuk 375px, gambar karya tanpa alt deskriptif, teks terlalu rapat, dan galeri karya belum berbentuk kisi.",
    },
    dialogue: [
      {
        speaker: "Aria",
        role: "Mentor Proyek Puncak",
        characterId: "aria",
        text: "Sebelum situs web diterbitkan ke dunia nyata, developer selalu melakukan audit akhir: cek semantik artikel, lengkapi atribut alt gambar, pastikan line-height minimal 1.5, aktifkan Grid, dan bebaskan halaman dari overflow 375px.",
      },
      {
        speaker: "Bima",
        role: "Rekan Belajar",
        characterId: "bima",
        text: "Ini misi puncak Creator's Realm! Selesaikan audit ini untuk menamatkan seluruh 5 dunia belajar HTML & CSS!",
      },
    ],
    objectives: [
      "Melakukan audit aksesibilitas gambar dengan atribut alt yang deskriptif (>= 8 karakter).",
      "Memastikan keterbacaan paragraf ringkasan karya lewat line-height >= 1.5.",
      "Menyusun galeri karya dalam Grid responsif yang lulus uji viewport 1024px dan bebas overflow di 375px.",
    ],
    explanations: [
      {
        heading: "1. Daftar Periksa Audit Akhir Mini Website",
        paragraphs: [
          "1) Struktur: Kartu proyek memakai tag semantik <article class='kartu-karya'>. 2) Aksesibilitas: Setiap <img> memiliki atribut alt minimal beberapa kata deskriptif. 3) Keterbacaan: line-height paragraf berada di angka 1.5–1.7.",
        ],
        codeInline: ['alt="..."', "line-height: 1.6", "<article>"],
      },
      {
        heading: "2. Lulus Uji Desktop 1024px & Mobile 375px Sekaligus",
        paragraphs: [
          "Ganti width: 760px yang kaku menjadi width: 100%; max-width: 860px; margin: 0 auto;, lalu pasang display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; pada galeri karya serta max-width: 100%; pada gambar.",
        ],
        tip: "Setelah menyunting CSS, cek tombol Preview Desktop dan Mobile 375px sebelum menekan Periksa Quest.",
      },
    ],
    codeExample: {
      title: "Halaman Portofolio Siap Rilis Lulus Audit",
      caption:
        "Seluruh aspek semantik, alt aksesibel, tipografi lega, Grid desktop, dan mobile 375px tanpa overflow terpenuhi.",
      htmlCode: `<main class="kontainer-akhir">
  <h1>Karya Web Final</h1>
  <div class="galeri-karya">
    <article class="kartu-karya">
      <img class="gambar-karya" alt="Pratinjau halaman beranda proyek portofolio responsif" src="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='140' viewBox='0 0 320 140'%3E%3Crect width='320' height='140' fill='%23132238'/%3E%3Crect x='24' y='24' width='272' height='92' rx='8' fill='%231F2937' stroke='%2369D391' stroke-width='3'/%3E%3Ctext x='160' y='76' text-anchor='middle' fill='%23F9FAFB' font-family='monospace' font-size='14'%3EPortofolio Web%3C/text%3E%3C/svg%3E" />
      <p class="ringkasan-karya">Desain portofolio responsif untuk desktop dan ponsel.</p>
    </article>
  </div>
</main>`,
      cssCode: `.kontainer-akhir {
  width: 100%;
  max-width: 860px;
  margin: 0 auto;
}
.galeri-karya {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
}
.gambar-karya {
  display: block;
  width: 100%;
  max-width: 100%;
  height: auto;
  border-radius: 8px;
}
.ringkasan-karya {
  line-height: 1.6;
}`,
    },
    quickPractice: {
      prompt:
        "Mengapa gambar di halaman portofolio akhir wajib memiliki atribut alt yang deskriptif?",
      options: [
        {
          id: "opt-a11y",
          label: "Membantu pembaca layar (screen reader) dan tampil sebagai teks pengganti bila gambar gagal dimuat",
          isCorrect: true,
          feedback:
            "Tepat! Atribut alt adalah pilar utama aksesibilitas gambar di web modern.",
        },
        {
          id: "opt-speed",
          label: "Untuk mengubah ukuran file gambar menjadi lebih kecil secara otomatis",
          isCorrect: false,
          feedback:
            "Salah. Atribut alt mendeskripsikan isi gambar, tidak mengompresi file.",
        },
        {
          id: "opt-grid",
          label: "Supaya elemen gambar bisa memakai display: grid",
          isCorrect: false,
          feedback:
            "Kurang tepat. CSS Grid bekerja terlepas dari atribut alt.",
        },
      ],
      hint: "Ingat manfaat alt bagi pengguna pembaca layar (aksesibilitas).",
    },
  },
];
