import type { StoryLesson } from "@/types/curriculum";

/**
 * 4 materi Story Lesson untuk Dunia 3: Layout Kingdom.
 */
export const LAYOUT_KINGDOM_LESSONS: readonly StoryLesson[] = [
  {
    slug: "layout-display-alur",
    questSlug: "quest-layout-display-alur",
    questTitle: "Menata Baris Menu Gerbang Kerajaan",
    worldSlug: "layout-kingdom",
    worldName: "Layout Kingdom",
    chapterOrder: 1,
    title: "Memahami Display & Alur Elemen",
    estimatedMinutes: 7,
    xpReward: 10,
    storyIntro: {
      settingTag: "GERBANG LAYOUT KINGDOM",
      title: "Menyusun Tautan Menu Kerajaan yang Rapi",
      narrative:
        "Kamu melangkah masuk ke Layout Kingdom! Di gerbang istana, menu navigasi terlihat berdesakan dan padding vertikalnya tidak mau terbentuk karena tautan <a> masih memakai mode display bawaan.",
    },
    dialogue: [
      {
        speaker: "Aria",
        role: "Arsitek Tata Letak",
        characterId: "aria",
        text: "Selamat datang di Layout Kingdom! Setiap elemen HTML punya sifat display bawaan: ada yang memenuhi satu baris penuh (block), ada pula yang hanya selebar isinya (inline).",
      },
      {
        speaker: "Bima",
        role: "Rekan Belajar",
        characterId: "bima",
        text: "Pantas saja waktu kuubah padding atas-bawah pada tag <a> yang masih inline, tinggi kotak tombolnya seperti tidak membesar!",
      },
    ],
    objectives: [
      "Membedakan perilaku tata letak elemen display: block, inline, dan inline-block.",
      "Memahami mengapa elemen inline mengabaikan width, height, serta padding vertikal terhadap tata letak sekitar.",
      "Mengubah tautan navigasi menjadi inline-block agar sejajar dalam satu baris sekaligus menerima padding rapi.",
    ],
    explanations: [
      {
        heading: "1. Perbedaan Block, Inline, dan Inline-Block",
        paragraphs: [
          "Elemen seperti <p>, <h1>, dan <div> bersifat block: selalu memulai baris baru dan membentang selebar kontainernya. Sebaliknya, tag <a> dan <span> secara default bersifat inline sehingga duduk berdampingan dalam kalimat.",
          "Kekurangan inline adalah padding atas/bawah atau ukuran width/height tidak mendorong elemen lain. Saat membuat tombol atau item menu, ubah menjadi display: inline-block agar tetap berjajar horizontal namun tetap bisa diberi padding atas dan bawah dengan presisi.",
        ],
        codeInline: ["display: block", "display: inline", "display: inline-block"],
      },
      {
        heading: "2. Memberi Ruang Klik Nyaman pada Menu",
        paragraphs: [
          "Tautan navigasi yang kecil sulit ditekan pengguna ponsel maupun mouse. Dengan display: inline-block dan padding minimal 8px 14px, setiap item menu tampak seperti tombol yang jelas dan nyaman diakses.",
        ],
        tip: "Hilangkan garis bawah bawaan tautan menu memakai text-decoration: none; agar terlihat seperti tombol navigasi modern.",
      },
    ],
    codeExample: {
      title: "Mengubah Tautan Inline Menjadi Tombol Menu Rapi",
      caption:
        "Memakai display: inline-block memungkinkan setiap link sejajar dan menerima padding atas-bawah serta margin yang teratur.",
      htmlCode: `<nav class="menu">
  <a href="#beranda">Beranda</a>
  <a href="#peta">Peta</a>
  <a href="#galeri">Galeri</a>
</nav>`,
      cssCode: `.menu a {
  display: inline-block;
  padding: 10px 16px;
  margin-right: 8px;
  border-radius: 8px;
  background-color: #1f2937;
  color: #69d391;
  text-decoration: none;
  font-weight: 600;
}`,
    },
    quickPractice: {
      prompt:
        "Nilai display manakah yang menjaga beberapa link <a> tetap sejajar ke samping sekaligus menghormati padding atas-bawah serta ukuran width/height?",
      codeSnippet: `nav a {\n  display: ???;\n  padding: 10px 16px;\n}`,
      options: [
        {
          id: "opt-inline",
          label: "display: inline",
          isCode: true,
          isCorrect: false,
          feedback:
            "Belum tepat. Elemen inline tetap sejajar, tetapi tidak mendorong baris sekitar saat diberi padding atas-bawah maupun width/height.",
        },
        {
          id: "opt-inline-block",
          label: "display: inline-block",
          isCode: true,
          isCorrect: true,
          feedback:
            "Benar! inline-block menggabungkan keunggulan sejajar sebaris sekaligus menerima box model (padding vertikal & ukuran) dengan utuh.",
        },
        {
          id: "opt-block",
          label: "display: block",
          isCode: true,
          isCorrect: false,
          feedback:
            "Kurang tepat. display: block membuat setiap link turun ke baris baru secara vertikal.",
        },
      ],
      hint: "Pilih nilai yang menggabungkan kata 'inline' dan 'block'.",
    },
  },
  {
    slug: "layout-flexbox-dasar",
    questSlug: "quest-layout-flexbox-dasar",
    questTitle: "Menyejajarkan Bilah Status Kerajaan",
    worldSlug: "layout-kingdom",
    worldName: "Layout Kingdom",
    chapterOrder: 2,
    title: "Dasar Flexbox Satu Arah",
    estimatedMinutes: 8,
    xpReward: 10,
    storyIntro: {
      settingTag: "AULA FLEXBOX",
      title: "Mengatur Lencana & Teks dalam Satu Baris Seimbang",
      narrative:
        "Bilah status prajurit di Aula Flexbox tampak menumpuk ke bawah tanpa jarak teratur. Saatnya mengaktifkan kekuatan Flexbox untuk menyusun elemen satu dimensi secara fleksibel.",
    },
    dialogue: [
      {
        speaker: "Aria",
        role: "Arsitek Tata Letak",
        characterId: "aria",
        text: "Jika kamu ingin menata anak-anak elemen berderet dalam satu baris atau kolom dengan jarak konsisten, Flexbox adalah sahabat terbaikmu!",
      },
      {
        speaker: "Bima",
        role: "Rekan Belajar",
        characterId: "bima",
        text: "Cukup pasang display: flex pada pembungkusnya, lalu atur jaraknya pakai gap dan kerataannya dengan align-items!",
      },
    ],
    objectives: [
      "Mengubah kontainer pembungkus menjadi Flex Container dengan display: flex.",
      "Mengatur jarak seragam antar-item menggunakan properti gap.",
      "Menyejajarkan item di sumbu silang dengan align-items dan sumbu utama lewat justify-content.",
    ],
    explanations: [
      {
        heading: "1. Container Flexbox & Properti gap",
        paragraphs: [
          "Ketika kamu menulis display: flex; pada sebuah elemen induk, seluruh anak langsung di dalamnya otomatis berbaris sejajar secara horizontal (row).",
          "Tambahkan gap: 12px; (atau 16px) untuk memberi celah bersih di antara tiap item tanpa harus menghitung margin manual pada elemen pertama dan terakhir.",
        ],
        codeInline: ["display: flex", "gap", "flex-wrap: wrap"],
      },
      {
        heading: "2. Align-Items, Justify-Content & Flex-Wrap",
        paragraphs: [
          "Gunakan align-items: center; agar teks, ikon, dan lencana berada tepat di garis tengah vertikal. Untuk mencegah konten keluar layar pada ponsel 375px, selalu tambahkan flex-wrap: wrap; agar item otomatis turun baris saat ruang menyempit.",
        ],
        codeInline: ["align-items: center", "justify-content: space-between"],
        tip: "Menambahkan flex-wrap: wrap pada baris flex mencegah horizontal overflow di layar ponsel.",
      },
    ],
    codeExample: {
      title: "Bilah Status dengan Flexbox yang Rapi",
      caption:
        "display: flex, flex-wrap: wrap, gap, dan align-items: center membuat lencana dan label sejajar sempurna.",
      htmlCode: `<div class="baris-status">
  <span class="lencana">Penjaga Gerbang</span>
  <span class="skor">Skor: 120</span>
  <span class="level">Level 4</span>
</div>`,
      cssCode: `.baris-status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px;
  border-radius: 12px;
  background-color: #1f2937;
}
.lencana {
  font-weight: 700;
  color: #69d391;
}`,
    },
    quickPractice: {
      prompt:
        "Kombinasi properti Flexbox mana yang paling tepat untuk membuat semua anak di dalam container berjajar dengan celah 16px dan rata tengah vertikal?",
      codeSnippet: `.baris {\n  display: flex;\n  /* tambahkan 2 properti di sini */\n}`,
      options: [
        {
          id: "opt-gap-align",
          label: "gap: 16px; align-items: center;",
          isCode: true,
          isCorrect: true,
          feedback:
            "Tepat! gap memberi jarak bersih 16px antar item, dan align-items: center menengahkan posisi vertikal item.",
        },
        {
          id: "opt-margin-float",
          label: "float: left; text-align: center;",
          isCode: true,
          isCorrect: false,
          feedback:
            "Kurang tepat. Di dalam Flexbox kita tidak memerlukan float lagi.",
        },
        {
          id: "opt-block",
          label: "display: block; padding: 16px;",
          isCode: true,
          isCorrect: false,
          feedback:
            "Salah. Menulis display: block akan menimpa display: flex menjadi tata letak bertumpuk biasa.",
        },
      ],
      hint: "Gunakan properti jarak (gap) dan perataan vertikal sumbu silang (align-items).",
    },
  },
  {
    slug: "layout-css-grid",
    questSlug: "quest-layout-css-grid",
    questTitle: "Membangun Galeri 4 Menara Kerajaan",
    worldSlug: "layout-kingdom",
    worldName: "Layout Kingdom",
    chapterOrder: 3,
    title: "Grid Kartu Dua Dimensi",
    estimatedMinutes: 8,
    xpReward: 10,
    storyIntro: {
      settingTag: "GALERI MENARA",
      title: "Menyusun Kartu Galeri Menjadi Kisi Dua Dimensi",
      narrative:
        "Di ruang pameran istana, empat kartu informasi menara kerajaan masih berderet lurus ke bawah dalam satu kolom panjang. Dengan CSS Grid, kamu dapat menyusunnya menjadi kisi kartu yang seimbang.",
    },
    dialogue: [
      {
        speaker: "Aria",
        role: "Arsitek Tata Letak",
        characterId: "aria",
        text: "Kalau Flexbox unggul untuk satu baris/kolom, CSS Grid dirancang khusus untuk mengatur baris sekaligus kolom dalam dua dimensi!",
      },
      {
        speaker: "Bima",
        role: "Rekan Belajar",
        characterId: "bima",
        text: "Dengan repeat(auto-fit, minmax(180px, 1fr)), jumlah kolom otomatis menyesuaikan lebar layar tanpa membuat kotak terpotong di ponsel!",
      },
    ],
    objectives: [
      "Mengubah kontainer menjadi kisi dua dimensi menggunakan display: grid.",
      "Mendefinisikan kolom yang fleksibel lewat grid-template-columns dan unit fr.",
      "Menjaga jarak antar kartu kisi memakai gap dan mencegah overflow pada layar sempit.",
    ],
    explanations: [
      {
        heading: "1. Mengaktifkan CSS Grid & grid-template-columns",
        paragraphs: [
          "Cukup tulis display: grid; pada elemen induk, lalu atur struktur kolomnya menggunakan grid-template-columns. Unit fr (fraction) membagi ruang tersisa secara adil, misalnya 1fr 1fr untuk dua kolom sama lebar.",
        ],
        codeInline: ["display: grid", "grid-template-columns", "1fr"],
      },
      {
        heading: "2. Pola Emas Auto-Fit yang Aman di Mobile",
        paragraphs: [
          "Penulisan grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); membuat browser meletakkan sebanyak mungkin kolom minimal 160px per baris, lalu otomatis turun menjadi 1–2 kolom saat layar selebar 375px.",
        ],
        codeInline: ["repeat(auto-fit, minmax(160px, 1fr))", "gap: 16px"],
        tip: "Hindari menulis nilai minmax yang lebih besar dari 320px bila ingin tetap aman di layar HP 375px.",
      },
    ],
    codeExample: {
      title: "Galeri 4 Kartu dengan CSS Grid Auto-Fit",
      caption:
        "Setiap kartu otomatis mengisi kisi rapi di layar lebar dan menumpuk manis tanpa overflow di layar kecil.",
      htmlCode: `<div class="galeri">
  <article class="kartu">Menara Utara</article>
  <article class="kartu">Menara Timur</article>
  <article class="kartu">Menara Selatan</article>
  <article class="kartu">Menara Barat</article>
</div>`,
      cssCode: `.galeri {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 14px;
}
.kartu {
  padding: 16px;
  border-radius: 10px;
  border: 1px solid #374151;
  background-color: #1f2937;
}`,
    },
    quickPractice: {
      prompt:
        "Properti manakah yang mendefinisikan pola kolom pada container yang sudah diberi display: grid?",
      codeSnippet: `.galeri {\n  display: grid;\n  ???: repeat(auto-fit, minmax(160px, 1fr));\n}`,
      options: [
        {
          id: "opt-flex-dir",
          label: "flex-direction",
          isCode: true,
          isCorrect: false,
          feedback:
            "Kurang tepat. flex-direction khusus mengatur arah sumbu pada Flexbox, bukan kolom Grid.",
        },
        {
          id: "opt-grid-cols",
          label: "grid-template-columns",
          isCode: true,
          isCorrect: true,
          feedback:
            "Benar! grid-template-columns menentukan jumlah dan ukuran lebar kolom dalam CSS Grid.",
        },
        {
          id: "opt-justify",
          label: "justify-content",
          isCode: true,
          isCorrect: false,
          feedback:
            "Kurang tepat. justify-content mengatur perataan kisi, bukan mendefinisikan kolom.",
        },
      ],
      hint: "Perhatikan nama properti yang secara eksplisit menyebut 'template-columns'.",
    },
  },
  {
    slug: "layout-positioning",
    questSlug: "quest-layout-positioning",
    questTitle: "Menempatkan Lencana & Bilah Sticky",
    worldSlug: "layout-kingdom",
    worldName: "Layout Kingdom",
    chapterOrder: 4,
    title: "Positioning & Lapisan Elemen",
    estimatedMinutes: 8,
    xpReward: 10,
    storyIntro: {
      settingTag: "MENARA PENGAWAS",
      title: "Mengatur Lapisan Tumpukan, Lencana Pojok, dan Header Sticky",
      narrative:
        "Pengumuman di Menara Pengawas membutuhkan pita penanda 'BARU' tepat di sudut kanan atas kartu serta bilah judul yang tetap menempel saat halaman digulir. Di sinilah aturan CSS position berperan.",
    },
    dialogue: [
      {
        speaker: "Aria",
        role: "Arsitek Tata Letak",
        characterId: "aria",
        text: "Secara default semua elemen memakai position: static. Untuk menempelkan lencana di sudut kartu, jadikan kartunya position: relative agar menjadi jangkar, lalu beri position: absolute pada lencananya!",
      },
      {
        speaker: "Bima",
        role: "Rekan Belajar",
        characterId: "bima",
        text: "Dan jika ingin bilah menu tetap menempel saat user melakukan scroll, cukup pakai position: sticky; top: 0; serta atur z-index agar berada di lapisan paling atas!",
      },
    ],
    objectives: [
      "Memahami hubungan induk position: relative dengan anak position: absolute.",
      "Memakai properti koordinat top dan right untuk menempelkan lencana di sudut kartu.",
      "Menggunakan position: sticky dan z-index agar bilah atas tetap terlihat di lapisan depan.",
    ],
    explanations: [
      {
        heading: "1. Relative Sebagai Jangkar & Absolute di Dalamnya",
        paragraphs: [
          "Elemen berstatus position: absolute mencari induk terdekat yang tidak static (biasanya position: relative) sebagai patokan titik 0,0. Tanpa induk relative, elemen absolute akan melayang keluar kartu mengikuti halaman body.",
        ],
        codeInline: ["position: relative", "position: absolute", "top: 12px", "right: 12px"],
      },
      {
        heading: "2. Sticky Navigation & Lapisan z-index",
        paragraphs: [
          "position: sticky membuat elemen berperilaku normal hingga menyentuh batas scroll (misalnya top: 0;), lalu menempel di layar. Gunakan z-index: 10; (lebih besar dari konten di bawahnya) supaya tidak tertutup oleh elemen lain.",
        ],
        codeInline: ["position: sticky", "top: 0", "z-index"],
        tip: "z-index hanya bekerja pada elemen yang bukan position: static (seperti relative, absolute, fixed, atau sticky).",
      },
    ],
    codeExample: {
      title: "Bilah Sticky & Lencana Pojok di Dalam Kartu",
      caption:
        "Bilah atas menempel dengan sticky, kartu menjadi jangkar relative, dan lencana melayang presisi di sudut kanan atas.",
      htmlCode: `<header class="bilah">Pengumuman Kerajaan</header>
<div class="kartu">
  <span class="lencana">BARU</span>
  <h2>Pesta Panen Musim Ini</h2>
  <p>Datanglah ke alun-alun gerbang utama pukul 09.00.</p>
</div>`,
      cssCode: `.bilah {
  position: sticky;
  top: 0;
  z-index: 10;
  padding: 12px;
  background-color: #1f2937;
}
.kartu {
  position: relative;
  margin-top: 12px;
  padding: 20px;
  border-radius: 12px;
  background-color: #111827;
}
.lencana {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 2;
  padding: 4px 10px;
  border-radius: 999px;
  background-color: #f4c96b;
  color: #1f1605;
}`,
    },
    quickPractice: {
      prompt:
        "Mengapa elemen induk (kartu) perlu diberi position: relative sebelum meletakkan lencana position: absolute di pojok kanan atasnya?",
      options: [
        {
          id: "opt-anchor",
          label: "Agar kartu menjadi batas jangkar koordinat top/right lencana",
          isCorrect: true,
          feedback:
            "Tepat! Elemen absolute mengacu pada induk terdekat yang non-static sehingga tidak keluar dari kartu.",
        },
        {
          id: "opt-color",
          label: "Supaya warna latar kartu otomatis berubah menjadi gelap",
          isCorrect: false,
          feedback:
            "Kurang tepat. position mengatur koordinat letak elemen, bukan warna.",
        },
        {
          id: "opt-grid",
          label: "Karena position: relative otomatis mengubah kartu menjadi Flexbox",
          isCorrect: false,
          feedback:
            "Salah. Pengaturan Flexbox menggunakan display: flex, bukan position.",
        },
      ],
      hint: "Ingat peran induk relative sebagai titik acuan koordinat bagi anak yang absolute.",
    },
  },
];
