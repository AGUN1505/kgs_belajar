import type { StoryLesson } from "@/types/curriculum";

/**
 * 5 materi Story Lesson awal untuk Dunia 2: CSS Workshop.
 */
export const CSS_WORKSHOP_LESSONS: readonly StoryLesson[] = [
  {
    slug: "css-menghubungkan-css",
    questSlug: "quest-css-menghubungkan-css",
    questTitle: "Menyalakan Bengkel Gaya CSS",
    worldSlug: "css-workshop",
    worldName: "CSS Workshop",
    chapterOrder: 1,
    title: "Cara Menghubungkan CSS",
    estimatedMinutes: 6,
    xpReward: 50,
    storyIntro: {
      settingTag: "PINTU MASUK CSS WORKSHOP",
      title: "Menghubungkan Struktur HTML dengan Aturan Gaya",
      narrative:
        "Setelah struktur HTML rapi, kini saatnya masuk ke CSS Workshop! Bima menunjukkan cara kerja file style.css agar tampilan HTML langsung berubah hidup.",
    },
    dialogue: [
      {
        speaker: "Bima",
        role: "Pengrajin CSS Workshop",
        characterId: "bima",
        text: "Selamat datang di bengkelku! Kalau HTML itu rangka bangunan, maka CSS adalah cat, tata lampu, dan desain interiornya.",
      },
      {
        speaker: "Bima",
        role: "Pengrajin CSS Workshop",
        characterId: "bima",
        text: "Kita memisahkan file index.html dan style.css supaya rapi. Pada proyek nyata, keduanya dihubungkan dengan tag <link> di dalam <head>—dan di playground kita nanti, kedua tab otomatis tersambung!",
      },
    ],
    objectives: [
      "Memahami pemisahan tugas antara struktur (HTML) dan tampilan visual (CSS).",
      'Mengenal sintaks <link rel="stylesheet" href="style.css" /> di dalam <head>.',
      "Membaca anatomi aturan CSS dasar: selector, properti, dan nilai.",
    ],
    explanations: [
      {
        heading: "1. Tag <link> di Dalam <head>",
        paragraphs: [
          'Untuk menghubungkan file CSS eksternal ke halaman HTML, kita menulis <link rel="stylesheet" href="style.css" /> di dalam bagian <head>.',
          "Pemisahan file ini menjaga HTML tetap fokus pada makna konten, sementara satu file CSS dapat mempercantik banyak halaman sekaligus.",
        ],
        codeInline: ['<link rel="stylesheet" href="style.css" />'],
      },
      {
        heading: "2. Anatomi Aturan CSS Pertama",
        paragraphs: [
          "Sebuah aturan CSS terdiri dari selector (elemen mana yang dipilih), kurung kurawal { ... }, nama properti, titik dua :, dan nilai yang diakhiri titik koma ;.",
        ],
        codeInline: ["h1 { color: #78BCEB; }"],
        tip: "Jangan lupa tanda titik koma (;) di akhir setiap baris properti CSS agar aturan berikutnya tetap terbaca benar.",
      },
    ],
    codeExample: {
      title: "Menghubungkan style.css ke HTML",
      caption:
        "File HTML menjaga struktur teks, sedangkan aturan CSS memberi warna biru langit dan latar bengkel.",
      htmlCode: `<head>
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <section class="panel-bengkel">
    <h1>CSS Workshop Aktif!</h1>
    <p>Aturan dari style.css langsung memberi warna dan bingkai.</p>
  </section>
</body>`,
      previewHtml: `<section class="panel-bengkel">
  <h1>CSS Workshop Aktif!</h1>
  <p>Aturan dari style.css langsung memberi warna dan bingkai.</p>
</section>`,
      cssCode: `.panel-bengkel {
  background-color: #1F2937;
  border: 2px solid #78BCEB;
  border-radius: 12px;
  padding: 16px;
}

.panel-bengkel h1 {
  margin: 0 0 6px;
  color: #78BCEB;
  font-size: 18px;
}

.panel-bengkel p {
  margin: 0;
  color: #E5E7EB;
  font-size: 14px;
}`,
    },
    quickPractice: {
      prompt:
        "Tag manakah yang diletakkan di dalam <head> untuk menghubungkan file CSS eksternal bernama style.css?",
      options: [
        {
          id: "opt-link",
          label: '<link rel="stylesheet" href="style.css" />',
          isCode: true,
          isCorrect: true,
          feedback:
            "Tepat! Tag <link> dengan atribut rel=\"stylesheet\" dan href memberi tahu browser untuk memuat aturan CSS eksternal.",
        },
        {
          id: "opt-a",
          label: '<a href="style.css">CSS</a>',
          isCode: true,
          isCorrect: false,
          feedback:
            "Kurang tepat. Tag <a> membuat tautan yang diklik pengguna, bukan memuat stylesheet otomatis.",
        },
        {
          id: "opt-img",
          label: '<img src="style.css" alt="css" />',
          isCode: true,
          isCorrect: false,
          feedback:
            "Belum tepat. Tag <img> khusus untuk menampilkan berkas gambar, bukan aturan gaya CSS.",
        },
      ],
      hint: "Gunakan tag yang juga berarti 'tautan hubungan' di dalam <head> dengan rel=\"stylesheet\".",
    },
  },
  {
    slug: "css-selector-dasar",
    questSlug: "quest-css-selector-dasar",
    questTitle: "Menargetkan Elemen dengan Presisi",
    worldSlug: "css-workshop",
    worldName: "CSS Workshop",
    chapterOrder: 2,
    title: "Selector Dasar",
    estimatedMinutes: 7,
    xpReward: 50,
    storyIntro: {
      settingTag: "MEJA PERKAKAS CSS WORKSHOP",
      title: "Memilih Elemen yang Tepat Sebelum Mewarnai",
      narrative:
        "Di meja bengkel ada banyak kartu dan teks. Bima mengajarkan tiga cara memilih target CSS: nama tag, class, dan id.",
    },
    dialogue: [
      {
        speaker: "Bima",
        role: "Pengrajin CSS Workshop",
        characterId: "bima",
        text: "Sebelum mengganti warna, CSS harus tahu elemen mana yang mau diubah. Untuk itu kita pakai selector!",
      },
      {
        speaker: "Bima",
        role: "Pengrajin CSS Workshop",
        characterId: "bima",
        text: "Selector tag seperti p memilih semua paragraf. Kalau mau memilih kelompok tertentu, pakai titik (.kartu). Kalau cuma satu elemen unik, pakai pagar (#judul-utama).",
      },
    ],
    objectives: [
      "Menggunakan element selector (seperti h1 atau p) untuk mengatur gaya seluruh elemen sejenis.",
      "Menggunakan class selector (.nama-kelas) agar gaya dapat dipakai ulang pada beberapa elemen.",
      "Mengenali id selector (#nama-unik) yang hanya merujuk pada satu elemen unik di halaman.",
    ],
    explanations: [
      {
        heading: "1. Selector Elemen, Class (.), dan ID (#)",
        paragraphs: [
          "Element selector ditulis langsung dengan nama tag, misalnya p { ... }. Semua tag <p> di halaman akan menerima gaya tersebut.",
          'Class selector diawali tanda titik, misalnya .sorotan { ... }, dan dipasangkan ke HTML lewat atribut class="sorotan". Satu class bisa dipakai berkali-kali.',
          'ID selector diawali tanda pagar (#), misalnya #pengumuman-utama { ... }, dan dipasangkan ke satu elemen unik ber-atribut id="pengumuman-utama".',
        ],
        codeInline: ["p", ".sorotan", "#pengumuman-utama"],
      },
      {
        heading: "2. Kebiasaan Baik untuk Pemula",
        paragraphs: [
          "Untuk hampir semua kebutuhan styling kartu atau tombol, gunakan class selector (.) karena fleksibel dan dapat digunakan ulang tanpa bentrok.",
        ],
        tip: "Ingat perbedaannya: titik (.) untuk class yang bisa dipakai ulang, pagar (#) untuk satu id unik.",
      },
    ],
    codeExample: {
      title: "Membandingkan Tag, Class, dan ID Selector",
      caption:
        "Elemen dengan #banner-utama dan .lencana mendapat gaya berbeda dari paragraf p biasa.",
      htmlCode: `<div id="banner-utama">
  <span class="lencana">PENTING</span>
  <p>Paragraf biasa memakai warna netral.</p>
  <p class="catatan">Paragraf ber-class .catatan disorot biru.</p>
</div>`,
      cssCode: `#banner-utama {
  background-color: #1F2937;
  border: 1px solid #374151;
  border-radius: 12px;
  padding: 14px;
}

.lencana {
  display: inline-block;
  padding: 3px 8px;
  border-radius: 999px;
  background-color: #F4C96B;
  color: #1F1605;
  font-size: 11px;
  font-weight: 700;
}

p { color: #E5E7EB; font-size: 14px; margin: 8px 0 0; }
.catatan { color: #78BCEB; font-weight: 600; }`,
    },
    quickPractice: {
      prompt:
        'Atribut elemen HTML adalah <div class="kartu-quest">. Selector CSS manakah yang tepat untuk memilih elemen tersebut?',
      options: [
        {
          id: "opt-dot",
          label: ".kartu-quest",
          isCode: true,
          isCorrect: true,
          feedback:
            "Benar! Class pada CSS selalu diawali tanda titik (.) sebelum nama class-nya.",
        },
        {
          id: "opt-hash",
          label: "#kartu-quest",
          isCode: true,
          isCorrect: false,
          feedback:
            "Kurang tepat. Tanda pagar (#) hanya memilih elemen dengan atribut id=\"kartu-quest\", bukan class.",
        },
        {
          id: "opt-tag",
          label: "kartu-quest",
          isCode: true,
          isCorrect: false,
          feedback:
            "Belum tepat. Tanpa tanda titik di depan, CSS mengira kartu-quest adalah nama tag HTML.",
        },
      ],
      hint: "Untuk atribut class=\"...\", awali nama selector di CSS dengan simbol titik.",
    },
  },
  {
    slug: "css-warna-tipografi",
    questSlug: "quest-css-warna-tipografi",
    questTitle: "Kartu Pengumuman Kontras Tinggi",
    worldSlug: "css-workshop",
    worldName: "CSS Workshop",
    chapterOrder: 3,
    title: "Color & Typography",
    estimatedMinutes: 7,
    xpReward: 50,
    storyIntro: {
      settingTag: "STUDIO WARNA CSS WORKSHOP",
      title: "Membuat Teks Nyaman Dibaca dan Kontras",
      narrative:
        "Beberapa kartu informasi di bengkel Bima sulit dibaca karena warna huruf mirip dengan latarnya dan baris teks terlalu rapat. Ayo kita perbaiki!",
    },
    dialogue: [
      {
        speaker: "Bima",
        role: "Pengrajin CSS Workshop",
        characterId: "bima",
        text: "Warna bukan cuma soal selera—yang paling utama adalah keterbacaan! Jangan sampai teks abu-abu gelap ditaruh di atas latar gelap.",
      },
      {
        speaker: "Bima",
        role: "Pengrajin CSS Workshop",
        characterId: "bima",
        text: "Selain color dan background-color, atur juga font-size dan line-height supaya mata pembaca tidak cepat lelah.",
      },
    ],
    objectives: [
      "Mengatur warna teks dengan color dan warna latar dengan background-color.",
      "Memastikan kontras warna cukup tinggi antara teks dan latar belakangnya.",
      "Mengatur ukuran huruf (font-size) dan jarak antar baris (line-height) yang nyaman dibaca.",
    ],
    explanations: [
      {
        heading: "1. Properti color dan background-color",
        paragraphs: [
          "Properti color mengubah warna teks di dalam elemen, sedangkan background-color mengisi warna latarnya. Kita bisa memakai kode hex seperti #F9FAFB (putih lembut) atau #1F2937 (abu gelap).",
          "Di atas tombol hijau cerah (#69D391), gunakan warna teks gelap (#0B1F14) agar tulisan tombol tetap terbaca tegas oleh semua orang.",
        ],
        codeInline: ["color", "background-color"],
      },
      {
        heading: "2. Ukuran Huruf & Jarak Baris (font-size & line-height)",
        paragraphs: [
          "Ukuran teks isi artikel sebaiknya minimal 16px agar nyaman dibaca di laptop maupun ponsel. Properti line-height: 1.6 memberi ruang bernapas antar baris kalimat.",
        ],
        codeInline: ["font-size: 16px;", "line-height: 1.6;"],
        tip: "Nilai line-height tanpa satuan (seperti 1.6) otomatis mengikuti 1,6 kali ukuran font saat ini—praktis dan responsif!",
      },
    ],
    codeExample: {
      title: "Kartu Tipografi Nyaman Dibaca",
      caption:
        "Kombinasi latar #1F2937, teks #E5E7EB, line-height: 1.6, dan tombol hijau berteks gelap.",
      htmlCode: `<article class="kartu-tips">
  <h2>Tips Kontras Warna</h2>
  <p>Teks terang di atas latar gelap akan terasa nyaman bila jarak antar baris cukup lega.</p>
  <a class="aksi" href="#pelajari">Mulai Latihan</a>
</article>`,
      cssCode: `.kartu-tips {
  background-color: #1F2937;
  border: 1px solid #374151;
  border-radius: 14px;
  padding: 18px;
}

.kartu-tips h2 {
  margin: 0 0 8px;
  font-size: 19px;
  color: #78BCEB;
}

.kartu-tips p {
  margin: 0 0 14px;
  font-size: 15px;
  line-height: 1.6;
  color: #E5E7EB;
}

.aksi {
  display: inline-block;
  padding: 8px 14px;
  border-radius: 10px;
  background-color: #69D391;
  color: #0B1F14;
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
}`,
    },
    quickPractice: {
      prompt:
        "Properti CSS manakah yang mengatur jarak vertikal antar baris kalimat di dalam sebuah paragraf?",
      options: [
        {
          id: "opt-line-height",
          label: "line-height",
          isCode: true,
          isCorrect: true,
          feedback:
            "Benar! Properti line-height mengatur tinggi tiap baris teks sehingga paragraf lebih lega dibaca.",
        },
        {
          id: "opt-font-size",
          label: "font-size",
          isCode: true,
          isCorrect: false,
          feedback:
            "Kurang tepat. font-size hanya mengubah besar kecil hurufnya, bukan jarak antar barisnya.",
        },
        {
          id: "opt-color",
          label: "background-color",
          isCode: true,
          isCorrect: false,
          feedback:
            "Belum tepat. background-color mengatur warna latar elemen, bukan jarak baris teks.",
        },
      ],
      hint: "Dalam Bahasa Inggris, 'tinggi baris' disebut line-height.",
    },
  },
  {
    slug: "css-box-model",
    questSlug: "quest-css-box-model",
    questTitle: "Membongkar Lapisan Kotak Ajaib",
    worldSlug: "css-workshop",
    worldName: "CSS Workshop",
    chapterOrder: 4,
    title: "Box Model",
    estimatedMinutes: 8,
    xpReward: 50,
    storyIntro: {
      settingTag: "RUANG UKUR CSS WORKSHOP",
      title: "Setiap Elemen Web Sebenarnya Adalah Kotak",
      narrative:
        "Bima menunjukkan cetak biru rahasia browser: setiap judul, paragraf, maupun tombol selalu terdiri dari 4 lapisan Box Model.",
    },
    dialogue: [
      {
        speaker: "Bima",
        role: "Pengrajin CSS Workshop",
        characterId: "bima",
        text: "Rahasia terbesar CSS adalah Box Model! Setiap elemen di browser dibungkus oleh empat lapisan dari dalam ke luar: content, padding, border, dan margin.",
      },
      {
        speaker: "Bima",
        role: "Pengrajin CSS Workshop",
        characterId: "bima",
        text: "Bayangkan sebuah lukisan di dalam bingkai: lukisannya adalah content, jarak ke bingkai adalah padding, bingkainya border, dan jarak antarlambang di dinding adalah margin.",
      },
    ],
    objectives: [
      "Menyebutkan 4 lapisan Box Model dari dalam ke luar: content, padding, border, margin.",
      "Membedakan jarak di dalam garis tepi (padding) dengan jarak di luar garis tepi (margin).",
      "Memberi garis tepi menggunakan properti border.",
    ],
    explanations: [
      {
        heading: "1. Empat Lapisan dari Dalam ke Luar",
        paragraphs: [
          "1) Content: isi teks atau gambar itu sendiri. 2) Padding: bantalan ruang transparan di dalam kotak antara isi dan garis tepi.",
          "3) Border: garis pembatas yang mengelilingi padding dan isi. 4) Margin: jarak kosong di paling luar yang mendorong elemen lain agar tidak berdempetan.",
        ],
        codeInline: ["content", "padding", "border", "margin"],
      },
      {
        heading: "2. Menambahkan Garis Tepi (border)",
        paragraphs: [
          "Untuk menampilkan border, kita menuliskan ketebalan, jenis garis, dan warnanya sekaligus, misalnya border: 2px solid #78BCEB;.",
        ],
        codeInline: ["border: 2px solid #78BCEB;"],
        tip: "Padding ikut terisi oleh background-color elemen, sedangkan margin selalu transparan di luar border.",
      },
    ],
    codeExample: {
      title: "Visualisasi Lapisan Box Model",
      caption:
        "Kotak luar memperlihatkan area margin, sedangkan border biru dan padding memberi ruang lega di sekitar teks.",
      htmlCode: `<div class="dinding">
  <div class="kotak-model">
    Isi (Content) dikelilingi Padding, Border, dan Margin.
  </div>
</div>`,
      cssCode: `.dinding {
  border: 1px dashed #4B5563;
  border-radius: 12px;
  padding: 6px;
}

.kotak-model {
  margin: 14px;
  border: 2px solid #78BCEB;
  padding: 16px;
  border-radius: 10px;
  background-color: #1F2937;
  color: #F9FAFB;
  font-size: 14px;
}`,
    },
    quickPractice: {
      prompt:
        "Lapisan manakah pada Box Model yang memberi ruang di antara teks isi (content) dan garis tepi (border)?",
      options: [
        {
          id: "opt-padding",
          label: "padding",
          isCode: true,
          isCorrect: true,
          feedback:
            "Tepat! Padding adalah bantalan ruang di bagian dalam antara isi dan border.",
        },
        {
          id: "opt-margin",
          label: "margin",
          isCode: true,
          isCorrect: false,
          feedback:
            "Belum tepat. Margin berada di luar border untuk memberi jarak dengan elemen lain.",
        },
        {
          id: "opt-border",
          label: "border",
          isCode: true,
          isCorrect: false,
          feedback:
            "Kurang tepat. Border adalah garis tepinya sendiri, bukan ruang kosong di dalamnya.",
        },
      ],
      hint: "Ingat posisinya di dalam bingkai: teks tidak boleh menempel pada border berkat bantalan dalam...",
    },
  },
  {
    slug: "css-margin-padding",
    questSlug: "quest-css-margin-padding",
    questTitle: "Menata Jarak Kartu Informasi",
    worldSlug: "css-workshop",
    worldName: "CSS Workshop",
    chapterOrder: 5,
    title: "Margin & Padding Kartu",
    estimatedMinutes: 7,
    xpReward: 50,
    storyIntro: {
      settingTag: "GALERI AKHIR CSS WORKSHOP",
      title: "Menyusun Jarak Kartu yang Seimbang",
      narrative:
        "Di tantangan penutup CSS Workshop, Bima memintamu merapikan deretan kartu proyek agar nyaman dipandang tanpa saling berhimpitan.",
    },
    dialogue: [
      {
        speaker: "Bima",
        role: "Pengrajin CSS Workshop",
        characterId: "bima",
        text: "Kamu sudah paham teori Box Model. Sekarang kita pakai margin dan padding secara nyata untuk menata dua kartu pengumuman!",
      },
      {
        speaker: "Bima",
        role: "Pengrajin CSS Workshop",
        characterId: "bima",
        text: "Kita juga bisa mengatur satu sisi saja—seperti margin-bottom untuk memberi jarak ke kartu di bawahnya tanpa menggeser kiri dan kanan.",
      },
    ],
    objectives: [
      "Menggunakan properti shorthand padding dan margin secara efektif.",
      "Mengatur jarak antar kartu secara spesifik dengan margin-bottom.",
      "Menciptakan tata ruang kartu yang seimbang dan rapi tanpa bertumpuk.",
    ],
    explanations: [
      {
        heading: "1. Shorthand 1 Nilai & 2 Nilai",
        paragraphs: [
          "Menulis padding: 16px; memberi ruang 16px di keempat sisi sekaligus (atas, kanan, bawah, kiri). Jika menulis dua nilai seperti padding: 12px 18px;, nilai pertama mengatur atas & bawah, sedangkan nilai kedua mengatur kiri & kanan.",
        ],
        codeInline: ["padding: 16px;", "padding: 12px 18px;"],
      },
      {
        heading: "2. Mengatur Satu Sisi dengan margin-bottom",
        paragraphs: [
          "Saat menyusun kartu ke bawah, margin-bottom: 14px memberi jeda rapi ke kartu berikutnya. Kartu paling terakhir sering diberi margin-bottom: 0; agar tidak menyisakan ruang kosong berlebih di bawah.",
        ],
        codeInline: ["margin-bottom: 14px;", "margin-bottom: 0;"],
        tip: "Kombinasikan padding yang konsisten di dalam kartu dengan margin-bottom yang seragam antar kartu untuk hasil antarmuka modern.",
      },
    ],
    codeExample: {
      title: "Dua Kartu dengan Padding & Margin Rapi",
      caption:
        "Padding 14px 16px membuat isi kartu lega, dan margin-bottom: 12px memisahkan Kartu 1 dari Kartu 2.",
      htmlCode: `<section class="daftar-kartu">
  <article class="kartu">
    <h3>Kartu Misi 01</h3>
    <p>Padding menjaga teks tidak menempel ke garis tepi.</p>
  </article>
  <article class="kartu terakhir">
    <h3>Kartu Misi 02</h3>
    <p>Margin-bottom memisahkan jarak antarkartu.</p>
  </article>
</section>`,
      cssCode: `.kartu {
  background-color: #1F2937;
  border: 2px solid #69D391;
  border-radius: 12px;
  padding: 14px 16px;
  margin-bottom: 12px;
}

.kartu.terakhir {
  margin-bottom: 0;
  border-color: #78BCEB;
}

.kartu h3 {
  margin: 0 0 4px;
  font-size: 15px;
  color: #F4C96B;
}

.kartu p {
  margin: 0;
  font-size: 13px;
  color: #E5E7EB;
}`,
    },
    quickPractice: {
      prompt:
        "Jika kamu menulis padding: 12px 20px;, sisi manakah yang mendapat jarak 20px?",
      options: [
        {
          id: "opt-lr",
          label: "Sisi kiri dan kanan",
          isCode: false,
          isCorrect: true,
          feedback:
            "Benar! Pada shorthand dua nilai, angka pertama untuk atas-bawah dan angka kedua untuk kiri-kanan.",
        },
        {
          id: "opt-tb",
          label: "Sisi atas dan bawah",
          isCode: false,
          isCorrect: false,
          feedback:
            "Belum tepat. Sisi atas dan bawah menggunakan nilai pertama, yaitu 12px.",
        },
        {
          id: "opt-all",
          label: "Hanya sisi bawah",
          isCode: false,
          isCorrect: false,
          feedback:
            "Kurang tepat. Dua nilai mengatur pasangan sisi (vertikal lalu horizontal), bukan satu sisi saja.",
        },
      ],
      hint: "Urutan dua nilai padding: pertama Vertikal (atas & bawah), kedua Horizontal (kiri & kanan).",
    },
  },
];
