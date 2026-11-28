import type { LevelThreshold } from "@/types/gamification";

/**
 * Konfigurasi aturan reward XP prototype (satu kali per lesson/quest selesai).
 */
export const XP_REWARDS = {
  lessonComplete: 10,
  questComplete: 50,
} as const;

/**
 * Tabel ambang level progresif pemain pemula.
 */
export const LEVEL_THRESHOLDS: readonly LevelThreshold[] = [
  { level: 1, minXp: 0, title: "Pendatang Baru" },
  { level: 2, minXp: 150, title: "Perakit Tag HTML" },
  { level: 3, minXp: 350, title: "Penata Gaya CSS" },
  { level: 4, minXp: 600, title: "Arsitek Layout" },
  { level: 5, minXp: 900, title: "Kreator Web Pemula" },
  { level: 6, minXp: 1250, title: "Arsitek Responsif" },
  { level: 7, minXp: 1550, title: "Master Kreator Web" },
];
