import type { PlayerMockProfile } from "@/types/player";

/**
 * Preset data mock pemain aktif (fiktif, tanpa data pribadi nyata) untuk verifikasi Dashboard Fase 4.
 */
export const ACTIVE_PLAYER_MOCK: PlayerMockProfile = {
  id: "mock-active-player",
  presetId: "active",
  displayName: "Petualang Kode",
  roleLabel: "Penjelajah CSS",
  avatarId: "coder-emerald",
  totalXp: 575,
  completedLessonSlugs: [
    "html-struktur-dokumen",
    "html-heading-paragraf",
    "html-link-gambar",
    "html-list",
    "html-semantik-dasar",
    "css-menghubungkan-css",
    "css-selector-dasar",
  ],
  completedQuestSlugs: [
    "quest-html-struktur-dokumen",
    "quest-html-heading-paragraf",
    "quest-html-link-gambar",
    "quest-html-list",
    "quest-html-semantik-dasar",
    "quest-css-menghubungkan-css",
    "quest-css-selector-dasar",
  ],
  worldProgress: [
    {
      worldSlug: "html-village",
      status: "completed",
      completedChapters: 5,
      totalChapters: 5,
    },
    {
      worldSlug: "css-workshop",
      status: "in_progress",
      completedChapters: 2,
      totalChapters: 5,
    },
    {
      worldSlug: "layout-kingdom",
      status: "locked",
      completedChapters: 0,
      totalChapters: 4,
    },
    {
      worldSlug: "responsive-city",
      status: "locked",
      completedChapters: 0,
      totalChapters: 3,
    },
    {
      worldSlug: "creators-realm",
      status: "locked",
      completedChapters: 0,
      totalChapters: 3,
    },
  ],
  activeQuests: [
    {
      questSlug: "quest-css-warna-tipografi",
      lessonSlug: "css-warna-tipografi",
      worldSlug: "css-workshop",
      worldName: "CSS Workshop",
      chapterOrder: 3,
      title: "Color & Typography: Kartu Terbaca Jelas",
      objectiveSummary:
        "Atur warna teks kontras tinggi, warna latar kartu, serta ukuran dan tinggi baris paragraf.",
      xpReward: 50,
      status: "in_progress",
      estimatedMinutes: 8,
    },
    {
      questSlug: "quest-css-box-model",
      lessonSlug: "css-box-model",
      worldSlug: "css-workshop",
      worldName: "CSS Workshop",
      chapterOrder: 4,
      title: "Box Model: Ruang Dalam & Tepi Kartu",
      objectiveSummary:
        "Pahami perbedaan content, padding, border, dan margin untuk menata jarak elemen.",
      xpReward: 50,
      status: "not_started",
      estimatedMinutes: 10,
    },
  ],
  recentAchievements: [
    {
      achievementId: "ach-css-apprentice",
      unlockedAtLabel: "Baru diraih di CSS Workshop",
    },
    {
      achievementId: "ach-world-explorer",
      unlockedAtLabel: "Setelah membuka CSS Workshop",
    },
    {
      achievementId: "ach-html-villager",
      unlockedAtLabel: "Setelah Chapter 5 HTML Village",
    },
    {
      achievementId: "ach-clean-structure",
      unlockedAtLabel: "Setelah Semantic HTML Dasar",
    },
    {
      achievementId: "ach-first-step",
      unlockedAtLabel: "Quest pertama selesai",
    },
  ],
  continueTarget: {
    lessonSlug: "css-warna-tipografi",
    questSlug: "quest-css-warna-tipografi",
    worldSlug: "css-workshop",
    worldName: "CSS Workshop",
    chapterOrder: 3,
    lessonTitle: "Color & Typography",
    summary:
      "Pelajari cara memadukan color, background-color, font-size, dan line-height agar teks nyaman dibaca pemula.",
    xpReward: 50,
    isFirstTimeStart: false,
  },
  nextStep: {
    title: "Lanjutkan ke Color & Typography",
    description:
      "Kamu sudah menguasai selector dasar! Buka Chapter 3 CSS Workshop untuk berlatih memilih warna kontras dan ukuran huruf.",
    actionLabel: "Buka Chapter 3",
    actionHref: "/lessons/css-warna-tipografi",
    badgeLabel: "REKOMENDASI",
  },
};

/**
 * Preset data mock pemain baru (0 XP, belum ada progres) untuk menguji Empty State Dashboard.
 */
export const NEW_PLAYER_MOCK: PlayerMockProfile = {
  id: "mock-new-player",
  presetId: "new",
  displayName: "Pemula Baru",
  roleLabel: "Petualang Pemula",
  avatarId: "coder-sky",
  totalXp: 0,
  completedLessonSlugs: [],
  completedQuestSlugs: [],
  worldProgress: [
    {
      worldSlug: "html-village",
      status: "available",
      completedChapters: 0,
      totalChapters: 5,
    },
    {
      worldSlug: "css-workshop",
      status: "locked",
      completedChapters: 0,
      totalChapters: 5,
    },
    {
      worldSlug: "layout-kingdom",
      status: "locked",
      completedChapters: 0,
      totalChapters: 4,
    },
    {
      worldSlug: "responsive-city",
      status: "locked",
      completedChapters: 0,
      totalChapters: 3,
    },
    {
      worldSlug: "creators-realm",
      status: "locked",
      completedChapters: 0,
      totalChapters: 3,
    },
  ],
  activeQuests: [],
  recentAchievements: [],
  continueTarget: {
    lessonSlug: "html-struktur-dokumen",
    questSlug: "quest-html-struktur-dokumen",
    worldSlug: "html-village",
    worldName: "HTML Village",
    chapterOrder: 1,
    lessonTitle: "Struktur Dokumen HTML",
    summary:
      "Mulai petualangan dari dasar: kenali <!DOCTYPE html>, <html>, <head>, dan <body> sebagai kerangka halaman web.",
    xpReward: 50,
    isFirstTimeStart: true,
  },
  nextStep: {
    title: "Mulai dari HTML Village Chapter 1",
    description:
      "Belum pernah coding sebelumnya? Tidak masalah. Buka pelajaran pertama untuk memahami kerangka dasar HTML secara bertahap.",
    actionLabel: "Mulai Lesson Pertama",
    actionHref: "/lessons/html-struktur-dokumen",
    badgeLabel: "LANGKAH AWAL",
  },
};
