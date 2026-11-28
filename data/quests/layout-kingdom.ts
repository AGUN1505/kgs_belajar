import type { QuestDefinition } from "@/types/curriculum";

/**
 * 4 Coding Quest interaktif untuk Dunia 3: Layout Kingdom.
 */
export const LAYOUT_KINGDOM_QUESTS: readonly QuestDefinition[] = [
  {
    slug: "quest-layout-display-alur",
    lessonSlug: "layout-display-alur",
    worldSlug: "layout-kingdom",
    worldName: "Layout Kingdom",
    chapterOrder: 1,
    title: "Menata Baris Menu Gerbang Kerajaan",
    summary:
      "Ubah tautan navigasi di Gerbang Kerajaan dari mode inline menjadi tombol menu horizontal berjarak nyaman.",
    xpReward: 50,
    estimatedMinutes: 8,
    previewTheme: "dark",
    scenarioTag: "Quest 11 · Display & Alur",
    brief:
      "Menu nav.menu-kerajaan sudah berisi 3 tautan <a>, namun tautannya masih memakai display: inline dan padding: 0 sehingga tampak sempit dan berhimpitan. Pada aturan CSS nav.menu-kerajaan a, ubah display menjadi inline-block (atau flex item) dan beri padding minimal 8px atas-bawah serta jarak antar tombol.",
    starterHtml: `<header>
  <nav class="menu-kerajaan" aria-label="Navigasi gerbang kerajaan">
    <a href="#aula">Aula</a>
    <a href="#galeri">Galeri</a>
    <a href="#peta">Peta</a>
  </nav>
</header>
<main>
  <h1>Gerbang Layout Kingdom</h1>
  <p>Tautan navigasi di atas masih terlihat sempit karena mode inline default.</p>
</main>`,
    starterCss: `body {
  font-family: system-ui, sans-serif;
}
.menu-kerajaan {
  background-color: #1f2937;
  padding: 12px;
  border-radius: 10px;
}
nav.menu-kerajaan a {
  display: inline;
  padding: 0;
  color: #69d391;
  text-decoration: none;
  font-weight: 600;
}`,
    criteria: [
      {
        id: "q11-nav-exists",
        label: "Elemen nav.menu-kerajaan tersedia",
        detail: "Wadah navigasi utama Gerbang Kerajaan hadir di DOM.",
      },
      {
        id: "q11-link-count",
        label: "Minimal 3 tautan navigasi",
        detail: "Terdapat minimal 3 elemen <a> di dalam nav.menu-kerajaan.",
      },
      {
        id: "q11-link-display",
        label: "Tautan tidak lagi memakai display: inline",
        detail: "Ubah display pada nav.menu-kerajaan a menjadi inline-block atau block.",
      },
      {
        id: "q11-link-padding",
        label: "Padding atas tautan minimal 8px",
        detail: "Atur padding atas-bawah minimal 8px agar tombol nyaman ditekan.",
      },
    ],
    hints: [
      "Cari selector nav.menu-kerajaan a di tab style.css.",
      "Ganti display: inline; menjadi display: inline-block; lalu ubah padding menjadi padding: 10px 16px;.",
    ],
    testCases: [
      {
        id: "q11-nav-exists",
        title: "Elemen nav.menu-kerajaan ditemukan",
        description: "Memastikan pembungkus navigasi nav.menu-kerajaan tersedia.",
        category: "dom",
        rule: { kind: "element_exists", selector: "nav.menu-kerajaan" },
        failureHint: "Pertahankan elemen <nav class='menu-kerajaan'> di index.html.",
      },
      {
        id: "q11-link-count",
        title: "Minimal 3 item tautan menu",
        description: "Memastikan terdapat minimal 3 tag <a> di dalam nav.menu-kerajaan.",
        category: "dom",
        rule: { kind: "element_count", selector: "nav.menu-kerajaan a", min: 3 },
        failureHint: "Pertahankan minimal 3 elemen <a> di dalam <nav class='menu-kerajaan'>.",
      },
      {
        id: "q11-link-display",
        title: "Display tautan bukan inline polos",
        description: "Memastikan nav.menu-kerajaan a memakai inline-block atau block.",
        category: "style",
        rule: {
          kind: "computed_style_not",
          selector: "nav.menu-kerajaan a",
          property: "display",
          disallowedValues: ["inline", "none"],
        },
        failureHint:
          "Ubah display: inline; pada selector nav.menu-kerajaan a menjadi display: inline-block;.",
      },
      {
        id: "q11-link-padding",
        title: "Padding atas tautan minimal 8px",
        description: "Memastikan area tekan vertikal link menu minimal 8px.",
        category: "style",
        rule: {
          kind: "computed_style_min_px",
          selector: "nav.menu-kerajaan a",
          property: "padding-top",
          minPx: 8,
        },
        failureHint:
          "Ubah padding: 0; pada nav.menu-kerajaan a menjadi misalnya padding: 10px 16px;.",
      },
    ],
  },
  {
    slug: "quest-layout-flexbox-dasar",
    lessonSlug: "layout-flexbox-dasar",
    worldSlug: "layout-kingdom",
    worldName: "Layout Kingdom",
    chapterOrder: 2,
    title: "Menyejajarkan Bilah Status Kerajaan",
    summary:
      "Aktifkan Flexbox pada .baris-flex lengkap dengan gap >= 12px, align-items: center, dan flex-wrap: wrap.",
    xpReward: 50,
    estimatedMinutes: 8,
    previewTheme: "dark",
    scenarioTag: "Quest 12 · Flexbox Dasar",
    brief:
      "Bilah status .baris-flex saat ini masih memakai display: block sehingga itemnya bertumpuk kaku. Ubah .baris-flex menjadi Flex Container (display: flex; flex-wrap: wrap;), tambahkan gap minimal 12px, dan sejajarkan item secara vertikal dengan align-items: center; tanpa memicu overflow di layar 375px.",
    starterHtml: `<section class="baris-flex" aria-label="Status pahlawan">
  <span class="badge-peran">Arsitek Kerajaan</span>
  <span class="info-xp">XP: 450</span>
  <span class="info-misi">Misi Aktif: 2</span>
</section>`,
    starterCss: `.baris-flex {
  display: block;
  padding: 16px;
  border-radius: 12px;
  border: 1px solid #374151;
  background-color: #1f2937;
}
.badge-peran {
  padding: 6px 12px;
  border-radius: 999px;
  background-color: #69d391;
  color: #0b1f14;
  font-weight: 700;
}
.info-xp,
.info-misi {
  color: #f9fafb;
  font-weight: 600;
}`,
    criteria: [
      {
        id: "q12-flex-display",
        label: "Aktifkan display: flex pada .baris-flex",
        detail: "Container memakai tata letak Flexbox.",
      },
      {
        id: "q12-flex-gap",
        label: "Jarak antar item (gap) minimal 12px",
        detail: "Gunakan properti gap >= 12px (misal 16px).",
      },
      {
        id: "q12-flex-align",
        label: "Perataan sumbu silang align-items aktif",
        detail: "Atur align-items: center agar teks dan badge sejajar rapi.",
      },
      {
        id: "q12-mobile-375",
        label: "Bebas overflow di layar 375px",
        detail: "Tambahkan flex-wrap: wrap agar aman pada layar sempit.",
      },
    ],
    hints: [
      "Di dalam .baris-flex { ... }, ubah display: block; menjadi display: flex; flex-wrap: wrap;.",
      "Tambahkan gap: 14px; dan align-items: center; di dalam .baris-flex.",
    ],
    testCases: [
      {
        id: "q12-flex-display",
        title: ".baris-flex memakai display: flex",
        description: "Memastikan .baris-flex aktif menggunakan Flexbox.",
        category: "style",
        rule: {
          kind: "computed_style_not",
          selector: ".baris-flex",
          property: "display",
          disallowedValues: ["block", "inline", "inline-block", "none"],
        },
        failureHint: "Ubah display: block; pada .baris-flex menjadi display: flex;.",
      },
      {
        id: "q12-flex-gap",
        title: "Celah antar item .baris-flex minimal 12px",
        description: "Memastikan properti column-gap/gap minimal 12px.",
        category: "style",
        rule: {
          kind: "computed_style_min_px",
          selector: ".baris-flex",
          property: "column-gap",
          minPx: 12,
        },
        failureHint: "Tambahkan gap: 14px; (minimal 12px) pada selector .baris-flex.",
      },
      {
        id: "q12-flex-align",
        title: "align-items tidak dibiarkan normal/stretch",
        description: "Memastikan align-items diatur seperti center.",
        category: "style",
        rule: {
          kind: "computed_style_not",
          selector: ".baris-flex",
          property: "align-items",
          disallowedValues: ["normal", "stretch"],
        },
        failureHint: "Tambahkan align-items: center; di dalam .baris-flex.",
      },
      {
        id: "q12-mobile-375",
        title: "Aman tanpa overflow di layar 375px",
        description: "Memastikan baris flex membungkus rapi pada lebar 375px.",
        category: "responsive",
        viewportWidth: 375,
        rule: { kind: "no_horizontal_overflow" },
        failureHint: "Tambahkan flex-wrap: wrap; pada .baris-flex agar turun baris di 375px.",
      },
    ],
  },
  {
    slug: "quest-layout-css-grid",
    lessonSlug: "layout-css-grid",
    worldSlug: "layout-kingdom",
    worldName: "Layout Kingdom",
    chapterOrder: 3,
    title: "Membangun Galeri 4 Menara Kerajaan",
    summary:
      "Ubah galeri .galeri-grid dari daftar bertumpuk menjadi CSS Grid adaptif untuk 4 kartu menara.",
    xpReward: 50,
    estimatedMinutes: 8,
    previewTheme: "dark",
    scenarioTag: "Quest 13 · CSS Grid",
    brief:
      "Galeri .galeri-grid menampung 4 kartu .kartu-menara, namun masih bertumpuk satu kolom (display: block). Ubah .galeri-grid menjadi display: grid;, atur grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));, dan berikan gap minimal 12px tanpa menyebabkan horizontal overflow di 375px.",
    starterHtml: `<main>
  <h1>Galeri 4 Menara Kerajaan</h1>
  <div class="galeri-grid">
    <article class="kartu-menara">Menara Utara</article>
    <article class="kartu-menara">Menara Timur</article>
    <article class="kartu-menara">Menara Selatan</article>
    <article class="kartu-menara">Menara Barat</article>
  </div>
</main>`,
    starterCss: `.galeri-grid {
  display: block;
}
.kartu-menara {
  padding: 16px;
  margin-bottom: 10px;
  border-radius: 10px;
  border: 1px solid #374151;
  background-color: #1f2937;
  color: #f9fafb;
}`,
    criteria: [
      {
        id: "q13-card-count",
        label: "Tersedia 4 kartu .kartu-menara",
        detail: "Minimal 4 artikel kartu hadir di dalam .galeri-grid.",
      },
      {
        id: "q13-grid-display",
        label: ".galeri-grid menggunakan display: grid",
        detail: "Ubah display kontainer galeri menjadi grid.",
      },
      {
        id: "q13-grid-gap",
        label: "Jarak antar kolom grid minimal 12px",
        detail: "Tambahkan gap minimal 12px agar antar kartu lega.",
      },
      {
        id: "q13-mobile-375",
        label: "Bebas overflow horizontal di 375px",
        detail: "Gunakan minmax sekitar 150px–220px agar muat di ponsel.",
      },
    ],
    hints: [
      "Pada .galeri-grid, ganti display: block; menjadi display: grid;.",
      "Tambahkan grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); dan gap: 16px;.",
    ],
    testCases: [
      {
        id: "q13-card-count",
        title: "Minimal 4 kartu .kartu-menara",
        description: "Memastikan minimal 4 elemen .kartu-menara berada di .galeri-grid.",
        category: "dom",
        rule: { kind: "element_count", selector: ".galeri-grid .kartu-menara", min: 4 },
        failureHint: "Pertahankan minimal 4 kartu .kartu-menara di dalam .galeri-grid.",
      },
      {
        id: "q13-grid-display",
        title: ".galeri-grid aktif memakai display: grid",
        description: "Memastikan .galeri-grid menggunakan Grid (bukan block/flex).",
        category: "style",
        rule: {
          kind: "computed_style_not",
          selector: ".galeri-grid",
          property: "display",
          disallowedValues: ["block", "inline", "flex", "none"],
        },
        failureHint: "Ubah display: block; pada .galeri-grid menjadi display: grid;.",
      },
      {
        id: "q13-grid-gap",
        title: "Jarak antar kolom grid minimal 12px",
        description: "Memastikan gap kolom Grid minimal 12px.",
        category: "style",
        rule: {
          kind: "computed_style_min_px",
          selector: ".galeri-grid",
          property: "column-gap",
          minPx: 12,
        },
        failureHint: "Tambahkan gap: 16px; (minimal 12px) pada .galeri-grid.",
      },
      {
        id: "q13-mobile-375",
        title: "Kisi aman di layar ponsel 375px",
        description: "Memastikan lebar kisi tidak menyebabkan horizontal overflow pada 375px.",
        category: "responsive",
        viewportWidth: 375,
        rule: { kind: "no_horizontal_overflow" },
        failureHint:
          "Gunakan grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); agar aman pada lebar 375px.",
      },
    ],
  },
  {
    slug: "quest-layout-positioning",
    lessonSlug: "layout-positioning",
    worldSlug: "layout-kingdom",
    worldName: "Layout Kingdom",
    chapterOrder: 4,
    title: "Menempatkan Lencana & Bilah Sticky",
    summary:
      "Gunakan position: relative, absolute, sticky, dan z-index untuk menempatkan bilah dan lencana pojok.",
    xpReward: 50,
    estimatedMinutes: 9,
    previewTheme: "dark",
    scenarioTag: "Quest 14 · CSS Positioning",
    brief:
      "Atur .bilah-atas menjadi position: sticky; top: 0; agar menempel di atas saat digulir. Jadikan .kartu-pameran berstatus position: relative; sebagai jangkar, lalu posisikan .lencana-baru secara absolute (top: 12px; right: 12px;) dengan z-index minimal 2.",
    starterHtml: `<header class="bilah-atas">Pengumuman Menara Pengawas</header>
<main>
  <article class="kartu-pameran">
    <span class="lencana-baru">BARU</span>
    <h2>Pameran Peta Nusantara</h2>
    <p>Kunjungi balai utama untuk melihat karya tata letak terbaru para pelajar.</p>
  </article>
</main>`,
    starterCss: `.bilah-atas {
  position: static;
  padding: 12px 16px;
  border-radius: 10px;
  background-color: #1f2937;
  color: #78bceb;
  font-weight: 700;
}
.kartu-pameran {
  position: static;
  margin-top: 14px;
  padding: 20px;
  border-radius: 12px;
  border: 1px solid #374151;
  background-color: #111827;
}
.lencana-baru {
  position: static;
  padding: 4px 10px;
  border-radius: 999px;
  background-color: #f4c96b;
  color: #1f1605;
  font-size: 12px;
  font-weight: 700;
}`,
    criteria: [
      {
        id: "q14-sticky-bar",
        label: ".bilah-atas tidak static (pakai sticky/fixed)",
        detail: "Ubah .bilah-atas memakai position: sticky; top: 0;.",
      },
      {
        id: "q14-card-anchor",
        label: ".kartu-pameran menjadi jangkar non-static",
        detail: "Beri position: relative pada .kartu-pameran.",
      },
      {
        id: "q14-badge-absolute",
        label: ".lencana-baru melayang dengan position: absolute",
        detail: "Ubah .lencana-baru ke position: absolute; top: 12px; right: 12px;.",
      },
      {
        id: "q14-badge-zindex",
        label: ".lencana-baru memiliki z-index >= 2",
        detail: "Atur urutan lapisan z-index minimal 2.",
      },
    ],
    hints: [
      "Pada .bilah-atas, ganti position: static; menjadi position: sticky; top: 0; z-index: 10;.",
      "Pada .kartu-pameran setel position: relative;, dan pada .lencana-baru setel position: absolute; top: 12px; right: 12px; z-index: 2;.",
    ],
    testCases: [
      {
        id: "q14-sticky-bar",
        title: ".bilah-atas memakai position non-static (sticky)",
        description: "Memastikan .bilah-atas bukan position: static.",
        category: "style",
        rule: {
          kind: "computed_style_not",
          selector: ".bilah-atas",
          property: "position",
          disallowedValues: ["static"],
        },
        failureHint: "Ubah position: static; pada .bilah-atas menjadi position: sticky; top: 0;.",
      },
      {
        id: "q14-card-anchor",
        title: ".kartu-pameran menjadi jangkar (relative)",
        description: "Memastikan .kartu-pameran memakai position non-static.",
        category: "style",
        rule: {
          kind: "computed_style_not",
          selector: ".kartu-pameran",
          property: "position",
          disallowedValues: ["static"],
        },
        failureHint: "Ubah position: static; pada .kartu-pameran menjadi position: relative;.",
      },
      {
        id: "q14-badge-absolute",
        title: ".lencana-baru diposisikan absolute/fixed",
        description: "Memastikan .lencana-baru memakai position: absolute.",
        category: "style",
        rule: {
          kind: "computed_style_not",
          selector: ".lencana-baru",
          property: "position",
          disallowedValues: ["static", "relative"],
        },
        failureHint:
          "Ubah position: static; pada .lencana-baru menjadi position: absolute; top: 12px; right: 12px;.",
      },
      {
        id: "q14-badge-zindex",
        title: "Urutan lapis .lencana-baru z-index >= 2",
        description: "Memastikan .lencana-baru memiliki z-index minimal 2.",
        category: "style",
        rule: {
          kind: "computed_style_min_number",
          selector: ".lencana-baru",
          property: "z-index",
          minNumber: 2,
        },
        failureHint: "Tambahkan z-index: 2; (atau lebih besar) pada .lencana-baru.",
      },
    ],
  },
];
