# Laporan QA, Security, dan Accessibility — Fase 14 (Release Candidate)

**Tanggal Verifikasi:** 28 November 2026  
**Target Aplikasi:** `kgs_web` (Next.js 16.4.6 + React 19.3.0 + Prisma 6.19.3 + SQLite lokal)  
**Lingkungan Uji:** Build produksi terisolasi (`next start -p 3059 -H 127.0.0.1` + `prisma/e2e-verify.db`), Vitest 4.1.12, ESLint 9, TypeScript 5, dan Chromium Playwright headless.

---

## 1. Ringkasan Eksekutif

Platform pembelajaran HTML & CSS interaktif telah melalui audit keamanan, pengujian otomatis unit/integrasi, verifikasi aksesibilitas WCAG 2.1 AA, responsivitas empat ukuran viewport, serta inspeksi visual antarmuka. Seluruh 28 kasus uji Vitest (6 berkas), `eslint`, `tsc --noEmit`, `next build`, pemindaian rahasia pada `.next/static`, serta pemeriksaan E2E Playwright dinyatakan **lulus** pada komposisi kode terakhir.

---

## 2. Perbaikan Keamanan, Bug, & Aksesibilitas yang Diselesaikan

| ID | Kategori | Masalah / Risiko Awal | Perbaikan yang Diterapkan | Verifikasi |
| :--- | :--- | :--- | :--- | :--- |
| **SEC-01** | Security Headers | Respon dokumen belum menyematkan security headers standar di konfigurasi Next.js. | Menambahkan `async headers()` pada `next.config.ts` untuk `/:path*`: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `X-DNS-Prefetch-Control: off`. | Terbukti pada respon `GET /` oleh Playwright (`home_headers_ok: true`); `/api/v1/auth/me` membawa `Cache-Control: no-store`. |
| **SEC-02** | Rate Limiting | Rate limiter memori belum membatasi/membersihkan bucket kedaluwarsa (`buckets.size`) dan endpoint `POST /api/v1/progress/merge-guest` belum memiliki kuota sendiri. | Menambahkan `MAX_TRACKED_BUCKETS = 5_000`, `pruneExpired()`, `RATE_LIMIT_QUOTAS.guestMerge` (20 permintaan / 15 menit) serta `RATE_LIMIT_QUOTAS.adminMutation` di `lib/server/rate-limit.ts`, dan menerapkannya pada `app/api/v1/progress/merge-guest/route.ts`. | Unit test `tests/qa-security.test.ts` lulus; uji live `POST /api/v1/auth/login` mengembalikan `401` sebanyak 10x lalu `429 RATE_LIMITED` (`Retry-After: 900`). |
| **SEC-03** | CSS Breakout Sanitization | Uji QA menemukan `sanitizeEvaluatorInputs` di `lib/sandbox.ts` hanya mengganti `/<\/style/gi` sekali pada CSS sehingga pola `</style><script>...</script>` atau nested `</styl</style>e>` masih dapat menyisakan `<script` atau membentuk `</style>` lagi, serta tidak menandai `hasBlockedScriptTag` / `hasBlockedUnsafeMarkup` bila payload hanya berada di CSS. | Memperbarui `sanitizeEvaluatorInputs` untuk menghapus `<script>` berpasangan/stray di CSS, melakukan loop penghapusan `/<\/\s*style\b[^>]*>/gi` & `/<\/style/gi` sampai konvergen, serta menandai `hasBlockedScriptTag` & `hasBlockedUnsafeMarkup` dari input CSS maupun HTML. | Terbukti pada `tests/qa-security.test.ts` dan injeksi payload XSS langsung di `/play/quest-html-struktur-dokumen`. |
| **BUG-01** | UI HUD Desktop | Pada lebar `1440px` saat tautan `Admin CMS` atau tombol tamu tampil, `BrandMark` terpotong menjadi `"Belajar HT..."`. | Menambahkan `shrink-0` & `whitespace-nowrap` pada `components/hud/brand-mark.tsx` serta menyesuaikan visibilitas chip profil di `components/hud/hud-player-stats.tsx` dari `xl:flex` ke `2xl:flex`. | Inspeksi visual `qa-hud-admin-1440-fixed.png` dan pemeriksaan `scrollWidth <= clientWidth` pada seluruh rute `1440×900`. |
| **BUG-02** | Admin CMS UX | Tab `Story Lesson` dan `Coding Quest` di `/admin` memilih chapter pertama yang belum memiliki lesson/quest saat `initialLessonId`/`initialQuestId` bernilai `null`. | Mengubah pencarian default di `components/admin/lesson-editor-panel.tsx` dan `components/admin/quest-editor-panel.tsx` agar hanya mencocokkan ID jika non-null, sehingga default jatuh ke opsi chapter pertama (`HTML Village · Ch 1`). | Terbukti di Playwright saat membuka tab `Story Lesson` dan `Coding Quest` di `/admin`. |
| **A11Y-01** | Keyboard & Form Labels | Halaman `/login` dan `/register` belum memiliki skip-link, dan sejumlah input form Admin CMS hanya memakai sibling `<label>` tanpa asosiasi programatik. | Menambahkan `<a href="#main-content" className="skip-link">` + `id="main-content"` di `app/login/page.tsx` dan `app/register/page.tsx`, serta menautkan `<label>`, `htmlFor`/`id`, atau `aria-label` di `world-chapter-manager.tsx`, `lesson-editor-panel.tsx`, dan `quest-editor-panel.tsx`. | Terverifikasi pada pemeriksaan DOM semantik di `/login`, `/register`, serta modal/tab Admin CMS. |

---

## 3. Hasil Pengujian Otomatis & Build Produksi

Seluruh perintah berikut dijalankan setelah suntingan kode final dan keluar dengan kode `0`:

| Pemeriksaan | Perintah | Hasil Observasi |
| :--- | :--- | :--- |
| **Unit & Integration Test** | `npm test` (`vitest run`) | **6 berkas lulus, 28/28 pengujian lulus** (`qa-security.test.ts`: 4, `backend-api.test.ts`: 4, `admin-api.test.ts`: 3, `api-client.test.ts`: 4, `evaluator.test.ts`: 7, `gamification-store.test.ts`: 6). *Catatan teknis:* `vitest.config.ts` dikonfigurasi dengan `hookTimeout: 30_000` dan `fileParallelism: false` agar hook `prisma migrate deploy` + seed SQLite antar berkas tidak saling berebut proses di Windows. |
| **Linter** | `npm run lint` (`eslint`) | **0 error, 0 warning.** |
| **TypeScript Check** | `npm run typecheck` (`tsc --noEmit`) | **0 type error.** |
| **Production Build** | `npm run build` (`next build`) | **Berhasil** (54 rute static/partial pre-render serta seluruh 26 API Route Handlers `/api/v1/*`). |
| **Client Secret Audit** | `rg -n 'AUTH_SECRET\|DATABASE_URL\|DemoBelajar123\|passwordHash\|SESSION_SECRET' .next/static` | **`CLEAN_ZERO_SECRETS_FOUND`** (tidak ada kebocoran kredensial, password seed, atau secret di bundle klien). |

---

## 4. Hasil Audit Dependensi (`npm audit`)

Pemeriksaan dengan `npm audit --omit=dev --json` mencatat struktur berikut:
- **Runtime `dependencies` (`prod: 78`):** **0 kerentanan** pada paket runtime aplikasi (`next`, `react`, `react-dom`, `@prisma/client`, `zod`, `@codemirror/*`, `@lezer/highlight`, `lucide-react`).
- **Advisory pada CLI `prisma` (`devDependencies`):** `npm audit --omit=dev` tetap melaporkan 4 advisory tingkat `high` yang seluruhnya berada di bawah paket CLI pengembangan `prisma@^6.19.3` (`@prisma/config` -> `deepmerge-ts <8.0.0`, `effect <=3.22.0`). Perbaikan otomatis memerlukan upgrade mayor breaking ke `prisma@7.10.1`. Karena `prisma` hanya berada di `devDependencies` (bukan runtime aplikasi web) dan migrasi ke Prisma 7 berisiko breaking pada konfigurasi v6 yang sudah teruji, versi `^6.19.3` dipertahankan untuk rilis MVP dan dicatat untuk evaluasi pasca-rilis.

---

## 5. Hasil Verifikasi E2E Keamanan, Aksesibilitas, & Responsivitas (Playwright)

Pengujian dijalankan terhadap production server terisolasi (`next start -p 3059 -H 127.0.0.1` dengan DB seed bersih `prisma/e2e-verify.db`):

### A. Keamanan Runtime
- **HTTP Headers (`GET /` & `GET /api/v1/auth/me`):** Seluruh header hardening `SEC-01` hadir dan `Cache-Control` API menyertakan `no-store`.
- **Rate Limiting (`POST /api/v1/auth/login`):** 10 percobaan gagal berturut-turut untuk email terisolasi mengembalikan `401`, dan percobaan ke-11 diblokir dengan `429 RATE_LIMITED` serta header `Retry-After: 900`.
- **Isolasi XSS Playground (`/play/quest-html-struktur-dokumen`):** Menyuntikkan `<img src="x" onerror="window.__xss=1">`, `<script>window.__xss=2;</script>`, `<svg onload="window.__xss=3"></svg>`, dan `<a href="javascript:alert(1)">`:
  - `window.__xss` tetap `undefined` (nol eksekusi skrip di halaman maupun iframe).
  - Live preview terisolasi dalam `<iframe sandbox="">` dan banner `[data-testid="evaluator-security-warning"]` tampil pada toolbar preview maupun panel hasil evaluator.
  - Tidak ada error konsol atau `pageerror` tak terduga selama skenario normal maupun evaluasi sandbox.

### B. Aksesibilitas (WCAG 2.1 AA)
- **Rasio Kontras (`tests/qa-security.test.ts`):** Seluruh 11 pasangan warna inti tema gelap + teks tombol/badge (`text`, `muted`, `primary-ink/primary`, `secondary-ink/secondary`, `gold-ink/gold`, `purple-ink/purple`, `danger/bg`, `danger/danger-surface`) terukur memenuhi `>= 4.5:1`.
- **Struktur Semantik DOM (11 rute aktif):** `lang="id"` pada `<html>`, tepat 1 `<main>` terlihat per rute, minimal 1 `<h1>` terlihat, seluruh `<img>` terlihat memiliki atribut `alt`, seluruh `<button>` dan `<a>` memiliki nama aksesibel, serta seluruh `<input>`/`<select>`/`<textarea>` terlihat di halaman publik, autentikasi, maupun Admin CMS (termasuk modal World) memiliki label aksesibel.
- **Navigasi Keyboard & Focus Restoration:**
  - `Tab` pertama di `/login`, `/register`, dan `/dashboard` memfokuskan `.skip-link` (*"Lewati ke konten utama"*) dengan kontras jelas.
  - Tombol `Escape` menutup modal World di `/admin` dan `HudMobileDrawer` di `375px` serta mengembalikan fokus tepat ke tombol pemicunya.
  - Pada Coding Playground, `Tab` keluar dengan bersih dari editor HTML (`index.html`) ke editor CSS (`style.css`), lalu ke kontrol berikutnya tanpa jebakan keyboard.
- **Prefers Reduced Motion (`375×812`):** Dengan emulasi `reduced_motion="reduce"`, seluruh elemen sampel pada `/worlds` memiliki `animationDuration` dan `transitionDuration` `<= 0.011s` dan overflow horizontal `0px`.

### C. Responsivitas Lintas Viewport & Pemulihan Kegagalan API
- **Empat Ukuran Layar (`1440×900`, `1280×800`, `768×1024`, `375×812`):** Seluruh 9 rute terautentikasi (`/` s.d. `/admin`) tercatat memiliki overflow horizontal `<= 1px` tanpa kerusakan tata letak.
- **Simulasi HTTP `500` & Tombol "Coba Lagi":** Intersepsi kegagalan `500` pertama pada `/worlds` (`GET /api/v1/worlds`) dan `/achievements` (`GET /api/v1/achievements`) menampilkan UI error + tombol `Coba Lagi`, dan pemanggilan ulang memulihkan daftar data secara bersih tanpa data palsu.

---

## 6. Catatan Keterbatasan Non-Blokir (Untuk Tahap Deployment / Pasca-MVP)

1. **In-Memory Rate Limiter pada Single-Node:** `serverRateLimiter` efektif untuk server single-node/dev, namun pada deployment serverless/multi-instance perlu dipasangkan rate limiting terpusat (mis. Redis / Vercel Edge Firewall) pada Fase 15/produksi penuh.
2. **Audit Dev-Only `prisma` CLI:** Sebagaimana tercatat pada Bagian 4, upgrade `prisma` CLI ke v7+ dijadwalkan sebagai task pemeliharaan terpisah di luar scope MVP.
