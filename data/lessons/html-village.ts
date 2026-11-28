import type { StoryLesson } from "@/types/curriculum";

const VILLAGE_BANNER_DATA_URI =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 56" width="192" height="112" shape-rendering="crispEdges">' +
      '<rect width="96" height="56" fill="#111827"/>' +
      '<rect x="18" y="20" width="28" height="22" fill="#283449"/>' +
      '<rect x="14" y="16" width="36" height="4" fill="#69D391"/>' +
      '<rect x="24" y="26" width="6" height="6" fill="#F4C96B"/>' +
      '<rect x="34" y="28" width="8" height="14" fill="#111827"/>' +
      '<rect x="64" y="26" width="4" height="16" fill="#4B5563"/>' +
      '<rect x="58" y="16" width="16" height="10" fill="#2F7A4D"/>' +
      '<rect x="60" y="10" width="12" height="6" fill="#69D391"/>' +
      '<rect x="0" y="42" width="96" height="14" fill="#1F2937"/>' +
      '<rect x="0" y="42" width="96" height="2" fill="#69D391"/>' +
      "</svg>",
  );

/**
 * 5 materi Story Lesson awal untuk Dunia 1: HTML Village.
 */
export const HTML_VILLAGE_LESSONS: readonly StoryLesson[] = [
  {
    slug: "html-struktur-dokumen",
    questSlug: "quest-html-struktur-dokumen",
    questTitle: "Membangun Kerangka Gerbang Desa",
    worldSlug: "html-village",
    worldName: "HTML Village",
    chapterOrder: 1,
    title: "Struktur Dokumen HTML",
    estimatedMinutes: 6,
    xpReward: 50,
    storyIntro: {
      settingTag: "GERBANG HTML VILLAGE",
      title: "Papan Pengumuman Pertama di Alun-Alun",
      narrative:
        "Kamu baru tiba di HTML Village. Sebelum desa ini bisa menampilkan papan informasi digital untuk para pengunjung, semua halaman web butuh kerangka dasar yang dikenali browser dengan benar.",
    },
    dialogue: [
      {
        speaker: "Aria",
        role: "Pemandu HTML Village",
        characterId: "aria",
        text: "Selamat datang di HTML Village! Anggap saja dokumen HTML seperti sebuah rumah: ia punya fondasi dan dua ruangan utama yang selalu bekerja sama.",
      },
      {
        speaker: "Aria",
        role: "Pemandu HTML Village",
        characterId: "aria",
        text: "Di bagian atas ada <head> untuk menyimpan judul tab dan pengaturan halaman. Lalu di dalam <body> barulah kita menaruh semua teks dan tombol yang dilihat pengunjung!",
      },
    ],
    objectives: [
      "Memahami fungsi <!DOCTYPE html> sebagai penanda standar HTML5 modern.",
      "Membedakan peran elemen pembungkus <html>, informasi meta di <head>, dan konten visual di <body>.",
      "Membaca susunan kerangka dokumen HTML yang utuh dan valid.",
    ],
    explanations: [
      {
        heading: "1. Deklarasi <!DOCTYPE html> & Pembungkus <html>",
        paragraphs: [
          "Baris paling pertama dokumen HTML modern selalu diawali dengan <!DOCTYPE html>. Penanda singkat ini memberi tahu browser agar membaca halaman menggunakan aturan HTML terbaru.",
          'Setelah itu, seluruh isi halaman dibungkus di dalam pasangan tag <html>...</html>. Kita sering menambahkan atribut lang="id" agar pembaca layar dan mesin pencari tahu bahwa halaman ini berbahasa Indonesia.',
        ],
        codeInline: ["<!DOCTYPE html>", '<html lang="id">', "</html>"],
      },
      {
        heading: "2. Kepala (<head>) vs Tubuh (<body>)",
        paragraphs: [
          "Tag <head> berisi informasi di balik layar seperti <meta charset=\"utf-8\"> dan <title> (teks yang muncul di tab browser). Bagian ini tidak tampil di tengah layar halaman.",
          "Sebaliknya, semua yang ingin kamu perlihatkan kepada pengguna—mulai dari judul, paragraf, gambar, hingga tombol—wajib ditulis di dalam tag <body>.",
        ],
        codeInline: ["<head>", "<title>", "<body>"],
        tip: "Hampir semua tag HTML berpasangan: ada tag pembuka seperti <body> dan tag penutup dengan garis miring </body>.",
      },
    ],
    codeExample: {
      title: "Contoh Kerangka Dokumen HTML Lengkap",
      caption:
        "Browser membaca <title> untuk nama tab, lalu menampilkan isi di dalam <body> pada kanvas pratinjau.",
      htmlCode: `<!DOCTYPE html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <title>Papan Desa HTML</title>
  </head>
  <body>
    <h1>Selamat Datang di HTML Village</h1>
    <p>Semua konten yang tampil di layar berada di dalam tag body.</p>
  </body>
</html>`,
      cssCode: `body {
  font-family: system-ui, sans-serif;
  line-height: 1.6;
}
h1 {
  color: #69D391;
  margin-top: 0;
}`,
    },
    quickPractice: {
      prompt:
        "Di manakah kita harus menulis teks atau judul yang ingin ditampilkan langsung kepada pengunjung di layar browser?",
      codeSnippet: `<!DOCTYPE html>
<html lang="id">
  <head>
    <title>Judul Tab</title>
  </head>
  <!-- Di bagian mana isi halaman ditulis? -->
</html>`,
      options: [
        {
          id: "opt-head",
          label: "Di dalam tag <head>",
          isCode: true,
          isCorrect: false,
          feedback:
            "Kurang tepat. Tag <head> khusus menyimpan informasi halaman seperti <title> dan pengaturan meta, bukan isi yang tampil di layar.",
        },
        {
          id: "opt-body",
          label: "Di dalam tag <body>",
          isCode: true,
          isCorrect: true,
          feedback:
            "Tepat! Seluruh konten visual seperti judul, paragraf, gambar, dan daftar selalu ditempatkan di dalam <body>.",
        },
        {
          id: "opt-doctype",
          label: "Di dalam baris <!DOCTYPE html>",
          isCode: true,
          isCorrect: false,
          feedback:
            "Belum tepat. <!DOCTYPE html> hanya deklarasi versi HTML di baris pertama dan tidak dapat membungkus konten.",
        },
      ],
      hint: "Ingat perumpamaan rumah dari Aria: bagian kepala menyimpan catatan, sedangkan bagian 'tubuh' menampilkan isinya.",
    },
  },
  {
    slug: "html-heading-paragraf",
    questSlug: "quest-html-heading-paragraf",
    questTitle: "Menulis Berita Warga Desa",
    worldSlug: "html-village",
    worldName: "HTML Village",
    chapterOrder: 2,
    title: "Heading & Paragraph",
    estimatedMinutes: 6,
    xpReward: 50,
    storyIntro: {
      settingTag: "BALAI WARGA HTML VILLAGE",
      title: "Menyusun Pengumuman yang Mudah Dibaca",
      narrative:
        "Pengumuman di papan balai desa masih berupa teks polos yang menumpuk. Aria mengajakmu merapikannya memakai hierarki judul dan paragraf.",
    },
    dialogue: [
      {
        speaker: "Aria",
        role: "Pemandu HTML Village",
        characterId: "aria",
        text: "Pernah melihat tulisan panjang tanpa judul dan tanpa jeda paragraf? Pasti melelahkan dibaca! Di HTML, kita memakai heading untuk judul dan <p> untuk paragraf.",
      },
      {
        speaker: "Aria",
        role: "Pemandu HTML Village",
        characterId: "aria",
        text: "Ada enam tingkat heading dari <h1> sampai <h6>. Gunakan <h1> untuk judul paling utama, lalu <h2> atau <h3> untuk subjudul di bawahnya.",
      },
    ],
    objectives: [
      "Menggunakan <h1> hingga <h3> untuk membentuk hierarki judul yang berurutan.",
      "Memisahkan blok teks bacaan menggunakan elemen paragraf <p>.",
      "Menghindari pemakaian heading hanya untuk memperbesar huruf tanpa makna struktur.",
    ],
    explanations: [
      {
        heading: "1. Tingkatan Heading <h1> sampai <h6>",
        paragraphs: [
          "Tag <h1> menandai judul utama halaman—idealnya cukup satu <h1> yang paling jelas di halaman. Sub-bagian di bawahnya memakai <h2>, dan rincian sub-bagian memakai <h3>.",
          "Hierarki berurutan membantu pembaca maupun alat bantu aksesibilitas (screen reader) memahami peta isi halaman dengan cepat.",
        ],
        codeInline: ["<h1>", "<h2>", "<h3>"],
      },
      {
        heading: "2. Paragraf dengan Tag <p>",
        paragraphs: [
          "Setiap kalimat atau kelompok kalimat utama sebaiknya dibungkus dengan tag <p>...</p>. Browser otomatis memberi jarak vertikal antar paragraf sehingga teks tidak menempel.",
        ],
        codeInline: ["<p>...</p>"],
        tip: "Jangan melompat dari <h1> langsung ke <h4> hanya demi ukuran teks kecil; atur ukuran visualnya nanti dengan CSS.",
      },
    ],
    codeExample: {
      title: "Hierarki Judul dan Paragraf",
      caption:
        "Perbedaan peran <h1>, <h2>, dan dua paragraf <p> membuat artikel pengumuman langsung terstruktur.",
      htmlCode: `<article>
  <h1>Festival Kode Musim Panas</h1>
  <p>Warga HTML Village berkumpul akhir pekan ini untuk belajar membuat halaman web.</p>

  <h2>Jadwal Kegiatan</h2>
  <p>Sesi dimulai pukul 09.00 dengan pengenalan tag dasar HTML.</p>
</article>`,
      cssCode: `article { line-height: 1.6; }
h1 { color: #69D391; margin-top: 0; font-size: 22px; }
h2 { color: #78BCEB; font-size: 17px; margin-bottom: 6px; }
p { color: #E5E7EB; font-size: 14px; }`,
    },
    quickPractice: {
      prompt:
        "Tag manakah yang paling tepat untuk subjudul bagian setelah judul utama <h1>?",
      codeSnippet: `<h1>Panduan Belajar Web</h1>
<!-- Subjudul bagian pertama -->
<p>Mulailah dari struktur dokumen yang rapi.</p>`,
      options: [
        {
          id: "opt-h2",
          label: "<h2>Pengenalan Tag Dasar</h2>",
          isCode: true,
          isCorrect: true,
          feedback:
            "Benar! Setelah <h1>, subjudul tingkat berikutnya adalah <h2> agar struktur dokumen berurutan rapi.",
        },
        {
          id: "opt-h5",
          label: "<h5>Pengenalan Tag Dasar</h5>",
          isCode: true,
          isCorrect: false,
          feedback:
            "Kurang tepat. Melompat dari <h1> langsung ke <h5> memutus urutan tingkat judul pada struktur dokumen.",
        },
        {
          id: "opt-p",
          label: "<p>Pengenalan Tag Dasar</p>",
          isCode: true,
          isCorrect: false,
          feedback:
            "Belum tepat. Tag <p> digunakan untuk paragraf isi, bukan untuk menandai judul bagian.",
        },
      ],
      hint: "Ikuti urutan angka setelah h1: angka berikutnya adalah 2.",
    },
  },
  {
    slug: "html-link-gambar",
    questSlug: "quest-html-link-gambar",
    questTitle: "Menghubungkan Peta & Kartu Pos Desa",
    worldSlug: "html-village",
    worldName: "HTML Village",
    chapterOrder: 3,
    title: "Link & Image",
    estimatedMinutes: 7,
    xpReward: 50,
    storyIntro: {
      settingTag: "KANTOR POS HTML VILLAGE",
      title: "Kartu Pos Bergambar & Tautan Antar Halaman",
      narrative:
        "Sebuah halaman web tidak berdiri sendiri. Aria ingin menambahkan gambar suasana desa beserta tautan menuju panduan berikutnya.",
    },
    dialogue: [
      {
        speaker: "Aria",
        role: "Pemandu HTML Village",
        characterId: "aria",
        text: "Hari ini kita belajar memberi informasi ekstra di dalam tag pembuka—disebut atribut! Misalnya href untuk tujuan tautan dan src untuk alamat gambar.",
      },
      {
        speaker: "Aria",
        role: "Pemandu HTML Village",
        characterId: "aria",
        text: "Jangan lupa atribut alt pada <img> ya! Teks alternatif ini penting agar pengguna pembaca layar dan situasi gambar gagal muat tetap paham isi gambarnya.",
      },
    ],
    objectives: [
      "Membuat tautan aktif menggunakan tag <a> beserta atribut href.",
      "Menampilkan gambar dengan tag <img> memakai atribut src dan alt deskriptif.",
      "Memahami mengapa teks alt tidak boleh diabaikan pada gambar bermakna.",
    ],
    explanations: [
      {
        heading: "1. Tautan dengan <a> dan href",
        paragraphs: [
          "Tag <a> (anchor) mengubah teks atau elemen menjadi tautan yang bisa diklik. Alamat tujuannya ditulis pada atribut href.",
          "Tulislah teks tautan yang jelas menjelaskan tujuannya, misalnya 'Buka Panduan CSS', bukan sekadar 'Klik di sini'.",
        ],
        codeInline: ['<a href="...">Teks Tautan</a>'],
      },
      {
        heading: "2. Gambar dengan <img>, src, dan alt",
        paragraphs: [
          "Tag <img> adalah elemen tunggal (tidak memiliki tag penutup </img>). Atribut src menunjuk lokasi file gambar, sedangkan alt memberi deskripsi singkat gambar tersebut.",
        ],
        codeInline: ["<img", 'src="..."', 'alt="..."'],
        tip: "Jika gambar hanya hiasan semata tanpa makna baru, barulah gunakan alt kosong (alt=\"\"). Untuk gambar informatif, selalu jelaskan isinya di alt.",
      },
    ],
    codeExample: {
      title: "Kartu Pos dengan Gambar & Tautan",
      caption:
        "Tag <img> menampilkan ilustrasi desa dan <a> menyediakan tautan dengan teks yang jelas.",
      htmlCode: `<figure>
  <img
    src="/assets/pixel/world-html-village.svg"
    alt="Ilustrasi pondok hijau dan pohon di HTML Village"
  />
  <figcaption>
    Suasana pagi di desa.
    <a href="#panduan">Baca panduan berikutnya</a>
  </figcaption>
</figure>`,
      previewHtml: `<figure>
  <img
    src="${VILLAGE_BANNER_DATA_URI}"
    alt="Ilustrasi pondok hijau dan pohon di HTML Village"
  />
  <figcaption>
    Suasana pagi di desa.
    <a href="#panduan">Baca panduan berikutnya</a>
  </figcaption>
</figure>`,
      cssCode: `figure { margin: 0; }
img {
  display: block;
  width: 100%;
  max-width: 240px;
  border-radius: 10px;
  border: 1px solid #374151;
}
figcaption { margin-top: 10px; font-size: 13px; color: #D1D5DB; }
a { color: #78BCEB; font-weight: 600; }`,
    },
    quickPractice: {
      prompt:
        "Manakah penulisan elemen <img> yang lengkap dan ramah aksesibilitas untuk gambar peta desa?",
      options: [
        {
          id: "opt-img-alt",
          label: '<img src="peta-desa.png" alt="Peta jalur HTML Village" />',
          isCode: true,
          isCorrect: true,
          feedback:
            "Benar! Atribut src memuat lokasi gambar dan alt menjelaskan isi gambar kepada semua pengguna.",
        },
        {
          id: "opt-img-href",
          label: '<img href="peta-desa.png">Peta desa</img>',
          isCode: true,
          isCorrect: false,
          feedback:
            "Kurang tepat. Tag <img> memakai atribut src (bukan href) dan tidak memiliki tag penutup </img>.",
        },
        {
          id: "opt-img-no-alt",
          label: '<img src="peta-desa.png" />',
          isCode: true,
          isCorrect: false,
          feedback:
            "Hampir benar, tetapi belum menyertakan atribut alt sehingga pembaca layar tidak tahu apa isi gambar tersebut.",
        },
      ],
      hint: "Gambar membutuhkan dua atribut penting: sumber file (src) dan teks alternatif (alt).",
    },
  },
  {
    slug: "html-list",
    questSlug: "quest-html-list",
    questTitle: "Menyusun Daftar Bekal & Langkah Quest",
    worldSlug: "html-village",
    worldName: "HTML Village",
    chapterOrder: 4,
    title: "List Terstruktur",
    estimatedMinutes: 6,
    xpReward: 50,
    storyIntro: {
      settingTag: "GUDANG LOGISTIK DESA",
      title: "Merapikan Daftar Barang dan Urutan Langkah",
      narrative:
        "Daftar perlengkapan dan urutan prosedur perjalanan masih ditulis dalam satu paragraf panjang. Mari ubah menjadi daftar HTML yang rapi!",
    },
    dialogue: [
      {
        speaker: "Aria",
        role: "Pemandu HTML Village",
        characterId: "aria",
        text: "Di HTML Village kita punya dua jenis daftar andalan: daftar berurutan (ordered list) dan daftar tidak berurutan (unordered list).",
      },
      {
        speaker: "Aria",
        role: "Pemandu HTML Village",
        characterId: "aria",
        text: "Gunakan <ul> kalau urutan item tidak berpengaruh—seperti daftar belanja. Pakai <ol> jika langkah ke-1 harus dikerjakan sebelum langkah ke-2!",
      },
    ],
    objectives: [
      "Membedakan kegunaan daftar bullet <ul> dan daftar bernomor <ol>.",
      "Membungkus setiap baris butir daftar di dalam elemen <li>.",
      "Menulis daftar bersarang atau multi-butir secara semantik tanpa mengetik angka manual.",
    ],
    explanations: [
      {
        heading: "1. Unordered List (<ul>) & Ordered List (<ol>)",
        paragraphs: [
          "<ul> (Unordered List) menampilkan daftar dengan penanda titik/bullet karena urutan itemnya bebas. Contohnya daftar fitur atau daftar perlengkapan.",
          "<ol> (Ordered List) menampilkan nomor otomatis (1, 2, 3...) karena urutannya penting, misalnya langkah resep atau urutan tutorial.",
        ],
        codeInline: ["<ul>", "<ol>"],
      },
      {
        heading: "2. List Item (<li>)",
        paragraphs: [
          "Baik di dalam <ul> maupun <ol>, setiap item wajib dibungkus menggunakan tag <li>...</li> (List Item). Anak langsung di dalam <ul> atau <ol> sebaiknya selalu berupa <li>.",
        ],
        codeInline: ["<li>...</li>"],
        tip: "Jangan menulis '1. Buka file' di dalam <ul>; biarkan tag <ol> yang memberi nomor otomatis agar rapi dan mudah diubah.",
      },
    ],
    codeExample: {
      title: "Daftar Perlengkapan & Langkah Kerja",
      caption:
        "<ul> menampilkan poin perlengkapan dengan bullet, sedangkan <ol> menomori langkah secara otomatis.",
      htmlCode: `<section>
  <h2>Perlengkapan Belajar</h2>
  <ul>
    <li>Browser modern</li>
    <li>Koneksi internet stabil</li>
  </ul>

  <h2>Langkah Memulai</h2>
  <ol>
    <li>Buka lesson pertama</li>
    <li>Tulis kode di playground</li>
    <li>Periksa hasil preview</li>
  </ol>
</section>`,
      cssCode: `h2 { color: #69D391; font-size: 16px; margin: 10px 0 6px; }
h2:first-child { margin-top: 0; }
ul, ol { margin: 0 0 10px; padding-left: 20px; color: #E5E7EB; font-size: 14px; }
li { margin-bottom: 4px; }`,
    },
    quickPractice: {
      prompt:
        "Kamu ingin menampilkan 3 langkah berurutan untuk mendaftar lomba web desa. Pasangan tag mana yang paling tepat?",
      options: [
        {
          id: "opt-ol-li",
          label: "<ol> berisi beberapa elemen <li>",
          isCode: true,
          isCorrect: true,
          feedback:
            "Tepat! <ol> (Ordered List) dipakai untuk urutan langkah bernomor, dan tiap langkah dibungkus <li>.",
        },
        {
          id: "opt-ul-p",
          label: "<ul> berisi beberapa elemen <p>",
          isCode: true,
          isCorrect: false,
          feedback:
            "Kurang tepat. Selain <ul> tidak menandakan urutan wajib, isi langsung di dalam list harus <li>, bukan <p>.",
        },
        {
          id: "opt-ol-h3",
          label: "<ol> berisi elemen <h3>",
          isCode: true,
          isCorrect: false,
          feedback:
            "Belum tepat. Setiap butir di dalam <ol> atau <ul> harus berupa elemen <li>.",
        },
      ],
      hint: "Huruf 'O' pada <ol> berasal dari kata Ordered (berurutan).",
    },
  },
  {
    slug: "html-semantik-dasar",
    questSlug: "quest-html-semantik-dasar",
    questTitle: "Menata Balai Kota Semantik",
    worldSlug: "html-village",
    worldName: "HTML Village",
    chapterOrder: 5,
    title: "Semantic HTML Dasar",
    estimatedMinutes: 7,
    xpReward: 50,
    storyIntro: {
      settingTag: "MENARA PENGAWAS HTML VILLAGE",
      title: "Memberi Nama Ruangan yang Bermakna",
      narrative:
        "Sebagai tantangan terakhir di HTML Village, Aria memintamu mengganti kotak-kotak generik menjadi bagian halaman yang jelas maknanya.",
    },
    dialogue: [
      {
        speaker: "Aria",
        role: "Pemandu HTML Village",
        characterId: "aria",
        text: "Dulu banyak halaman penuh dengan tag <div> tanpa petunjuk apakah bagian itu kepala halaman, isi utama, atau kaki halaman.",
      },
      {
        speaker: "Aria",
        role: "Pemandu HTML Village",
        characterId: "aria",
        text: "Semantic HTML seperti <header>, <main>, <section>, dan <footer> memberi label makna yang jelas bagi developer maupun teknologi bantu!",
      },
    ],
    objectives: [
      "Mengenal peran <header>, <main>, <section>, dan <footer>.",
      "Memahami keuntungan Semantic HTML bagi pembaca layar dan keterbacaan kode.",
      "Menempatkan satu elemen <main> sebagai pembungkus konten utama halaman.",
    ],
    explanations: [
      {
        heading: "1. Peta Wilayah Halaman dengan Tag Semantik",
        paragraphs: [
          "<header> membungkus bagian pengenalan atas (seperti judul situs atau navigasi). <main> membungkus konten inti yang paling penting di halaman tersebut.",
          "Di dalam <main>, kita bisa mengelompokkan topik terkait memakai <section>. Terakhir, <footer> ditempatkan di bagian paling bawah untuk catatan kaki atau tautan penutup.",
        ],
        codeInline: ["<header>", "<main>", "<section>", "<footer>"],
      },
      {
        heading: "2. Mengapa Tidak Semuanya Memakai <div>?",
        paragraphs: [
          "Tag <div> tidak punya arti khusus. Memakai <header>, <main>, dan <footer> membuat kode jauh lebih mudah dipahami tim dan membantu alat bantu navigasi melompat langsung ke isi utama.",
        ],
        tip: "Pastikan hanya ada satu <main> aktif yang terlihat pada setiap halaman agar landmark navigasi tetap jelas.",
      },
    ],
    codeExample: {
      title: "Struktur Halaman Berbasis Semantic HTML",
      caption:
        "Pembagian <header>, <main>, <section>, dan <footer> membuat peran setiap bagian halaman langsung terbaca.",
      htmlCode: `<header>
  <h1>Profil HTML Village</h1>
</header>

<main>
  <section>
    <h2>Tentang Desa</h2>
    <p>Tempat pemula berlatih struktur HTML yang bermakna.</p>
  </section>
</main>

<footer>
  <p>Disusun dengan Semantic HTML</p>
</footer>`,
      cssCode: `header, main, footer {
  border: 1px solid #374151;
  border-radius: 10px;
  padding: 10px 12px;
  margin-bottom: 8px;
}
header { border-color: #69D391; }
main { border-color: #78BCEB; }
footer { border-color: #A78BFA; margin-bottom: 0; font-size: 12px; color: #A1AAB8; }
h1 { margin: 0; font-size: 17px; color: #69D391; }
h2 { margin: 0 0 4px; font-size: 15px; color: #78BCEB; }
p { margin: 0; font-size: 13px; }`,
    },
    quickPractice: {
      prompt:
        "Elemen semantik manakah yang paling tepat untuk membungkus isi konten inti unik dari sebuah halaman web?",
      options: [
        {
          id: "opt-main",
          label: "<main>",
          isCode: true,
          isCorrect: true,
          feedback:
            "Benar! <main> menandai wilayah konten utama halaman agar mudah ditemukan pembaca layar dan browser.",
        },
        {
          id: "opt-footer",
          label: "<footer>",
          isCode: true,
          isCorrect: false,
          feedback:
            "Belum tepat. <footer> dikhususkan untuk informasi penutup di bagian bawah halaman atau bagian.",
        },
        {
          id: "opt-div",
          label: "<div>",
          isCode: true,
          isCorrect: false,
          feedback:
            "Kurang tepat. <div> adalah wadah generik tanpa makna semantik khusus.",
        },
      ],
      hint: "Kata dalam Bahasa Inggris yang berarti 'utama' menjadi nama tag ini.",
    },
  },
];
