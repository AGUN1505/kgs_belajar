# Panduan Singkat Design System

Dokumen ini menjelaskan cara memakai token visual, tipografi, dan komponen UI dasar yang dibangun pada **Fase 2**.

Pratinjau interaktif tersedia di rute **`/design-system`** (jalankan `npm run dev` lalu buka `http://localhost:3000/design-system`).

---

## 1. Token Warna (`app/globals.css`)

Seluruh warna didefinisikan di `:root` dan dipetakan ke utilitas Tailwind CSS v4 melalui `@theme inline`.

| Class Tailwind | Nilai | Penggunaan |
| :--- | :--- | :--- |
| `bg-bg` | `#111827` | Latar utama halaman |
| `bg-surface` | `#1F2937` | Kartu, panel materi, HUD |
| `bg-surface-elevated` | `#283449` | Dialog, panel aktif, dropdown |
| `bg-primary` / `text-primary` | `#69D391` | CTA utama, progres selesai, status lulus |
| `text-primary-ink` | `#0B1F14` | **Wajib** untuk teks di atas latar `bg-primary` |
| `text-secondary` | `#78BCEB` | Aksen sekunder, focus ring (`--color-focus-ring`), tautan info |
| `text-gold` / `bg-gold` | `#F4C96B` | XP, level, achievement (gunakan `text-gold-ink` `#1F1605` di atas `bg-gold`) |
| `text-purple` | `#A78BFA` | Aksen cerita / penanda chapter & quest |
| `text-text` | `#F9FAFB` | Teks utama |
| `text-muted` | `#A1AAB8` | Teks sekunder dan metadata |

---

## 2. Tipografi (`app/layout.tsx`)

- `font-sans` (**Plus Jakarta Sans**): Default pada `<body>`, dipakai untuk seluruh teks UI, judul, dan materi belajar (minimal `16px` untuk isi bacaan).
- `font-mono` (**JetBrains Mono**): Untuk blok kode, nama tag HTML, dan properti CSS.
- `font-pixel` (**Silkscreen**): **Hanya** untuk label HUD pendek, badge angka (`+50 XP`, `LVL 2`, `CHAPTER 01`). Jangan dipakai untuk kalimat panjang.

---

## 3. Aksesibilitas & Reduced Motion

- `:focus-visible` memakai outline `2px solid #78BCEB` dengan `outline-offset: 2px`.
- `@media (prefers-reduced-motion: reduce)` otomatis mematikan `scroll-behavior: smooth` dan memangkas animasi serta transisi CSS.
- Gunakan `StatusBadge` untuk status pembelajaran (`completed`, `available`, `in_progress`, `locked`, `passed`, `failed`, `coming_soon`) karena selalu menyertakan **warna + ikon + label teks**.

---

## 4. Contoh Penggunaan Primitif (`components/ui/` & `components/hud/`)

```tsx
import {
  Button,
  ButtonLink,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  ProgressBar,
  StatusBadge,
} from "@/components/ui";
import { BrandMark, HudBar, HudNavLink, HudStatPill } from "@/components/hud";
```

### Aturan Penting
1. Gunakan `ButtonLink` untuk navigasi antarhalaman dengan Next `<Link>`. Jika route tujuan belum tersedia, berikan prop `disabled` agar tampil jujur non-interaktif, bukan link mati.
2. Gunakan `HudNavLink` di dalam `HudBar` / `HudMobileDrawer` untuk navigasi game HUD. `HudMobileDrawer` dan `Dialog` sudah dilengkapi cleanup `useLayoutEffect` agar tertutup saat Next.js `<Activity>` menyembunyikan rute.
3. Jangan membuat logic evaluasi quest atau data mock kurikulum di dalam komponen `components/ui/*`.
