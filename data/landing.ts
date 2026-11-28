export interface LandingNavItem {
  id: string;
  href: string;
  label: string;
}

export interface HeroHighlight {
  id: string;
  label: string;
  detail: string;
}

export interface LearningFeatureItem {
  id: string;
  badge: string;
  title: string;
  description: string;
  accent: "primary" | "secondary" | "gold" | "purple";
  iconName: "book-open" | "code-2" | "check-circle" | "trophy";
}

export interface HowToPlayStep {
  stepNumber: string;
  keyLabel: string;
  title: string;
  description: string;
  accent: "primary" | "secondary" | "purple" | "gold";
  iconName: "compass" | "sparkles" | "terminal" | "rocket";
}

export interface PreviewCriterion {
  id: string;
  label: string;
  hint: string;
  passedInStarter: boolean;
  passedInCompleted: boolean;
}

export interface PlaygroundPreviewPreset {
  id: string;
  worldLabel: string;
  title: string;
  questBrief: string;
  xpReward: number;
  htmlCode: string;
  starterCss: string;
  completedCss: string;
  criteria: readonly PreviewCriterion[];
}

export const LANDING_NAV_ITEMS: readonly LandingNavItem[] = [
  { id: "fitur", href: "#fitur", label: "Fitur" },
  { id: "dunia", href: "#dunia", label: "Dunia Belajar" },
  { id: "cara-bermain", href: "#cara-bermain", label: "Cara Bermain" },
  { id: "playground", href: "#playground", label: "Playground" },
];

export const HERO_HIGHLIGHTS: readonly HeroHighlight[] = [
  { id: "free", label: "100% Gratis", detail: "Materi inti tanpa langganan" },
  { id: "no-setup", label: "Tanpa Instalasi", detail: "Langsung praktik di browser" },
  { id: "structured", label: "5 Dunia Terstruktur", detail: "Dari tag dasar ke mini website" },
];

export const LEARNING_FEATURES: readonly LearningFeatureItem[] = [
  {
    id: "story-context",
    badge: "CERITA",
    title: "Cerita & Dialog Ramah Pemula",
    description:
      "Setiap konsep HTML dan CSS dikenalkan lewat situasi cerita singkat sehingga pemula paham fungsi tag sebelum menulis kode.",
    accent: "purple",
    iconName: "book-open",
  },
  {
    id: "split-playground",
    badge: "PRAKTIK",
    title: "Editor HTML & CSS + Live Preview",
    description:
      "Tulis HTML dan CSS di panel terpisah lalu lihat hasilnya seketika di preview terisolasi tanpa perlu setup editor lokal.",
    accent: "secondary",
    iconName: "code-2",
  },
  {
    id: "guided-feedback",
    badge: "PETUNJUK",
    title: "Evaluasi Per Kriteria & Petunjuk",
    description:
      "Saat hasil belum tepat, sistem menjelaskan kriteria mana yang kurang beserta langkah perbaikan tanpa sekadar menampilkan error mentah.",
    accent: "primary",
    iconName: "check-circle",
  },
  {
    id: "visible-progress",
    badge: "PROGRES",
    title: "XP, Level & Achievement",
    description:
      "Pantau perjalananmu dari HTML Village hingga CSS Workshop lewat Game HUD, target chapter, dan lencana pencapaian yang jelas.",
    accent: "gold",
    iconName: "trophy",
  },
];

export const HOW_TO_PLAY_STEPS: readonly HowToPlayStep[] = [
  {
    stepNumber: "01",
    keyLabel: "Explore",
    title: "Pilih Dunia Belajar",
    description:
      "Buka peta petualangan mulai dari HTML Village, lihat target chapter, dan pahami apa yang akan kamu bangun.",
    accent: "primary",
    iconName: "compass",
  },
  {
    stepNumber: "02",
    keyLabel: "Learn",
    title: "Ikuti Cerita & Contoh Visual",
    description:
      "Baca penjelasan singkat dengan Bahasa Indonesia yang sederhana, lengkap dengan contoh kode dan hasil visualnya.",
    accent: "purple",
    iconName: "sparkles",
  },
  {
    stepNumber: "03",
    keyLabel: "Practice",
    title: "Uji Kode di Coding Playground",
    description:
      "Selesaikan quest dengan mengedit HTML dan CSS terpisah, lihat live preview, dan periksa tiap kriteria dengan petunjuk.",
    accent: "secondary",
    iconName: "terminal",
  },
  {
    stepNumber: "04",
    keyLabel: "Create",
    title: "Raih XP & Bangun Karya",
    description:
      "Kumpulkan XP dari quest yang selesai, buka dunia berikutnya, dan rangkai halaman web pertamamu sendiri.",
    accent: "gold",
    iconName: "rocket",
  },
];

export const PLAYGROUND_PREVIEW_PRESETS: readonly PlaygroundPreviewPreset[] = [
  {
    id: "kartu-desa",
    worldLabel: "HTML Village • Quest 01",
    title: "Kartu Pengumuman Desa",
    questBrief:
      "Ubah teks pengumuman sederhana menjadi kartu yang rapi dengan judul cerah dan latar gelap khas tema aplikasi.",
    xpReward: 50,
    htmlCode: `<section class="kartu-desa">
  <span class="tag">DESA HTML</span>
  <h1>Selamat Datang di HTML Village</h1>
  <p>Tag h1 dipakai untuk judul utama, sedangkan p untuk paragraf isi.</p>
</section>`,
    starterCss: `.kartu-desa {
  font-family: system-ui, sans-serif;
  color: #E5E7EB;
}`,
    completedCss: `.kartu-desa {
  font-family: system-ui, sans-serif;
  background-color: #1F2937;
  border: 2px solid #69D391;
  border-radius: 14px;
  padding: 20px;
  color: #F9FAFB;
}

.tag {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  background-color: #69D391;
  color: #0B1F14;
  font-size: 11px;
  font-weight: 700;
}

.kartu-desa h1 {
  margin: 12px 0 8px;
  font-size: 20px;
  color: #F4C96B;
}

.kartu-desa p {
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: #D1D5DB;
}`,
    criteria: [
      {
        id: "dom-heading",
        label: "Struktur kartu memiliki 1 elemen <h1> dan <p>",
        hint: "Pastikan judul utama berada di dalam <h1> dan isi keterangan di dalam <p>.",
        passedInStarter: true,
        passedInCompleted: true,
      },
      {
        id: "bg-card",
        label: "Kartu memakai background gelap (#1F2937) dan border hijau",
        hint: "Tambahkan background-color: #1F2937 dan border pada selector .kartu-desa.",
        passedInStarter: false,
        passedInCompleted: true,
      },
      {
        id: "padding-card",
        label: "Isi kartu memiliki ruang dalam (padding: 20px)",
        hint: "Gunakan properti padding agar teks tidak menempel ke tepi kartu.",
        passedInStarter: false,
        passedInCompleted: true,
      },
    ],
  },
  {
    id: "warna-tipografi",
    worldLabel: "CSS Workshop • Quest 03",
    title: "Kontras Warna & Tipografi",
    questBrief:
      "Rapikan tombol dan keterbacaan paragraf dengan ukuran huruf yang nyaman serta warna teks kontras tinggi.",
    xpReward: 50,
    htmlCode: `<article class="catatan">
  <h2>Tips Memilih Warna</h2>
  <p>Teks terang di atas latar gelap mudah dibaca saat jarak baris cukup lega.</p>
  <a class="tombol" href="#preview">Baca Materi</a>
</article>`,
    starterCss: `.catatan {
  font-family: system-ui, sans-serif;
  color: #9CA3AF;
}

.tombol {
  color: #78BCEB;
}`,
    completedCss: `.catatan {
  font-family: system-ui, sans-serif;
  background-color: #1F2937;
  border: 1px solid #374151;
  border-radius: 14px;
  padding: 20px;
  color: #F9FAFB;
}

.catatan h2 {
  margin: 0 0 8px;
  font-size: 19px;
  color: #78BCEB;
}

.catatan p {
  margin: 0 0 16px;
  font-size: 14px;
  line-height: 1.65;
  color: #E5E7EB;
}

.tombol {
  display: inline-block;
  padding: 9px 14px;
  border-radius: 10px;
  background-color: #69D391;
  color: #0B1F14;
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
}`,
    criteria: [
      {
        id: "heading-color",
        label: "Judul <h2> memakai warna aksen biru (#78BCEB)",
        hint: "Atur properti color pada selector .catatan h2.",
        passedInStarter: false,
        passedInCompleted: true,
      },
      {
        id: "line-height",
        label: "Paragraf memiliki line-height >= 1.6 agar nyaman dibaca",
        hint: "Tambahkan line-height: 1.65 pada .catatan p.",
        passedInStarter: false,
        passedInCompleted: true,
      },
      {
        id: "button-contrast",
        label: "Tombol memakai teks gelap di atas latar hijau #69D391",
        hint: "Kombinasikan background-color: #69D391 dengan color: #0B1F14.",
        passedInStarter: false,
        passedInCompleted: true,
      },
    ],
  },
  {
    id: "box-model",
    worldLabel: "CSS Workshop • Quest 04",
    title: "Memahami Box Model",
    questBrief:
      "Atur padding, border, dan margin agar dua kotak quest memiliki jarak bernapas dan tidak saling bertumpuk.",
    xpReward: 50,
    htmlCode: `<div class="wadah">
  <div class="kotak">Kotak A: Padding memberi ruang di dalam.</div>
  <div class="kotak sorot">Kotak B: Margin memberi jarak di luar.</div>
</div>`,
    starterCss: `.wadah {
  font-family: system-ui, sans-serif;
}

.kotak {
  background-color: #283449;
  color: #F9FAFB;
}`,
    completedCss: `.wadah {
  font-family: system-ui, sans-serif;
  background-color: #111827;
  padding: 14px;
  border-radius: 12px;
}

.kotak {
  background-color: #1F2937;
  color: #F9FAFB;
  padding: 14px 16px;
  margin-bottom: 12px;
  border: 2px solid #78BCEB;
  border-radius: 10px;
  font-size: 13px;
}

.kotak.sorot {
  margin-bottom: 0;
  border-color: #F4C96B;
  color: #F4C96B;
}`,
    criteria: [
      {
        id: "box-padding",
        label: "Setiap .kotak memiliki padding dalam minimal 14px",
        hint: "Gunakan padding: 14px 16px pada .kotak.",
        passedInStarter: false,
        passedInCompleted: true,
      },
      {
        id: "box-border",
        label: "Setiap .kotak memiliki garis tepi (border 2px solid)",
        hint: "Tambahkan border: 2px solid #78BCEB.",
        passedInStarter: false,
        passedInCompleted: true,
      },
      {
        id: "box-margin",
        label: "Terdapat jarak antar kotak menggunakan margin-bottom",
        hint: "Beri margin-bottom: 12px pada kotak pertama.",
        passedInStarter: false,
        passedInCompleted: true,
      },
    ],
  },
];

export { buildSafePreviewDocument, type SafePreviewOptions } from "@/lib/sandbox";
