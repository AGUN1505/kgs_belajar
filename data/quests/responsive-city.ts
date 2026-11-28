import type { QuestDefinition } from "@/types/curriculum";

const CITY_NEWS_SVG =
  "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='620' height='180' viewBox='0 0 620 180'%3E%3Crect width='620' height='180' fill='%23132238'/%3E%3Crect x='40' y='40' width='80' height='100' fill='%231F2937' stroke='%2378BCEB' stroke-width='4'/%3E%3Crect x='150' y='24' width='110' height='116' fill='%231F2937' stroke='%2369D391' stroke-width='4'/%3E%3Crect x='290' y='52' width='120' height='88' fill='%231F2937' stroke='%23A78BFA' stroke-width='4'/%3E%3Crect x='440' y='34' width='130' height='106' fill='%231F2937' stroke='%23F4C96B' stroke-width='4'/%3E%3Ctext x='310' y='162' text-anchor='middle' fill='%23F9FAFB' font-family='monospace' font-size='14'%3EBerita Responsive City%3C/text%3E%3C/svg%3E";

/**
 * 3 Coding Quest interaktif untuk Dunia 4: Responsive City.
 */
export const RESPONSIVE_CITY_QUESTS: readonly QuestDefinition[] = [
  {
    slug: "quest-responsive-unit-relatif",
    lessonSlug: "responsive-unit-relatif",
    worldSlug: "responsive-city",
    worldName: "Responsive City",
    chapterOrder: 1,
    title: "Membebaskan Kontainer Berita Kota",
    summary:
      "Perbaiki artikel berita kaku 680px agar cair dengan max-width, padding >= 16px, line-height >= 1.5, dan alt gambar.",
    xpReward: 50,
    estimatedMinutes: 9,
    previewTheme: "dark",
    scenarioTag: "Quest 15 · Unit Relatif",
    brief:
      "Kotak berita .wadah-kota dan gambar .foto-kota terkunci di lebar piksel besar sehingga meluber di ponsel 375px, padding hanya 6px, teks .isi-berita terlalu rapat (1.1), dan atribut alt foto masih kosong. Perbaiki: ganti width menjadi width: 100%; max-width: 680px;, tambah padding >= 16px, atur max-width: 100%; height: auto; pada .foto-kota, isi alt >= 5 karakter di HTML, dan ubah line-height .isi-berita >= 1.5.",
    starterHtml: `<article class="wadah-kota">
  <h1>Kereta Listrik Baru Diuji Coba</h1>
  <img class="foto-kota" alt="" src="${CITY_NEWS_SVG}" />
  <p class="isi-berita">Warga Responsive City kini dapat menjajal rute cepat ramah lingkungan yang menghubungkan seluruh distrik kota.</p>
</article>`,
    starterCss: `.wadah-kota {
  width: 680px;
  padding: 6px;
  border-radius: 12px;
  border: 1px solid #374151;
  background-color: #1f2937;
}
.foto-kota {
  width: 620px;
  display: block;
  margin: 12px 0;
  border-radius: 8px;
}
.isi-berita {
  line-height: 1.1;
  color: #e5e7eb;
}`,
    criteria: [
      {
        id: "q15-padding",
        label: "Padding .wadah-kota minimal 16px",
        detail: "Ubah padding: 6px menjadi minimal 16px (misal 1.25rem atau 20px).",
      },
      {
        id: "q15-lineheight",
        label: "Rasio line-height .isi-berita minimal 1.5",
        detail: "Naikkan line-height agar paragraf nyaman dibaca.",
      },
      {
        id: "q15-img-alt",
        label: "Atribut alt .foto-kota terisi jelas",
        detail: "Isi alt minimal 5 karakter di tag <img>.",
      },
      {
        id: "q15-mobile-375",
        label: "Bebas overflow horizontal di layar 375px",
        detail: "Pakai width: 100% dan max-width pada .wadah-kota serta .foto-kota.",
      },
    ],
    hints: [
      "Di index.html isi alt=\"Ilustrasi gedung dan jalur kota\" pada <img class=\"foto-kota\">.",
      "Di style.css ganti width: 680px menjadi width: 100%; max-width: 680px; padding: 20px;, ganti width: 620px di .foto-kota menjadi width: 100%; max-width: 100%; height: auto;, dan setel line-height: 1.6; pada .isi-berita.",
    ],
    testCases: [
      {
        id: "q15-padding",
        title: "Padding kiri .wadah-kota minimal 16px",
        description: "Memastikan jarak ruang dalam .wadah-kota minimal 16px.",
        category: "style",
        rule: {
          kind: "computed_style_min_px",
          selector: ".wadah-kota",
          property: "padding-left",
          minPx: 16,
        },
        failureHint: "Naikkan padding .wadah-kota dari 6px menjadi minimal 16px (mis. 20px).",
      },
      {
        id: "q15-lineheight",
        title: "Rasio line-height .isi-berita >= 1.5",
        description: "Memastikan keterbacaan paragraf berita dengan line-height >= 1.5.",
        category: "style",
        rule: {
          kind: "computed_style_line_height_ratio",
          selector: ".isi-berita",
          minRatio: 1.5,
        },
        failureHint: "Ubah line-height: 1.1; pada .isi-berita menjadi minimal 1.5 (mis. 1.6).",
      },
      {
        id: "q15-img-alt",
        title: "Atribut alt .foto-kota terisi >= 5 karakter",
        description: "Memastikan gambar berita memiliki alt aksesibel.",
        category: "dom",
        rule: {
          kind: "attribute_min_length",
          selector: ".foto-kota",
          attribute: "alt",
          minLength: 5,
        },
        failureHint: "Isi atribut alt=\"...\" minimal 5 huruf pada <img class=\"foto-kota\"> di index.html.",
      },
      {
        id: "q15-mobile-375",
        title: "Artikel bebas overflow di viewport 375px",
        description: "Memastikan kontainer dan foto menyesuaikan layar 375px tanpa melebar.",
        category: "responsive",
        viewportWidth: 375,
        rule: { kind: "no_horizontal_overflow" },
        failureHint:
          "Ganti width tetap pada .wadah-kota dan .foto-kota dengan width: 100%; dan max-width: ...;.",
      },
    ],
  },
  {
    slug: "quest-responsive-media-queries",
    lessonSlug: "responsive-media-queries",
    worldSlug: "responsive-city",
    worldName: "Responsive City",
    chapterOrder: 2,
    title: "Membangun Panel Adaptif Mobile-First",
    summary:
      "Terapkan pola Mobile-First pada .panel-adaptif: menumpuk column di 375px dan sejajar row di 1024px.",
    xpReward: 50,
    estimatedMinutes: 9,
    previewTheme: "dark",
    scenarioTag: "Quest 16 · Media Queries",
    brief:
      "Panel jadwal .panel-adaptif masih memakai display: block;. Ubah menjadi display: flex; flex-direction: column; gap: 14px; sebagai default (mobile-first), lalu tambahkan @media (min-width: 768px) { .panel-adaptif { flex-direction: row; } } agar di desktop tampil berdampingan.",
    starterHtml: `<section class="panel-adaptif">
  <div class="sub-panel">
    <h2>Jadwal Kereta Pagi</h2>
    <p>Pemberangkatan tiap 10 menit dari Stasiun Sentral.</p>
  </div>
  <div class="sub-panel">
    <h2>Info Rute Cepat</h2>
    <p>Terhubung langsung ke 4 distrik utama kota.</p>
  </div>
</section>`,
    starterCss: `.panel-adaptif {
  display: block;
}
.sub-panel {
  flex: 1;
  padding: 16px;
  margin-bottom: 10px;
  border-radius: 10px;
  border: 1px solid #374151;
  background-color: #1f2937;
}`,
    criteria: [
      {
        id: "q16-flex-base",
        label: ".panel-adaptif menggunakan display: flex",
        detail: "Aktifkan Flexbox pada .panel-adaptif.",
      },
      {
        id: "q16-mobile-col",
        label: "Di 375px panel bertumpuk (flex-direction: column)",
        detail: "Tulis flex-direction: column; di aturan default.",
      },
      {
        id: "q16-desktop-row",
        label: "Di 1024px panel sejajar (flex-direction: row)",
        detail: "Tambahkan @media (min-width: 768px) untuk flex-direction: row.",
      },
      {
        id: "q16-no-overflow",
        label: "Bebas overflow di 375px",
        detail: "Pastikan tidak ada scroll horizontal pada ponsel.",
      },
    ],
    hints: [
      "Ubah .panel-adaptif menjadi display: flex; flex-direction: column; gap: 14px;.",
      "Tambahkan @media (min-width: 768px) { .panel-adaptif { flex-direction: row; } } di bawahnya.",
    ],
    testCases: [
      {
        id: "q16-flex-base",
        title: ".panel-adaptif memakai Flexbox",
        description: "Memastikan .panel-adaptif tidak lagi display: block.",
        category: "style",
        rule: {
          kind: "computed_style_not",
          selector: ".panel-adaptif",
          property: "display",
          disallowedValues: ["block", "inline", "none"],
        },
        failureHint: "Ubah display: block; pada .panel-adaptif menjadi display: flex;.",
      },
      {
        id: "q16-mobile-col",
        title: "Susunan column di layar 375px",
        description: "Memastikan di layar 375px arah flex bukan row.",
        category: "responsive",
        viewportWidth: 375,
        rule: {
          kind: "computed_style_not",
          selector: ".panel-adaptif",
          property: "flex-direction",
          disallowedValues: ["row", "row-reverse"],
        },
        failureHint: "Setel flex-direction: column; sebagai aturan default .panel-adaptif.",
      },
      {
        id: "q16-desktop-row",
        title: "Susunan row di layar 1024px",
        description: "Memastikan di desktop 1024px arah flex bukan column.",
        category: "responsive",
        viewportWidth: 1024,
        rule: {
          kind: "computed_style_not",
          selector: ".panel-adaptif",
          property: "flex-direction",
          disallowedValues: ["column", "column-reverse"],
        },
        failureHint:
          "Tambahkan @media (min-width: 768px) { .panel-adaptif { flex-direction: row; } }.",
      },
      {
        id: "q16-no-overflow",
        title: "Bebas overflow pada viewport 375px",
        description: "Memastikan panel tidak meluber keluar layar 375px.",
        category: "responsive",
        viewportWidth: 375,
        rule: { kind: "no_horizontal_overflow" },
        failureHint: "Pastikan tidak ada lebar tetap yang lebih besar dari 375px.",
      },
    ],
  },
  {
    slug: "quest-responsive-navigasi-adaptif",
    lessonSlug: "responsive-navigasi-adaptif",
    worldSlug: "responsive-city",
    worldName: "Responsive City",
    chapterOrder: 3,
    title: "Merancang Navigasi & Grid Layanan Kota",
    summary:
      "Lengkapi menu layanan menjadi minimal 3 tautan dalam Flex wrapping serta Grid adaptif bebas overflow 375px.",
    xpReward: 50,
    estimatedMinutes: 10,
    previewTheme: "dark",
    scenarioTag: "Quest 17 · Navigasi & Grid Adaptif",
    brief:
      "Menu .nav-kota baru memiliki 2 tautan dan masih display: block;, sementara .grid-layanan terkunci di width: 560px; display: block;. Tambahkan tautan menu ke-3 di index.html, ubah .nav-kota menjadi display: flex; flex-wrap: wrap; gap: 10px;, serta ubah .grid-layanan menjadi width: 100%; display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 14px;.",
    starterHtml: `<header>
  <nav class="nav-kota" aria-label="Menu layanan warga">
    <a href="#surat">Surat Warga</a>
    <a href="#klinik">Klinik Kota</a>
  </nav>
</header>
<main class="grid-layanan">
  <article class="kartu-layanan">Pengurusan Dokumen</article>
  <article class="kartu-layanan">Pusat Kesehatan</article>
  <article class="kartu-layanan">Jadwal Bus Kota</article>
</main>`,
    starterCss: `.nav-kota {
  display: block;
  margin-bottom: 16px;
}
.nav-kota a {
  display: inline-block;
  padding: 8px 14px;
  border-radius: 8px;
  background-color: #1f2937;
  color: #78bceb;
  text-decoration: none;
}
.grid-layanan {
  width: 560px;
  display: block;
}
.kartu-layanan {
  padding: 16px;
  border-radius: 10px;
  border: 1px solid #374151;
  background-color: #1f2937;
}`,
    criteria: [
      {
        id: "q17-nav-links",
        label: "Minimal 3 tautan di .nav-kota",
        detail: "Tambahkan <a> ke-3 misalnya Jadwal Bus di dalam <nav class='nav-kota'>.",
      },
      {
        id: "q17-nav-flex",
        label: ".nav-kota memakai display: flex & flex-wrap",
        detail: "Ubah display .nav-kota menjadi flex dengan flex-wrap: wrap dan gap.",
      },
      {
        id: "q17-grid-display",
        label: ".grid-layanan memakai display: grid / flex",
        detail: "Ubah .grid-layanan menjadi CSS Grid dan hapus width: 560px.",
      },
      {
        id: "q17-mobile-375",
        label: "Nol overflow horizontal di 375px",
        detail: "Pastikan navigasi dan grid aman di lebar 375px.",
      },
    ],
    hints: [
      "Tambahkan <a href=\"#bus\">Transportasi</a> di dalam <nav class=\"nav-kota\"> pada index.html.",
      "Pada style.css ubah .nav-kota menjadi display: flex; flex-wrap: wrap; gap: 10px; dan ubah .grid-layanan menjadi width: 100%; display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 14px;.",
    ],
    testCases: [
      {
        id: "q17-nav-links",
        title: "Minimal 3 tautan di .nav-kota",
        description: "Memastikan .nav-kota memiliki minimal 3 link.",
        category: "dom",
        rule: { kind: "element_count", selector: ".nav-kota a", min: 3 },
        failureHint: "Tambahkan tautan <a> ke-3 di dalam <nav class=\"nav-kota\">.",
      },
      {
        id: "q17-nav-flex",
        title: ".nav-kota memakai display: flex",
        description: "Memastikan navigasi .nav-kota memakai Flexbox.",
        category: "style",
        rule: {
          kind: "computed_style_not",
          selector: ".nav-kota",
          property: "display",
          disallowedValues: ["block", "inline", "none"],
        },
        failureHint: "Ubah display: block; pada .nav-kota menjadi display: flex; flex-wrap: wrap; gap: 10px;.",
      },
      {
        id: "q17-grid-display",
        title: ".grid-layanan tidak lagi display: block",
        description: "Memastikan .grid-layanan memakai CSS Grid.",
        category: "style",
        rule: {
          kind: "computed_style_not",
          selector: ".grid-layanan",
          property: "display",
          disallowedValues: ["block", "inline", "none"],
        },
        failureHint:
          "Ubah display: block; pada .grid-layanan menjadi display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 14px;.",
      },
      {
        id: "q17-mobile-375",
        title: "Bebas overflow di layar 375px",
        description: "Memastikan lebar .grid-layanan dan .nav-kota aman pada 375px.",
        category: "responsive",
        viewportWidth: 375,
        rule: { kind: "no_horizontal_overflow" },
        failureHint: "Hapus width: 560px; di .grid-layanan dan pasang flex-wrap: wrap; di .nav-kota.",
      },
    ],
  },
];
