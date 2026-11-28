# Arsitektur Teknis Backend — Platform Belajar HTML & CSS

Dokumen ini disusun pada **Fase 10 — Backend Discovery dan Approval Gate** sebagai cetak biru resmi sebelum implementasi backend dimulai pada Fase 11–13. Tidak ada kode server, ORM, ataupun database yang dipasang sebelum pemilik produk menyetujui dokumen ini (**Checkpoint 10**).

---

## 1. Keputusan Stack & Kebijakan Produk (Hasil Konfirmasi Pemilik Produk)

| Dimensi Arsitektur | Keputusan Disetujui | Dasar Pemilihan |
| :--- | :--- | :--- |
| **Runtime API** | **Next.js App Router API Route Handlers** (`/api/v1/*`) | Satu codebase TypeScript bersama frontend `Next.js 16.4.6`, berbagi tipe domain, validator `zod`, dan deploy atomic di Vercel. |
| **ORM** | **Prisma ORM** | Skema deklaratif, migrasi terversi (`prisma migrate`), type-safety penuh di TypeScript, dan transaksi atomik (`prisma.$transaction`). |
| **Database Dev (Fase 11–12)** | **SQLite lokal** (`prisma/dev.db`, dikecualikan dari Git) | Gratis, zero setup, tidak bergantung pada layanan cloud atau kontainer lokal, serta portabel penuh ke PostgreSQL. |
| **Target Database Produksi** | **PostgreSQL terkelola** (mis. Neon / Vercel Postgres) saat deploy | Portabilitas langsung dari model Prisma SQLite → PostgreSQL tanpa mengubah bisnis logika (hanya switch `provider` & koneksi saat siap rilis; tanpa biaya otomatis di Fase 10–11). |
| **Autentikasi & Sesi** | **Email + Password** + HTTP-only server-side session cookie (`scrypt` via `node:crypto`) | Bebas ketergantungan native C++ `bcrypt` di Windows/serverless, serta mudah mencabut sesi saat logout atau session expiry. |
| **Akses Pengunjung Tamu (Guest)** | **Boleh mencoba Lesson/Quest awal tanpa login**, lalu progres lokal digabung otomatis saat daftar/login | Mempertahankan friksi rendah pada pemula sekaligus mencegah hilangnya progres `localStorage` (`kgs_frontend_progress_v1`). |
| **Kebijakan Penyimpanan Kode** | Menyimpan **kode HTML/CSS terakhir (latest draft)** & **snapshot kode lulus (passing snapshot)** per quest (`<= 20.000` karakter/tab) | Memungkinkan pengguna melanjutkan coding lintas perangkat dan meninjau ulang kode solusi terbaik mereka. |
| **Admin Panel (Fase 13)** | **Termasuk dalam cakupan MVP** (CRUD World, Chapter, Lesson, Quest, QuestTestCase dengan role `ADMIN` & preview `DRAFT`/`PUBLISHED`) | Konten kurikulum dapat ditambah/diperbaiki lewat UI admin tanpa mengubah source code manual. |

---

## 2. Keterhubungan Kebutuhan Backend ke PRD

| Requirement PRD | Kebutuhan Backend yang Menjawabnya | Modul & Endpoint Terkait |
| :--- | :--- | :--- |
| **PRD P1 — Registrasi/Login & Session** | Registrasi, login, logout, verifikasi sesi server, pencabutan sesi, serta profil aman tanpa ekspos password hash. | `POST /api/v1/auth/*`, model `User` & `Session` |
| **PRD 8.2, 8.7 & P1 — Profil & Progres Belajar** | Penyimpanan profil (`displayName`, `roleLabel`, `avatarId`, `bio`), status per lesson/quest/dunia, dan riwayat penyelesaian persisten lintas perangkat. | `/api/v1/profile`, `/api/v1/progress/*`, `LessonProgress` |
| **PRD 8.5–8.6 & P1 — Submission & Hasil Quest** | Penyimpanan draft HTML/CSS terbaru, rekaman kelulusan + snapshot kode lulus per quest, dan metadata ringkasan test case lolos/gagal. | `/api/v1/quests/[questSlug]/draft`, `/submit`, `QuestSubmission` |
| **PRD 17 & P1 — XP, Level, Achievement Idempotent** | Kalkulasi XP, level, pembukaan achievement, serta pencatatan `XPTransaction` dalam transaksi database atomik dengan `idempotencyKey` unik. | `XPTransaction`, `UserAchievement`, `lib/server/gamification-service.ts` |
| **PRD 7 & 19 #5 — Kurikulum & Dunia Terstruktur** | Katalog 5 dunia (`HTML Village`, `CSS Workshop`, dan pratinjau `Layout Kingdom`, `Responsive City`, `Creator's Realm`), chapter, lesson, quest, serta test case dari database (di-seed awal dari kurikulum Fase 6–9). | `/api/v1/worlds`, `/api/v1/lessons/*`, `/api/v1/quests/*` |
| **PRD 11 — Keamanan & Isolasi Eksekusi** | Client sandbox (`<iframe sandbox="">` & evaluator `allow-scripts` terisolasi) + sanitasi & validasi input server-side (`zod`, batas `20.000` karakter, proteksi XSS/IDOR/CSRF/rate-limit). | `lib/sandbox.ts`, `lib/server/security.ts` |
| **PRD 19 #8 — Admin Panel (Fase 13)** | Role-based access control (`ADMIN` vs `LEARNER`), CRUD entitas kurikulum, `publishStatus` (`DRAFT`/`PUBLISHED`), dan proteksi `Restrict` agar konten terpakai tidak merusak progres user. | `/api/v1/admin/*` |

---

## 3. Diagram Arsitektur Sistem End-to-End

```mermaid
flowchart LR
  subgraph Browser["Client Browser (Next.js App Router)"]
    UI["Halaman & Komponen UI"]
    CM["CodeMirror 6 (Lazy Dynamic)"]
    PrevIframe["Live Preview (iframe sandbox polos)"]
    EvalIframe["Evaluator (iframe allow-scripts, no allow-same-origin)"]
    LocalDraft["Guest Storage (localStorage v1)"]
  end

  subgraph ApiLayer["Next.js Route Handlers (/api/v1/*)"]
    AuthGuard["Auth & Role Guard (HTTP-only Cookie + Origin Check + Rate Limit)"]
    ZodVal["Validasi Schema (Zod + Batas Panjang 20.000)"]
  end

  subgraph ServiceLayer["Domain Services (Server-Only)"]
    AuthSvc["Auth Service (scrypt + Session Hash)"]
    CurriculumSvc["Curriculum & Admin Service"]
    ProgressSvc["Idempotent Progress & XP Engine (Transaction)"]
  end

  subgraph StorageLayer["Data Persistence (Prisma ORM)"]
    PrismaClient["Prisma Client"]
    DevDB[("SQLite Lokal (Fase 11-12)")]
    ProdDB[("PostgreSQL Terkelola (Deploy Vercel)")]
  end

  UI --> CM
  CM --> PrevIframe
  CM --> EvalIframe
  UI -->|"Tamu (sebelum login)"| LocalDraft
  UI -->|"HTTPS + Cookie Sesi"| AuthGuard
  AuthGuard --> ZodVal
  ZodVal --> AuthSvc
  ZodVal --> CurriculumSvc
  ZodVal --> ProgressSvc
  AuthSvc --> PrismaClient
  CurriculumSvc --> PrismaClient
  ProgressSvc --> PrismaClient
  PrismaClient --> DevDB
  PrismaClient -. "Switch provider saat deploy" .-> ProdDB
```

---

## 4. Alur Otoritatif Evaluator Client vs Persistence Server

1. **Eksekusi & Pengujian DOM/CSS tetap di Sandbox Client:**
   - Kode HTML & CSS pengguna **tidak pernah** dieksekusi di runtime Node.js server (mencegah SSRF, RCE, dan beban CPU headless browser di serverless Vercel).
   - Browser menjalankan `evaluateQuestInSandbox` di iframe terisolasi (`sandbox="allow-scripts"` tanpa `allow-same-origin`) dengan skrip statis terstruktur.
2. **Server Memverifikasi Integritas Metadata Submission:**
   - Saat klien memanggil `POST /api/v1/quests/[questSlug]/submit`, server melakukan:
     1. Memeriksa autentikasi (`userId` dari sesi server, bukan dari payload body) & memastikan dunia terkait sudah terbuka (`CSS Workshop` terbuka bila seluruh quest `HTML Village` user sudah selesai).
     2. Memvalidasi & mensanitasi `htmlCode` dan `cssCode` (`<= 20.000` karakter masing-masing, sanitasi markup berbahaya via `sanitizeEvaluatorInputs`).
     3. Memeriksa daftar `testResults` yang dikirim terhadap katalog `QuestTestCase` resmi milik `questSlug` di database (memastikan seluruh ID test case wajib hadir, valid, dan berstatus `"passed"` — mencegah klien memanipulasi daftar parsial atau mengklaim XP untuk quest terkunci).
     4. Menjalankan **`prisma.$transaction`** secara atomik: menyimpan/memperbarui `QuestSubmission`, memeriksa `XPTransaction` dengan kunci unik `quest:<questId>` dan `achievement:<achievementId>` untuk menjamin **0 duplikasi XP**, serta mengembalikan ringkasan `totalXp`, `level`, `newlyUnlockedAchievements`, dan status dunia terbaru.

---

## 5. Alur Guest-to-Auth Merge (Pengalaman Tamu ke Akun Terdaftar)

1. Pengunjung tanpa login dapat langsung menjelajahi Landing Page, mencoba Story Lesson, dan menyelesaikan Quest awal di browser menggunakan penyimpanan sementara `localStorage` (`kgs_frontend_progress_v1`).
2. Saat pengunjung memutuskan **Daftar** atau **Masuk**, klien membaca daftar slug lesson/quest yang telah selesai di browser lokal beserta draft kode terakhir, lalu mengirim payload ringkas ke **`POST /api/v1/progress/merge-guest`** setelah login/registrasi sukses:
   - Server **mengabaikan** angka `totalXp`, `level`, maupun daftar achievement mentah yang dikirim dari browser.
   - Server hanya memvalidasi daftar `completedLessonSlugs`, `completedQuestSlugs`, dan `drafts` terhadap aturan kurikulum di database (mis. tidak menerima quest `CSS Workshop` sebagai selesai jika prasyarat `HTML Village` tidak terpenuhi dalam daftar gabungan + DB), lalu menjalankan layanan penyelesaian idempotent yang sama seperti penyelesaian normal.
   - Setelah merge sukses (`200 OK`), klien membersihkan progres tamu di `localStorage` agar tidak tercampur ketika user lain login di browser yang sama.

---

## 6. Strategi Portabilitas SQLite (Dev) ↔ PostgreSQL (Vercel)

Agar transisi dari SQLite lokal menuju PostgreSQL terkelola pada saat rilis produksi berjalan mulus tanpa menulis ulang query:
1. **Hindari tipe kolom eksklusif satu database:** Gunakan tipe Prisma standar (`String`, `Int`, `Boolean`, `DateTime`) dengan konstanta enum TypeScript yang divalidasi oleh `zod` (mis. `role`: `"LEARNER" | "ADMIN"`, `publishStatus`: `"DRAFT" | "PUBLISHED"`), karena SQLite tidak mendukung native database `enum` yang sama dengan PostgreSQL.
2. **Simpan struktur fleksibel JSON sebagai `String` tervalidasi JSON:** Mis. kolom `ruleJson`, `stepsJson`, atau `resultsJson` disimpan sebagai teks JSON tervalidasi `zod` agar skema tetap identik antara SQLite & PostgreSQL.
3. **Pisahkan direktori migrasi bila berganti provider:** Saat beralih permanen ke PostgreSQL menjelang rilis (Fase 15 / pre-deploy), regenerasi baseline migration PostgreSQL dari `schema.prisma` yang sama dan jalankan `prisma migrate deploy` + `prisma db seed`.
4. **Kepatuhan Next.js 16 `cacheComponents`:**
   - Route Handler (`app/api/**`) selalu dinamis per-request dan mengembalikan `Cache-Control: no-store` untuk data pengguna/sesi.
   - Seluruh halaman publik tetap ringan, sedangkan data pengguna pada `(game)/*` di-fetch aman di klien/server terisolasi dengan loading/error state eksplisit dan tanpa rahasia di bundle publik.
