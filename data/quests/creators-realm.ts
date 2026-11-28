import type { QuestDefinition } from "@/types/curriculum";

const PORTFOLIO_CARD_SVG =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='360' height='150' viewBox='0 0 360 150'%3E%3Crect width='360' height='150' fill='%23132238'/%3E%3Crect x='22' y='22' width='316' height='106' rx='10' fill='%231F2937' stroke='%2369D391' stroke-width='3'/%3E%3Ctext x='180' y='80' text-anchor='middle' fill='%23F9FAFB' font-family='monospace' font-size='14'%3EMini Website Kreator%3C/text%3E%3C/svg%3E";

/**
 * 3 Coding Quest interaktif untuk Dunia 5: Creator's Realm.
 */
export const CREATORS_REALM_QUESTS: readonly QuestDefinition[] = [
  {
    slug: "quest-creator-wireframe-semantik",
    lessonSlug: "creator-wireframe-semantik",
    worldSlug: "creators-realm",
    worldName: "Creator's Realm",
    chapterOrder: 1,
    title: "Merakit Kerangka Portofolio Kreator",
    summary:
      "Lengkapi kerangka portofolio dengan 3 tautan navigasi, 2 <section> bertajuk <h2>, serta <footer> informatif.",
    xpReward: 50,
    estimatedMinutes: 9,
    previewTheme: "dark",
    scenarioTag: "Quest 18 · Proyek Mini Part 1",
    brief:
      "Kerangka portofolio belum lengkap: <nav> baru memiliki 1 link, <main> baru memiliki 1 <section>, dan belum ada <footer>. Lengkapi index.html agar <header><nav> berisi minimal 3 <a>, <main> memuat minimal 2 <section> lengkap dengan <h2> (>= 4 karakter), dan tambahkan <footer> berisi teks hak cipta/identitas (>= 8 karakter).",
    starterHtml: `<header>
  <nav aria-label="Navigasi portofolio">
    <a href="#tentang">Tentang</a>
  </nav>
</header>

<main>
  <h1>Portofolio Web Nadia</h1>
  <section id="tentang">
    <h2>Tentang Saya</h2>
    <p>Pengembang web pemula yang antusias belajar HTML semantik dan tata letak CSS.</p>
  </section>
  <!-- Tambahkan <section id="karya"> kedua lengkap dengan <h2> serta <footer> di bawah -->
</main>`,
    starterCss: `header nav {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
}
header nav a {
  color: #78bceb;
  text-decoration: none;
  font-weight: 600;
}
main section {
  margin-top: 14px;
  padding: 16px;
  border-radius: 10px;
  border: 1px solid #374151;
  background-color: #1f2937;
}
footer {
  margin-top: 18px;
  color: #a1aab8;
  font-size: 13px;
}`,
    criteria: [
      {
        id: "q18-nav-links",
        label: "Minimal 3 tautan di dalam <header><nav>",
        detail: "Tambahkan tautan #karya dan #kontak di dalam navigasi.",
      },
      {
        id: "q18-h1",
        label: "Judul utama <h1> di dalam <main> (>= 6 karakter)",
        detail: "Pertahankan tag <h1> berisi judul portofolio.",
      },
      {
        id: "q18-sections",
        label: "Minimal 2 <section> bertajuk <h2> di <main>",
        detail: "Tambahkan <section> ke-2 berisi heading <h2> yang jelas.",
      },
      {
        id: "q18-footer",
        label: "Penutup <footer> terisi (>= 8 karakter)",
        detail: "Tambahkan tag <footer> di akhir halaman.",
      },
    ],
    hints: [
      "Tambahkan <a href=\"#karya\">Karya</a> dan <a href=\"#kontak\">Kontak</a> di dalam <header><nav>.",
      "Tambahkan <section id=\"karya\"><h2>Daftar Karya</h2><p>Proyek mini web HTML & CSS.</p></section> di dalam <main>, lalu <footer><p>© 2026 Portofolio Nadia</p></footer> di bawah </main>.",
    ],
    testCases: [
      {
        id: "q18-nav-links",
        title: "Minimal 3 tautan di header nav",
        description: "Memastikan terdapat minimal 3 elemen <a> di dalam <header><nav>.",
        category: "dom",
        rule: { kind: "element_count", selector: "header nav a", min: 3 },
        failureHint: "Tambahkan hingga ada minimal 3 tag <a> di dalam <header><nav>.",
      },
      {
        id: "q18-h1",
        title: "Judul utama <h1> terisi jelas",
        description: "Memastikan <h1> dalam <main> memiliki minimal 6 karakter.",
        category: "dom",
        rule: { kind: "text_min_length", selector: "main h1", minLength: 6 },
        failureHint: "Pertahankan tag <h1> minimal 6 huruf di dalam <main>.",
      },
      {
        id: "q18-sections",
        title: "Minimal 2 <section> di dalam <main>",
        description: "Memastikan portofolio dibagi ke dalam minimal 2 bagian <section>.",
        category: "dom",
        rule: { kind: "element_count", selector: "main section", min: 2 },
        failureHint: "Tambahkan <section> ke-2 (mis. Daftar Karya) di dalam <main>.",
      },
      {
        id: "q18-section-h2",
        title: "Setiap bagian memiliki subjudul <h2>",
        description: "Memastikan heading <h2> di dalam <main> <section> terisi teks.",
        category: "dom",
        rule: { kind: "text_min_length", selector: "main section h2", minLength: 4 },
        failureHint: "Pastikan setiap <section> memuat tag <h2> minimal 4 karakter.",
      },
      {
        id: "q18-footer",
        title: "Elemen <footer> tersedia dan terisi",
        description: "Memastikan tag <footer> memiliki minimal 8 karakter teks.",
        category: "dom",
        rule: { kind: "text_min_length", selector: "footer", minLength: 8 },
        failureHint: "Tambahkan tag <footer> berisi informasi hak cipta/kreator (>= 8 karakter).",
      },
    ],
  },
  {
    slug: "quest-creator-desain-tema-css",
    lessonSlug: "creator-desain-tema-css",
    worldSlug: "creators-realm",
    worldName: "Creator's Realm",
    chapterOrder: 2,
    title: "Menata Tema & Katalog Karya Kreator",
    summary:
      "Perkuat hierarki judul, warna aksen .sorotan, serta ubah .daftar-proyek menjadi Grid/Flex dengan padding kartu >= 16px.",
    xpReward: 50,
    estimatedMinutes: 10,
    previewTheme: "dark",
    scenarioTag: "Quest 19 · Proyek Mini Part 2",
    brief:
      "Desain portofolio masih tampak datar: ukuran h1 hanya 18px, label .sorotan warnanya sama persis dengan paragraf biasa, .daftar-proyek masih display: block;, dan padding .kartu-proyek baru 6px. Naikkan font-size h1 >= 26px, beri warna aksen berbeda pada .sorotan, ubah .daftar-proyek ke display: grid atau flex dengan gap >= 12px, dan naikkan padding .kartu-proyek >= 16px.",
    starterHtml: `<main>
  <h1>Karya Pilihan Raka</h1>
  <p class="sorotan">Pengembang Front-End Pemula</p>
  <p>Merancang halaman web ringan dengan struktur semantik dan kontras tinggi.</p>
  <section class="daftar-proyek">
    <article class="kartu-proyek">
      <h2>Gerbang HTML Village</h2>
      <p>Papan pengumuman semantik bertema gelap.</p>
    </article>
    <article class="kartu-proyek">
      <h2>Galeri Menara Grid</h2>
      <p>Kisi empat kartu responsif dengan CSS Grid.</p>
    </article>
  </section>
</main>`,
    starterCss: `h1 {
  font-size: 18px;
  color: #f9fafb;
  margin: 0 0 8px 0;
}
.sorotan {
  color: #e5e7eb;
  font-weight: 700;
  margin: 0 0 8px 0;
}
main p {
  color: #e5e7eb;
  line-height: 1.6;
}
.daftar-proyek {
  display: block;
  margin-top: 14px;
}
.kartu-proyek {
  padding: 6px;
  margin-bottom: 10px;
  border-radius: 12px;
  border: 1px solid #374151;
  background-color: #1f2937;
}`,
    criteria: [
      {
        id: "q19-h1-size",
        label: "Ukuran font h1 minimal 26px",
        detail: "Ciptakan titik fokus visual jelas pada judul utama.",
      },
      {
        id: "q19-accent-color",
        label: "Warna .sorotan berbeda kontras dari main p",
        detail: "Gunakan warna aksen seperti #69D391 pada .sorotan.",
      },
      {
        id: "q19-grid",
        label: ".daftar-proyek memakai Grid atau Flex",
        detail: "Ubah display: block pada .daftar-proyek menjadi grid/flex dengan gap.",
      },
      {
        id: "q19-card-pad",
        label: "Padding .kartu-proyek minimal 16px",
        detail: "Naikkan padding atas-bawah kartu agar konten lega.",
      },
    ],
    hints: [
      "Naikkan font-size pada h1 menjadi 28px, dan ubah color pada .sorotan menjadi #69d391.",
      "Ubah .daftar-proyek menjadi display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 16px; serta ubah padding .kartu-proyek menjadi 18px.",
    ],
    testCases: [
      {
        id: "q19-h1-size",
        title: "Ukuran judul utama h1 minimal 26px",
        description: "Memastikan font-size h1 >= 26px.",
        category: "style",
        rule: {
          kind: "computed_style_min_px",
          selector: "h1",
          property: "font-size",
          minPx: 26,
        },
        failureHint: "Naikkan font-size: 18px; pada h1 menjadi minimal 26px (mis. 28px).",
      },
      {
        id: "q19-accent-color",
        title: "Warna .sorotan berbeda dengan paragraf biasa",
        description: "Memastikan .sorotan memakai warna aksen yang kontras dari main p.",
        category: "style",
        rule: {
          kind: "computed_style_differs",
          selector: ".sorotan",
          compareSelector: "main p",
          property: "color",
        },
        failureHint: "Ubah color pada .sorotan menjadi warna aksen seperti #69d391 (jangan sama dengan main p).",
      },
      {
        id: "q19-grid",
        title: ".daftar-proyek aktif memakai Grid/Flex",
        description: "Memastikan .daftar-proyek tidak lagi memakai display: block.",
        category: "style",
        rule: {
          kind: "computed_style_not",
          selector: ".daftar-proyek",
          property: "display",
          disallowedValues: ["block", "inline", "none"],
        },
        failureHint:
          "Ubah display: block; pada .daftar-proyek menjadi display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 16px;.",
      },
      {
        id: "q19-card-pad",
        title: "Padding .kartu-proyek minimal 16px",
        description: "Memastikan padding-top pada .kartu-proyek >= 16px.",
        category: "style",
        rule: {
          kind: "computed_style_min_px",
          selector: ".kartu-proyek",
          property: "padding-top",
          minPx: 16,
        },
        failureHint: "Ubah padding: 6px; pada .kartu-proyek menjadi minimal 16px (mis. 18px).",
      },
    ],
  },
  {
    slug: "quest-creator-audit-responsivitas",
    lessonSlug: "creator-audit-responsivitas",
    worldSlug: "creators-realm",
    worldName: "Creator's Realm",
    chapterOrder: 3,
    title: "Audit Akhir Mini Website Kreator",
    summary:
      "Loloskan audit final: lengkapi alt gambar >= 8 karakter, line-height >= 1.5, galeri Grid 1024px, dan bebas overflow 375px.",
    xpReward: 50,
    estimatedMinutes: 10,
    previewTheme: "dark",
    scenarioTag: "Quest 20 · Boss Final Rilis",
    brief:
      "Tantangan puncak Creator's Realm! Halaman final .kontainer-akhir masih terkunci width: 760px;, gambar .gambar-karya belum memiliki atribut alt yang jelas, teks .ringkasan-karya terlalu rapat (1.15), dan .galeri-karya masih display: block;. Perbaiki seluruhnya agar lulus audit semantik, aksesibilitas, desktop 1024px, dan ponsel 375px!",
    starterHtml: `<main class="kontainer-akhir">
  <h1>Galeri Proyek Akhir</h1>
  <div class="galeri-karya">
    <article class="kartu-karya">
      <img class="gambar-karya" alt="" src="${PORTFOLIO_CARD_SVG}" />
      <h2>Mini Website Portofolio</h2>
      <p class="ringkasan-karya">Halaman profil kreator berbasis HTML semantik, Grid, dan desain mobile-first.</p>
    </article>
    <article class="kartu-karya">
      <img class="gambar-karya" alt="" src="${PORTFOLIO_CARD_SVG}" />
      <h2>Portal Berita Responsif</h2>
      <p class="ringkasan-karya">Tata letak adaptif yang nyaman dibaca baik di layar lebar maupun ponsel.</p>
    </article>
  </div>
</main>`,
    starterCss: `.kontainer-akhir {
  width: 760px;
}
.galeri-karya {
  display: block;
}
.kartu-karya {
  padding: 18px;
  border-radius: 12px;
  border: 1px solid #374151;
  background-color: #1f2937;
}
.gambar-karya {
  display: block;
  width: 360px;
  border-radius: 8px;
}
.ringkasan-karya {
  line-height: 1.15;
  color: #e5e7eb;
}`,
    criteria: [
      {
        id: "q20-article-exists",
        label: "Artikel semantik article.kartu-karya hadir",
        detail: "Pertahankan tag <article class='kartu-karya'> di dalam <main>.",
      },
      {
        id: "q20-img-alt",
        label: "Seluruh .gambar-karya punya alt >= 8 karakter",
        detail: "Isi atribut alt yang menjelaskan tiap pratinjau karya di index.html.",
      },
      {
        id: "q20-lineheight",
        label: "Rasio line-height .ringkasan-karya >= 1.5",
        detail: "Naikkan line-height agar ringkasan nyaman dibaca.",
      },
      {
        id: "q20-grid-1024",
        label: "Galeri aktif Grid/Flex di viewport 1024px",
        detail: "Ubah .galeri-karya menjadi display: grid atau flex.",
      },
      {
        id: "q20-mobile-375",
        label: "Lulus audit bebas overflow di layar 375px",
        detail: "Ganti width tetap dengan width: 100%; max-width: ...; pada wadah dan gambar.",
      },
    ],
    hints: [
      "Di index.html isi kedua atribut alt=\"...\" pada .gambar-karya dengan minimal 8 huruf deskriptif.",
      "Di style.css ganti .kontainer-akhir width menjadi width: 100%; max-width: 860px; margin: 0 auto;, ubah .galeri-karya menjadi display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px;, ubah .gambar-karya menjadi width: 100%; max-width: 100%; height: auto;, dan atur line-height: 1.6; pada .ringkasan-karya.",
    ],
    testCases: [
      {
        id: "q20-article-exists",
        title: "Elemen semantik main article.kartu-karya",
        description: "Memastikan setiap karya dibungkus dalam <article class='kartu-karya'>.",
        category: "dom",
        rule: { kind: "element_exists", selector: "main article.kartu-karya" },
        failureHint: "Pertahankan tag <article class='kartu-karya'> di dalam <main>.",
      },
      {
        id: "q20-img-alt",
        title: "Atribut alt .gambar-karya >= 8 karakter",
        description: "Memastikan semua gambar karya memiliki teks alternatif aksesibel.",
        category: "dom",
        rule: {
          kind: "attribute_min_length",
          selector: ".gambar-karya",
          attribute: "alt",
          minLength: 8,
        },
        failureHint: "Isi setiap atribut alt=\"...\" pada .gambar-karya minimal 8 karakter.",
      },
      {
        id: "q20-lineheight",
        title: "Rasio line-height .ringkasan-karya >= 1.5",
        description: "Memastikan ringkasan karya memiliki line-height >= 1.5.",
        category: "style",
        rule: {
          kind: "computed_style_line_height_ratio",
          selector: ".ringkasan-karya",
          minRatio: 1.5,
        },
        failureHint: "Ubah line-height: 1.15; pada .ringkasan-karya menjadi minimal 1.5 (mis. 1.6).",
      },
      {
        id: "q20-grid-1024",
        title: "Galeri Grid/Flex aktif pada 1024px",
        description: "Memastikan .galeri-karya menggunakan Grid/Flex pada desktop 1024px.",
        category: "responsive",
        viewportWidth: 1024,
        rule: {
          kind: "computed_style_not",
          selector: ".galeri-karya",
          property: "display",
          disallowedValues: ["block", "inline", "none"],
        },
        failureHint:
          "Ubah display: block; pada .galeri-karya menjadi display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px;.",
      },
      {
        id: "q20-mobile-375",
        title: "Nol horizontal overflow di viewport 375px",
        description: "Memastikan seluruh portofolio pas di layar 375px.",
        category: "responsive",
        viewportWidth: 375,
        rule: { kind: "no_horizontal_overflow" },
        failureHint:
          "Ganti width tetap .kontainer-akhir dan .gambar-karya dengan width: 100% dan max-width.",
      },
    ],
  },
];
