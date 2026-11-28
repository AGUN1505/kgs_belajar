import type { QuestDefinition } from "@/types/curriculum";

export const CSS_WORKSHOP_QUESTS: readonly QuestDefinition[] = [
  {
    slug: "quest-css-menghubungkan-css",
    lessonSlug: "css-menghubungkan-css",
    worldSlug: "css-workshop",
    worldName: "CSS Workshop",
    chapterOrder: 1,
    title: "Menyalakan Bengkel Gaya CSS",
    summary:
      "Lengkapi aturan CSS pada file style.css agar kartu bengkel memiliki padding, warna latar, dan warna judul kontras.",
    xpReward: 50,
    estimatedMinutes: 8,
    previewTheme: "dark",
    scenarioTag: "Quest 1 · Gerbang Bengkel",
    brief:
      "Papan bengkel baru memiliki garis tepi (border), namun teks menempel di pinggir dan warnanya masih bawaan dokumen. Edit style.css: beri padding minimal 12px serta background-color pada .papan-bengkel, lalu beri warna khusus (selain putih polos) pada .papan-bengkel h1.",
    starterHtml: `<section class="papan-bengkel">
  <h1>Bengkel Gaya CSS Workshop</h1>
  <p>HTML membangun kerangka dinding, sedangkan CSS menyalakan warna dan tata ruangnya.</p>
</section>`,
    starterCss: `.papan-bengkel {
  border-radius: 12px;
  border: 2px solid #78bceb;
  /* Tambahkan padding (>= 12px) dan background-color di sini */
}

.papan-bengkel h1 {
  margin-top: 0;
  /* Ubah warna judul h1 agar kontras dengan aksen biru atau hijau */
}`,
    criteria: [
      {
        id: "q6-border",
        label: "Garis tepi kartu aktif (>= 1px)",
        detail: "Kartu .papan-bengkel tetap memiliki border terlihat.",
      },
      {
        id: "q6-padding",
        label: "Padding kartu minimal 12px",
        detail: "Beri ruang dalam pada .papan-bengkel agar teks tidak menempel border.",
      },
      {
        id: "q6-background",
        label: "Warna latar .papan-bengkel terpasang",
        detail: "Gunakan background-color solid (mis. #1f2937).",
      },
      {
        id: "q6-h1-color",
        label: "Warna judul <h1> dikustomisasi",
        detail: "Atur property color pada .papan-bengkel h1 (mis. #78bceb).",
      },
    ],
    hints: [
      "Di dalam blok .papan-bengkel { ... }, tambahkan: padding: 20px; background-color: #1f2937;",
      "Di dalam .papan-bengkel h1 { ... }, tambahkan: color: #78bceb;",
    ],
    testCases: [
      {
        id: "q6-border",
        title: "Border .papan-bengkel aktif",
        description: "Memeriksa computed border-top-width minimal 1px.",
        category: "style",
        rule: {
          kind: "computed_style_min_px",
          selector: ".papan-bengkel",
          property: "border-top-width",
          minPx: 1,
        },
        failureHint: "Pertahankan aturan border: 2px solid #78bceb pada .papan-bengkel.",
      },
      {
        id: "q6-padding",
        title: "Padding .papan-bengkel minimal 12px",
        description: "Memeriksa computed padding-top pada .papan-bengkel.",
        category: "style",
        rule: {
          kind: "computed_style_min_px",
          selector: ".papan-bengkel",
          property: "padding-top",
          minPx: 12,
        },
        failureHint: "Tambahkan padding: 20px; di dalam selector .papan-bengkel.",
      },
      {
        id: "q6-background",
        title: "Background .papan-bengkel bukan transparan",
        description: "Memeriksa computed background-color pada .papan-bengkel.",
        category: "style",
        rule: {
          kind: "computed_style_not",
          selector: ".papan-bengkel",
          property: "background-color",
          disallowedValues: ["rgba(0, 0, 0, 0)", "rgba(0,0,0,0)", "transparent"],
        },
        failureHint: "Tambahkan background-color: #1f2937; pada .papan-bengkel.",
      },
      {
        id: "q6-h1-color",
        title: "Warna judul .papan-bengkel h1 dikustomisasi",
        description: "Memastikan <h1> tidak memakai warna bawaan dokumen.",
        category: "style",
        rule: {
          kind: "computed_style_not",
          selector: ".papan-bengkel h1",
          property: "color",
          disallowedValues: ["rgb(249, 250, 251)", "rgb(249,250,251)"],
        },
        failureHint: "Tambahkan color: #78bceb; (atau warna aksen lain) di .papan-bengkel h1.",
      },
    ],
  },
  {
    slug: "quest-css-selector-dasar",
    lessonSlug: "css-selector-dasar",
    worldSlug: "css-workshop",
    worldName: "CSS Workshop",
    chapterOrder: 2,
    title: "Menargetkan Elemen dengan Presisi",
    summary:
      "Gunakan selector ID #alat-utama untuk menyorot item utama tanpa mengubah gaya .alat lainnya.",
    xpReward: 50,
    estimatedMinutes: 9,
    previewTheme: "dark",
    scenarioTag: "Quest 2 · Rak Perkakas",
    brief:
      "Semua item sudah memiliki gaya umum melalui class .alat, tetapi perkakas kunci dengan id=\"alat-utama\" belum disorot. Tambahkan aturan #alat-utama di style.css dengan warna teks berbeda dari item .alat lainnya serta font-weight minimal 600.",
    starterHtml: `<div class="rak">
  <h1>Rak Perkakas Selector</h1>
  <p class="alat">Kuas Selector Elemen (tag)</p>
  <p class="alat" id="alat-utama">Kunci Presisi Class &amp; ID</p>
  <p class="alat">Penggaris Spesifisitas Dasar</p>
</div>`,
    starterCss: `.rak {
  padding: 16px;
  border-radius: 12px;
  background-color: #1f2937;
}

.rak h1 {
  margin-top: 0;
  font-size: 1.25rem;
}

.alat {
  margin: 8px 0;
  padding: 10px 14px;
  border-radius: 8px;
  border: 1px solid #374151;
  background-color: #111827;
}

/* Tambahkan selector #alat-utama di bawah ini */`,
    criteria: [
      {
        id: "q7-class-padding",
        label: "Class .alat menata ruang dalam (>= 8px)",
        detail: "Selector class .alat tetap mengatur padding seluruh item.",
      },
      {
        id: "q7-id-color",
        label: "Warna #alat-utama berbeda dari item .alat biasa",
        detail: "Gunakan color khusus pada #alat-utama (mis. #f4c96b).",
      },
      {
        id: "q7-id-weight",
        label: "Teks #alat-utama lebih tebal (font-weight >= 600)",
        detail: "Gunakan font-weight: 700 atau bold pada #alat-utama.",
      },
    ],
    hints: [
      "Tulis selector ID menggunakan tanda pagar: #alat-utama { border-color: #f4c96b; color: #f4c96b; font-weight: 700; }.",
      "Jangan ubah warna seluruh .alat; biarkan hanya #alat-utama yang menonjol.",
    ],
    testCases: [
      {
        id: "q7-class-padding",
        title: "Padding selector class .alat aktif (>= 8px)",
        description: "Memeriksa computed padding-left pada .alat.",
        category: "style",
        rule: {
          kind: "computed_style_min_px",
          selector: ".alat",
          property: "padding-left",
          minPx: 8,
        },
        failureHint: "Pertahankan aturan padding pada selector .alat minimal 8px.",
      },
      {
        id: "q7-id-color",
        title: "Warna #alat-utama berbeda dari .alat biasa",
        description: "Membandingkan computed color #alat-utama terhadap item .alat lainnya.",
        category: "style",
        rule: {
          kind: "computed_style_differs",
          selector: "#alat-utama",
          compareSelector: ".alat:not(#alat-utama)",
          property: "color",
        },
        failureHint: "Tambahkan #alat-utama { color: #f4c96b; } di style.css agar warnanya unik.",
      },
      {
        id: "q7-id-weight",
        title: "Ketebalan font #alat-utama minimal 600",
        description: "Memeriksa computed font-weight pada #alat-utama.",
        category: "style",
        rule: {
          kind: "computed_style_min_number",
          selector: "#alat-utama",
          property: "font-weight",
          minNumber: 600,
        },
        failureHint: "Tambahkan font-weight: 700; di dalam selector #alat-utama.",
      },
    ],
  },
  {
    slug: "quest-css-warna-tipografi",
    lessonSlug: "css-warna-tipografi",
    worldSlug: "css-workshop",
    worldName: "CSS Workshop",
    chapterOrder: 3,
    title: "Kartu Pengumuman Kontras Tinggi",
    summary:
      "Atur ukuran judul (font-size) dan jarak antarbaris paragraf (line-height) agar mudah dibaca.",
    xpReward: 50,
    estimatedMinutes: 9,
    previewTheme: "light",
    scenarioTag: "Quest 3 · Studio Tipografi",
    brief:
      "Kartu pengumuman sudah memiliki latar terang berkontras tinggi, tetapi judul h1 masih sekecil teks biasa (16px) dan jarak baris paragraf terlalu rapat (1.1). Perbesar font-size .pengumuman h1 menjadi minimal 22px dan naikkan line-height .pengumuman p menjadi minimal 1.5.",
    starterHtml: `<article class="pengumuman">
  <span class="label">PENGUMUMAN BENGKEL</span>
  <h1>Pameran Kartu Profil Mingguan</h1>
  <p>Gunakan ukuran huruf judul yang tegas dan jarak baris paragraf minimal 1.5 agar teks panjang tidak melelahkan mata saat dibaca.</p>
</article>`,
    starterCss: `.pengumuman {
  padding: 20px;
  border-radius: 12px;
  background-color: #ffffff;
  border: 2px solid #cbd5e1;
  color: #0f172a;
}

.label {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 6px;
  background-color: #dbeafe;
  color: #1e40af;
  font-size: 0.75rem;
  font-weight: 700;
}

.pengumuman h1 {
  margin: 12px 0 8px 0;
  font-size: 16px;
}

.pengumuman p {
  margin: 0;
  font-size: 16px;
  line-height: 1.1;
  color: #334155;
}`,
    criteria: [
      {
        id: "q8-card-bg",
        label: "Latar belakang kartu terang solid terpasang",
        detail: "Kartu .pengumuman mempertahankan background-color solid.",
      },
      {
        id: "q8-h1-size",
        label: "Ukuran judul <h1> minimal 22px",
        detail: "Perbesar font-size pada .pengumuman h1 (mis. 24px atau 1.5rem).",
      },
      {
        id: "q8-p-line-height",
        label: "Rasio line-height paragraf minimal 1.5",
        detail: "Tingkatkan line-height pada .pengumuman p menjadi minimal 1.5.",
      },
    ],
    hints: [
      "Di .pengumuman h1, ubah font-size: 16px; menjadi font-size: 24px; (atau 1.5rem).",
      "Di .pengumuman p, ubah line-height: 1.1; menjadi line-height: 1.6;",
    ],
    testCases: [
      {
        id: "q8-card-bg",
        title: "Latar .pengumuman solid aktif",
        description: "Memastikan .pengumuman memiliki warna latar non-transparan.",
        category: "style",
        rule: {
          kind: "computed_style_not",
          selector: ".pengumuman",
          property: "background-color",
          disallowedValues: ["rgba(0, 0, 0, 0)", "rgba(0,0,0,0)", "transparent"],
        },
        failureHint: "Pertahankan background-color solid seperti #ffffff pada .pengumuman.",
      },
      {
        id: "q8-h1-size",
        title: "Font-size .pengumuman h1 minimal 22px",
        description: "Memeriksa computed font-size pada .pengumuman h1.",
        category: "style",
        rule: {
          kind: "computed_style_min_px",
          selector: ".pengumuman h1",
          property: "font-size",
          minPx: 22,
        },
        failureHint: "Naikkan font-size pada .pengumuman h1 menjadi minimal 22px (mis. 24px).",
      },
      {
        id: "q8-p-line-height",
        title: "Rasio line-height .pengumuman p minimal 1.5",
        description: "Memeriksa rasio line-height terhadap font-size di browser.",
        category: "style",
        rule: {
          kind: "computed_style_line_height_ratio",
          selector: ".pengumuman p",
          minRatio: 1.5,
        },
        failureHint: "Ubah line-height di .pengumuman p menjadi 1.5 atau 1.6.",
      },
    ],
  },
  {
    slug: "quest-css-box-model",
    lessonSlug: "css-box-model",
    worldSlug: "css-workshop",
    worldName: "CSS Workshop",
    chapterOrder: 4,
    title: "Membongkar Lapisan Kotak Ajaib",
    summary:
      "Terapkan tiga lapisan jarak CSS Box Model pada .lapisan-kotak: padding, border, dan margin-bottom.",
    xpReward: 50,
    estimatedMinutes: 10,
    previewTheme: "dark",
    scenarioTag: "Quest 4 · Laboratorium Kotak",
    brief:
      "Kedua elemen .lapisan-kotak saat ini saling menempel tanpa garis pembatas maupun ruang napas. Edit style.css untuk memberi padding minimal 12px, border minimal 2px, serta margin-bottom minimal 12px pada .lapisan-kotak.",
    starterHtml: `<div class="wadah-demo">
  <div class="lapisan-kotak">Kotak Pertama: Content + Padding + Border</div>
  <div class="lapisan-kotak kedua">Kotak Kedua: Terpisah oleh Margin</div>
</div>`,
    starterCss: `.wadah-demo {
  padding: 14px;
  border-radius: 10px;
  border: 1px dashed #4b5563;
  background-color: #111827;
}

.lapisan-kotak {
  border-radius: 8px;
  background-color: #1f2937;
  color: #f9fafb;
  font-weight: 600;
  /* Tambahkan padding (>= 12px), border (>= 2px), dan margin-bottom (>= 12px) */
}

.lapisan-kotak.kedua {
  border-color: #a78bfa;
}`,
    criteria: [
      {
        id: "q9-two-boxes",
        label: "Terdapat minimal 2 elemen .lapisan-kotak",
        detail: "Kedua kotak demo tetap ada di dalam wadah.",
      },
      {
        id: "q9-padding",
        label: "Padding dalam >= 12px",
        detail: "Memberi ruang di dalam border kotak.",
      },
      {
        id: "q9-border",
        label: "Lebar border >= 2px",
        detail: "Garis pembungkus kotak tampak tegas.",
      },
      {
        id: "q9-margin",
        label: "Jarak luar margin-bottom >= 12px",
        detail: "Kotak pertama dan kedua tidak saling menempel.",
      },
    ],
    hints: [
      "Di dalam .lapisan-kotak { ... }, tambahkan: padding: 16px; border: 3px solid #69d391; margin-bottom: 16px;",
      "Ingat urutan Box Model dari dalam ke luar: Content -> Padding -> Border -> Margin.",
    ],
    testCases: [
      {
        id: "q9-two-boxes",
        title: "Minimal 2 elemen .lapisan-kotak",
        description: "Memastikan jumlah kotak pengujian di DOM tetap lengkap.",
        category: "dom",
        rule: { kind: "element_count", selector: ".lapisan-kotak", min: 2 },
        failureHint: "Pertahankan kedua <div class=\"lapisan-kotak\"> pada index.html.",
      },
      {
        id: "q9-padding",
        title: "Padding .lapisan-kotak minimal 12px",
        description: "Memeriksa computed padding-top kotak pertama.",
        category: "style",
        rule: {
          kind: "computed_style_min_px",
          selector: ".lapisan-kotak",
          property: "padding-top",
          minPx: 12,
        },
        failureHint: "Tambahkan padding: 16px; pada .lapisan-kotak.",
      },
      {
        id: "q9-border",
        title: "Border .lapisan-kotak minimal 2px",
        description: "Memeriksa computed border-top-width kotak.",
        category: "style",
        rule: {
          kind: "computed_style_min_px",
          selector: ".lapisan-kotak",
          property: "border-top-width",
          minPx: 2,
        },
        failureHint: "Tambahkan border: 3px solid #69d391; pada .lapisan-kotak.",
      },
      {
        id: "q9-margin",
        title: "Margin bawah .lapisan-kotak minimal 12px",
        description: "Memeriksa computed margin-bottom agar antar kotak terpisah.",
        category: "style",
        rule: {
          kind: "computed_style_min_px",
          selector: ".lapisan-kotak",
          property: "margin-bottom",
          minPx: 12,
        },
        failureHint: "Tambahkan margin-bottom: 16px; pada .lapisan-kotak.",
      },
    ],
  },
  {
    slug: "quest-css-margin-padding",
    lessonSlug: "css-margin-padding",
    worldSlug: "css-workshop",
    worldName: "CSS Workshop",
    chapterOrder: 5,
    title: "Menata Jarak Kartu Informasi",
    summary:
      "Perbaiki kartu profil bengkel agar lega dengan padding & margin sekaligus bebas overflow saat diuji pada viewport 375px.",
    xpReward: 50,
    estimatedMinutes: 12,
    previewTheme: "dark",
    scenarioTag: "Quest 5 · Boss CSS Workshop",
    brief:
      "Kartu profil saat ini terkunci di lebar width: 520px (sehingga melebar keluar layar 375px), padding kartu terlalu sempit (4px), dan paragraf .bio tidak punya jarak bawah ke tombol. Ganti width menjadi max-width: 440px; width: 100%; margin: 0 auto;, naikkan padding kartu >= 16px, dan beri margin-bottom >= 12px pada .bio.",
    starterHtml: `<article class="kartu-profil">
  <p class="peran">Pemandu Gaya · CSS Workshop</p>
  <h1>Bima Sang Penata Pixel</h1>
  <p class="bio">Menata jarak elemen dengan presisi dan lebar fleksibel membuat halaman terasa lega di layar desktop maupun ponsel.</p>
  <a class="aksi" href="#selesai">Lihat Sertifikat Bengkel</a>
</article>`,
    starterCss: `.kartu-profil {
  width: 520px;
  padding: 4px;
  border-radius: 14px;
  border: 2px solid #78bceb;
  background-color: #1f2937;
}

.peran {
  margin: 0 0 8px 0;
  color: #f4c96b;
  font-size: 0.85rem;
  font-weight: 700;
}

.kartu-profil h1 {
  margin: 0 0 10px 0;
  font-size: 1.4rem;
  color: #f9fafb;
}

.bio {
  margin: 0;
  color: #cbd5e1;
  line-height: 1.6;
}

.aksi {
  display: inline-block;
  padding: 10px 16px;
  border-radius: 8px;
  background-color: #69d391;
  color: #0b1f14;
  font-weight: 700;
  text-decoration: none;
}`,
    criteria: [
      {
        id: "q10-heading",
        label: "Judul kartu .kartu-profil h1 tersedia",
        detail: "Kartu profil mempertahankan judul utama nama pemandu.",
      },
      {
        id: "q10-card-padding",
        label: "Padding dalam .kartu-profil >= 16px",
        detail: "Naikkan padding dari 4px menjadi minimal 16px (mis. 20px).",
      },
      {
        id: "q10-bio-margin",
        label: "Jarak bawah .bio ke tombol >= 12px",
        detail: "Beri margin-bottom minimal 12px pada .bio (mis. 18px).",
      },
      {
        id: "q10-mobile-375",
        label: "Responsif tanpa overflow di viewport 375px",
        detail: "Ganti width tetap 520px menjadi max-width: 440px dan width: 100%.",
      },
    ],
    hints: [
      "Ganti width: 520px; pada .kartu-profil menjadi: max-width: 440px; width: 100%; margin: 0 auto; padding: 20px;",
      "Ubah .bio { margin: 0; ... } menjadi margin: 0 0 18px 0; agar tombol memiliki jarak napas.",
    ],
    testCases: [
      {
        id: "q10-heading",
        title: "Judul profil .kartu-profil h1 ada di DOM",
        description: "Memastikan struktur judul kartu tetap utuh.",
        category: "dom",
        rule: { kind: "element_exists", selector: ".kartu-profil h1" },
        failureHint: "Pertahankan tag <h1> di dalam .kartu-profil.",
      },
      {
        id: "q10-card-padding",
        title: "Padding .kartu-profil minimal 16px",
        description: "Memeriksa computed padding-left kartu informasi.",
        category: "style",
        rule: {
          kind: "computed_style_min_px",
          selector: ".kartu-profil",
          property: "padding-left",
          minPx: 16,
        },
        failureHint: "Ubah padding: 4px; pada .kartu-profil menjadi minimal 16px (mis. 20px).",
      },
      {
        id: "q10-bio-margin",
        title: "Margin bawah .bio ke tombol minimal 12px",
        description: "Memeriksa computed margin-bottom pada paragraf .bio.",
        category: "style",
        rule: {
          kind: "computed_style_min_px",
          selector: ".bio",
          property: "margin-bottom",
          minPx: 12,
        },
        failureHint: "Beri margin-bottom: 18px; (atau margin: 0 0 18px 0;) pada .bio.",
      },
      {
        id: "q10-mobile-375",
        title: "Bebas overflow horizontal pada viewport 375px",
        description: "Menguji layout kartu di iframe simulasi lebar ponsel 375px.",
        category: "responsive",
        viewportWidth: 375,
        rule: { kind: "no_horizontal_overflow" },
        failureHint:
          "Hapus width: 520px; yang tetap dan gunakan max-width: 440px; width: 100%; pada .kartu-profil.",
      },
    ],
  },
] as const;
