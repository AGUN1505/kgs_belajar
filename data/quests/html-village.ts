import type { QuestDefinition } from "@/types/curriculum";

const POSTCARD_PIXEL_DATA_URI =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='120' viewBox='0 0 320 120'%3E%3Crect width='320' height='120' fill='%23132238'/%3E%3Crect y='88' width='320' height='32' fill='%23234934'/%3E%3Crect x='22' y='18' width='26' height='26' fill='%23F4C96B'/%3E%3Cpath d='M120 62l40-26 40 26v26h-80z' fill='%231F2937' stroke='%2378BCEB' stroke-width='4'/%3E%3Ctext x='160' y='108' text-anchor='middle' fill='%23F9FAFB' font-family='monospace' font-size='12'%3EHTML Village%3C/text%3E%3C/svg%3E";

export const HTML_VILLAGE_QUESTS: readonly QuestDefinition[] = [
  {
    slug: "quest-html-struktur-dokumen",
    lessonSlug: "html-struktur-dokumen",
    worldSlug: "html-village",
    worldName: "HTML Village",
    chapterOrder: 1,
    title: "Membangun Kerangka Gerbang Desa",
    summary:
      "Lengkapi kerangka dasar dokumen HTML untuk papan penyambutan di Gerbang HTML Village.",
    xpReward: 50,
    estimatedMinutes: 8,
    previewTheme: "dark",
    scenarioTag: "Quest 1 · Gerbang Desa",
    brief:
      "Papan informasi Gerbang HTML Village sudah memiliki <header> dan judul <h1> di dalam <main>, tetapi masih kosong tanpa paragraf sambutan. Tambahkan minimal satu elemen <p> berisi kalimat sapaan warga (minimal 10 karakter) di dalam <main>.",
    starterHtml: `<header>
  <p>HTML Village · Pos Penjaga</p>
</header>

<main>
  <h1>Selamat Datang di Desa Web</h1>
  <!-- Tambahkan paragraf <p> sambutan warga di sini -->
</main>`,
    starterCss: `header {
  padding: 12px 16px;
  border-radius: 10px;
  background-color: #1f2937;
  color: #69d391;
  font-weight: 700;
}

main {
  margin-top: 12px;
  padding: 16px;
  border-radius: 10px;
  border: 1px solid #374151;
  background-color: #111827;
}`,
    criteria: [
      {
        id: "q1-main-exists",
        label: "Memiliki elemen <main>",
        detail: "Konten inti sambutan dibungkus di dalam tag semantik <main>.",
      },
      {
        id: "q1-h1-text",
        label: "Judul utama <h1> terisi jelas",
        detail: "Terdapat tag <h1> berisi judul Gerbang HTML Village.",
      },
      {
        id: "q1-p-text",
        label: "Paragraf sambutan <p> di dalam <main>",
        detail: "Tambahkan tag <p> berisi minimal 10 karakter sambutan.",
      },
    ],
    hints: [
      "Sisipkan <p>Mari belajar menyusun kerangka HTML bersama warga desa.</p> tepat di bawah <h1> di dalam <main>.",
      "Pastikan tag pembuka <p> ditutup rapat dengan </p> agar tidak memecah kerangka <main>.",
    ],
    testCases: [
      {
        id: "q1-main-exists",
        title: "Elemen pembungkus <main> tersedia",
        description: "Memastikan konten utama dibungkus dalam elemen semantik <main>.",
        category: "dom",
        rule: { kind: "element_exists", selector: "main" },
        failureHint: "Jangan hapus tag <main>...</main> yang membungkus konten utama.",
      },
      {
        id: "q1-h1-text",
        title: "Judul utama <h1> di dalam <main>",
        description: "Memastikan terdapat <h1> dengan minimal 5 karakter teks.",
        category: "dom",
        rule: { kind: "text_min_length", selector: "main h1", minLength: 5 },
        failureHint: "Pertahankan tag <h1> berisi judul sambutan di dalam <main>.",
      },
      {
        id: "q1-p-text",
        title: "Paragraf sambutan <p> di dalam <main>",
        description: "Memastikan terdapat elemen <p> dengan minimal 10 karakter di dalam <main>.",
        category: "dom",
        rule: { kind: "text_min_length", selector: "main p", minLength: 10 },
        failureHint: "Tambahkan tag <p>...</p> di dalam <main> yang memuat kalimat sambutan minimal 10 huruf.",
      },
    ],
  },
  {
    slug: "quest-html-heading-paragraf",
    lessonSlug: "html-heading-paragraf",
    worldSlug: "html-village",
    worldName: "HTML Village",
    chapterOrder: 2,
    title: "Menulis Berita Warga Desa",
    summary:
      "Atur hierarki judul bertingkat (<h1>, <h2>) dan paragraf berita papan pengumuman desa.",
    xpReward: 50,
    estimatedMinutes: 8,
    previewTheme: "light",
    scenarioTag: "Quest 2 · Papan Berita",
    brief:
      "Warta pagi baru memuat satu sub-bagian berita. Tambahkan satu sub-judul <h2> kedua beserta paragraf <p> pengumumannya di dalam <article class=\"warta\"> agar pembaca memiliki 2 sub-bagian berita.",
    starterHtml: `<article class="warta">
  <h1>Warta Pagi HTML Village</h1>
  <p>Edisi mingguan seputar gotong royong dan kelas HTML dasar.</p>

  <h2>Jadwal Gotong Royong</h2>
  <p>Kerja bakti membersihkan jalur gerbang dimulai pukul 08.00 WIB.</p>

  <!-- Tambahkan sub-judul <h2> kedua dan paragraf <p> ketiga di bawah ini -->
</article>`,
    starterCss: `.warta {
  padding: 18px;
  border-radius: 12px;
  border: 2px solid #cbd5e1;
  background-color: #ffffff;
  color: #0f172a;
}

h1 {
  margin-top: 0;
  color: #0f766e;
}

h2 {
  margin-top: 16px;
  margin-bottom: 6px;
  color: #1e293b;
  font-size: 1.1rem;
}`,
    criteria: [
      {
        id: "q2-single-h1",
        label: "Tepat satu judul utama <h1>",
        detail: "Gunakan tepat satu <h1> sebagai kepala warta desa.",
      },
      {
        id: "q2-two-h2",
        label: "Minimal dua sub-judul <h2>",
        detail: "Pisahkan dua topik berita memakai <h2>.",
      },
      {
        id: "q2-three-p",
        label: "Minimal tiga paragraf <p> di dalam artikel",
        detail: "Setiap sub-judul diikuti paragraf penjelas <p>.",
      },
    ],
    hints: [
      "Tambahkan <h2>Menu Sarapan Bersama</h2> diikuti <p>Tersedia teh hangat dan kue lapis di balai desa.</p>.",
      "Gunakan tepat satu <h1>; jangan menulis <h1> kedua untuk sub-topik.",
    ],
    testCases: [
      {
        id: "q2-single-h1",
        title: "Memiliki tepat satu judul utama <h1>",
        description: "Menjaga hierarki aksesibel dengan satu <h1> utama.",
        category: "dom",
        rule: { kind: "element_count", selector: "h1", min: 1, max: 1 },
        failureHint: "Pastikan ada tepat satu elemen <h1> di halaman warta.",
      },
      {
        id: "q2-two-h2",
        title: "Minimal dua sub-judul <h2>",
        description: "Memeriksa jumlah sub-bagian <h2> di warta desa.",
        category: "dom",
        rule: { kind: "element_count", selector: "h2", min: 2 },
        failureHint: "Tambahkan satu tag <h2> lagi untuk sub-topik kedua berita desa.",
      },
      {
        id: "q2-three-p",
        title: "Minimal tiga paragraf <p> di <article>",
        description: "Memastikan pembuka dan kedua sub-topik memiliki paragraf <p>.",
        category: "dom",
        rule: { kind: "element_count", selector: "article p", min: 3 },
        failureHint: "Tambahkan paragraf <p> baru di bawah sub-judul <h2> keduamu.",
      },
    ],
  },
  {
    slug: "quest-html-link-gambar",
    lessonSlug: "html-link-gambar",
    worldSlug: "html-village",
    worldName: "HTML Village",
    chapterOrder: 3,
    title: "Menghubungkan Peta & Kartu Pos Desa",
    summary:
      "Lengkapi atribut alt pada <img> dan tambahkan tautan <a> deskriptif menuju panduan desa.",
    xpReward: 50,
    estimatedMinutes: 10,
    previewTheme: "dark",
    scenarioTag: "Quest 3 · Pos Perjalanan",
    brief:
      "Gambar kartu pos pada starter kode masih memiliki atribut alt kosong dan belum memiliki tombol tautan panduan. Isi atribut alt secara jelas (minimal 5 karakter) lalu tambahkan tag <a href=\"#peta-panduan\"> berisi teks tautan yang informatif.",
    starterHtml: `<section class="kartu-pos">
  <h1>Kartu Pos HTML Village</h1>
  <img
    src="${POSTCARD_PIXEL_DATA_URI}"
    alt=""
  />
  <p>Lengkapi teks alt gambar lalu tambahkan tautan panduan jalur desa di bawah ini.</p>
</section>`,
    starterCss: `.kartu-pos {
  padding: 16px;
  border-radius: 12px;
  background-color: #1f2937;
  border: 1px solid #374151;
}

img {
  display: block;
  width: 100%;
  max-width: 320px;
  height: auto;
  border-radius: 8px;
  border: 2px solid #78bceb;
  margin-bottom: 12px;
}

a {
  display: inline-block;
  padding: 8px 14px;
  border-radius: 8px;
  background-color: #69d391;
  color: #0b1f14;
  font-weight: 700;
  text-decoration: none;
}`,
    criteria: [
      {
        id: "q3-img-src",
        label: "Sumber gambar src tidak kosong",
        detail: "Atribut src pada <img> tetap menunjuk ke gambar kartu pos.",
      },
      {
        id: "q3-img-alt",
        label: "Gambar <img> memiliki alt deskriptif",
        detail: "Isi atribut alt minimal 5 karakter agar ramah screen reader.",
      },
      {
        id: "q3-anchor-valid",
        label: "Tautan <a> memiliki href dan teks jelas",
        detail: "Tambahkan <a href=\"#peta-panduan\">Buka Panduan Jalur Desa</a>.",
      },
    ],
    hints: [
      "Ubah alt=\"\" menjadi misalnya alt=\"Ilustrasi gerbang HTML Village pada malam hari\".",
      "Sisipkan <a href=\"#peta-panduan\">Buka Panduan Jalur Desa</a> di bagian bawah <section>.",
    ],
    testCases: [
      {
        id: "q3-img-src",
        title: "Atribut src pada <img> terisi",
        description: "Memastikan gambar tetap memuat sumber visual valid.",
        category: "dom",
        rule: { kind: "attribute_non_empty", selector: "img", attribute: "src" },
        failureHint: "Pertahankan atribut src=\"...\" pada tag <img>.",
      },
      {
        id: "q3-img-alt",
        title: "Atribut alt pada <img> deskriptif",
        description: "Memastikan <img> memiliki atribut alt minimal 5 karakter.",
        category: "dom",
        rule: {
          kind: "attribute_min_length",
          selector: "img",
          attribute: "alt",
          minLength: 5,
        },
        failureHint: "Isi alt=\"...\" dengan penjelasan gambar, minimal 5 karakter.",
      },
      {
        id: "q3-anchor-href",
        title: "Elemen tautan <a> punya href",
        description: "Memastikan terdapat <a> dengan atribut href yang tidak kosong.",
        category: "dom",
        rule: { kind: "attribute_non_empty", selector: "a", attribute: "href" },
        failureHint: "Tambahkan elemen <a href=\"#peta-panduan\">...</a> di dalam kartu pos.",
      },
      {
        id: "q3-anchor-text",
        title: "Teks tautan <a> jelas dibaca",
        description: "Memastikan teks di dalam <a> minimal 5 karakter.",
        category: "dom",
        rule: { kind: "text_min_length", selector: "a", minLength: 5 },
        failureHint: "Tulis label tujuan yang jelas di dalam tag <a>, minimal 5 karakter.",
      },
    ],
  },
  {
    slug: "quest-html-list",
    lessonSlug: "html-list",
    worldSlug: "html-village",
    worldName: "HTML Village",
    chapterOrder: 4,
    title: "Menyusun Daftar Bekal & Langkah Quest",
    summary:
      "Bedakan daftar tanpa urutan <ul> dan daftar langkah berurutan <ol> beserta item <li>.",
    xpReward: 50,
    estimatedMinutes: 8,
    previewTheme: "light",
    scenarioTag: "Quest 4 · Logistik Petualang",
    brief:
      "Daftar perlengkapan saat ini baru berisi 2 item di <ul>, dan daftar langkah keberangkatan <ol> belum dibuat. Lengkapi <ul> hingga minimal 3 item <li>, lalu tambahkan daftar berurutan <ol> berisi minimal 3 langkah <li>.",
    starterHtml: `<section class="catatan">
  <h1>Daftar Persiapan Petualang</h1>

  <h2>Perlengkapan Wajib (Tanpa Urutan)</h2>
  <ul>
    <li>Buku catatan struktur HTML</li>
    <li>Lentera kode untuk debugging</li>
  </ul>

  <!-- Tambahkan 1 <li> lagi di <ul> serta buat daftar berurutan <ol> minimal 3 langkah -->
</section>`,
    starterCss: `.catatan {
  padding: 18px;
  border-radius: 12px;
  background-color: #ffffff;
  border: 2px solid #e2e8f0;
  color: #0f172a;
}

h1 {
  margin-top: 0;
  font-size: 1.35rem;
}

ul, ol {
  padding-left: 22px;
}

li {
  margin-bottom: 6px;
}`,
    criteria: [
      {
        id: "q4-ul-items",
        label: "Minimal 3 item perlengkapan di <ul>",
        detail: "Tambahkan minimal satu <li> tambahan pada daftar <ul>.",
      },
      {
        id: "q4-ol-exists",
        label: "Memiliki daftar berurutan <ol>",
        detail: "Gunakan tag <ol> untuk langkah keberangkatan berurutan.",
      },
      {
        id: "q4-ol-items",
        label: "Minimal 3 langkah <li> di dalam <ol>",
        detail: "Setiap langkah ditulis memakai tag <li> di dalam <ol>.",
      },
    ],
    hints: [
      "Tambahkan <li>Bekal air minum</li> ke dalam <ul>...</ul>.",
      "Buat sub-bagian <h2>Urutan Keberangkatan</h2> lalu isi <ol> dengan 3 buah <li>.",
    ],
    testCases: [
      {
        id: "q4-h1-text",
        title: "Judul catatan persiapan tersedia",
        description: "Memastikan judul <h1> catatan tidak kosong.",
        category: "dom",
        rule: { kind: "text_min_length", selector: "h1", minLength: 5 },
        failureHint: "Pertahankan judul utama <h1> Daftar Persiapan Petualang.",
      },
      {
        id: "q4-ul-items",
        title: "Minimal 3 item <li> pada <ul>",
        description: "Memeriksa kelengkapan daftar tanpa urutan <ul>.",
        category: "dom",
        rule: { kind: "element_count", selector: "ul > li", min: 3 },
        failureHint: "Tambahkan minimal 1 item <li> lagi di dalam tag <ul>.",
      },
      {
        id: "q4-ol-exists",
        title: "Daftar berurutan <ol> tersedia",
        description: "Memastikan langkah berurutan memakai tag <ol>.",
        category: "dom",
        rule: { kind: "element_exists", selector: "ol" },
        failureHint: "Buat daftar langkah keberangkatan memakai tag <ol>...</ol>.",
      },
      {
        id: "q4-ol-items",
        title: "Minimal 3 langkah <li> pada <ol>",
        description: "Memastikan setiap langkah berada di dalam <li> langsung milik <ol>.",
        category: "dom",
        rule: { kind: "element_count", selector: "ol > li", min: 3 },
        failureHint: "Isi tag <ol> dengan minimal 3 elemen <li>.",
      },
    ],
  },
  {
    slug: "quest-html-semantik-dasar",
    lessonSlug: "html-semantik-dasar",
    worldSlug: "html-village",
    worldName: "HTML Village",
    chapterOrder: 5,
    title: "Menata Balai Kota Semantik",
    summary:
      "Gantikan pembungkus generik <div> dengan struktur semantik <main>, <article>, dan <footer>.",
    xpReward: 50,
    estimatedMinutes: 10,
    previewTheme: "dark",
    scenarioTag: "Quest 5 · Boss HTML Village",
    brief:
      "Bagian atas balai kota sudah memakai <header> dan <nav>, namun konten utama masih memakai pembungkus <div> dan halaman belum memiliki penutup. Ganti <div class=\"utama\"> menjadi <main>, ubah <div id=\"pengumuman\"> menjadi <article>, dan tambahkan <footer> di bawah halaman.",
    starterHtml: `<header class="kepala">
  <h1>Balai Kota HTML Village</h1>
  <nav aria-label="Navigasi balai kota">
    <a href="#pengumuman">Pengumuman</a> ·
    <a href="#layanan">Layanan Warga</a>
  </nav>
</header>

<div class="utama">
  <div id="pengumuman">
    <h2>Arsip Resmi Warga</h2>
    <p>Ubah pembungkus div ini menjadi elemen semantik main dan article, lalu tambahkan footer.</p>
  </div>
</div>`,
    starterCss: `.kepala, .utama, main, .kaki, footer {
  padding: 14px 16px;
  border-radius: 10px;
  border: 1px solid #374151;
}

.kepala {
  background-color: #1f2937;
}

.kepala h1 {
  margin: 0 0 6px 0;
  color: #69d391;
}

nav a {
  color: #78bceb;
  font-weight: 600;
}

.utama, main {
  margin-top: 10px;
  background-color: #111827;
}

.kaki, footer {
  margin-top: 10px;
  background-color: #1f2937;
  color: #a1aab8;
  font-size: 0.875rem;
}`,
    criteria: [
      {
        id: "q5-header-nav",
        label: "Tautan navigasi di dalam <header><nav>",
        detail: "Menu navigasi atas tetap dibungkus <header> dan <nav>.",
      },
      {
        id: "q5-main",
        label: "Konten inti menggunakan <main>",
        detail: "Gantikan <div class=\"utama\"> dengan tag <main>.",
      },
      {
        id: "q5-article",
        label: "Artikel utama memakai <article> di dalam <main>",
        detail: "Gantikan <div id=\"pengumuman\"> dengan tag <article>.",
      },
      {
        id: "q5-footer",
        label: "Penutup halaman memakai <footer>",
        detail: "Tambahkan <footer> berisi informasi ringkas balai kota.",
      },
    ],
    hints: [
      "Ubah <div class=\"utama\">...</div> menjadi <main class=\"utama\">...</main>.",
      "Ubah <div id=\"pengumuman\">...</div> menjadi <article id=\"pengumuman\">...</article>, lalu tulis <footer>Balai Kota HTML Village</footer> di akhir.",
    ],
    testCases: [
      {
        id: "q5-header-nav",
        title: "Navigasi <header> <nav> <a> aktif",
        description: "Memastikan struktur navigasi semantik di kepala halaman.",
        category: "dom",
        rule: { kind: "element_exists", selector: "header nav a" },
        failureHint: "Pertahankan tag <header>, <nav>, dan tautan <a> di bagian atas.",
      },
      {
        id: "q5-main",
        title: "Tag <main> menggantikan pembungkus <div>",
        description: "Memastikan landmark utama memakai <main>.",
        category: "dom",
        rule: { kind: "element_exists", selector: "main" },
        failureHint: "Ganti <div class=\"utama\"> menjadi <main class=\"utama\">.",
      },
      {
        id: "q5-article",
        title: "Elemen <article> berada di dalam <main>",
        description: "Memastikan pengumuman resmi dibungkus tag <article>.",
        category: "dom",
        rule: { kind: "element_exists", selector: "main article" },
        failureHint: "Ubah pembungkus di dalam <main> menjadi <article>...</article>.",
      },
      {
        id: "q5-footer",
        title: "Landmark <footer> terisi informasi penutup",
        description: "Memastikan ada <footer> dengan minimal 5 karakter.",
        category: "dom",
        rule: { kind: "text_min_length", selector: "footer", minLength: 5 },
        failureHint: "Tambahkan elemen <footer> berisi keterangan singkat di bawah <main>.",
      },
    ],
  },
] as const;
