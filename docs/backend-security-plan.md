# Rencana Keamanan Backend (Security Plan)

Dokumen ini merinci kendali keamanan wajib untuk **Fase 11 (Backend, Database, Authentication)**, **Fase 12 (Integrasi)**, dan **Fase 13 (Admin CMS)**.

---

## 1. Keamanan Autentikasi & Sesi

1. **Password Hashing Tanpa Ketergantungan Native Berisiko:**
   - Menggunakan fungsi standar Node.js `crypto.scrypt` (param `N=16384, r=8, p=1`, kunci `64` byte) dengan garam (*salt*) kriptografis acak `16` byte (`crypto.randomBytes(16)`).
   - Verifikasi wajib menggunakan `crypto.timingSafeEqual` agar bebas dari timing side-channel attack.
   - Aturan input: panjang password min `8` karakter dan maks `128` karakter (mencegah DoS hashing password raksasa).
2. **Cookie Sesi HTTP-Only (Server-Side Session Store):**
   - Token sesi acak `32` byte dienkode base64url; **hanya hash SHA-256** (`sessionTokenHash`) yang disimpan ke tabel `Session` (bila tabel `Session` bocor secara tidak sengaja, token asli tidak dapat langsung dipakai membajak sesi).
   - Atribut cookie wajib:
     - `HttpOnly: true` (tidak dapat dibaca oleh `document.cookie` / JavaScript).
     - `SameSite: "lax"` (melindungi navigasi normal sekaligus memblokir pengiriman cookie lintas situs pada `POST/PUT/PATCH/DELETE` pihak ketiga).
     - `Path: "/"`
     - `Secure: process.env.NODE_ENV === "production"` (aktif otomatis pada HTTPS Vercel).
     - TTL standar: `14 hari`.
   - `POST /api/v1/auth/logout` langsung menghapus record `Session` dari database dan menghapus cookie browser.

---

## 2. Otorisasi, Anti-IDOR, & Anti-Manipulasi Progres

1. **Zero Client-Trusted Identity:**
   - Tidak ada endpoint user/progress yang menerima `userId` dari request body, query string, maupun header kustom. Seluruh operasi memakai `session.user.id` dari lookup sesi server.
   - Setiap query ke `LessonProgress`, `QuestSubmission`, `PlayerProfile`, `UserAchievement`, dan `XPTransaction` wajib menyertakan `where: { userId: session.user.id }` (mencegah IDOR membaca/mengubah data siswa lain).
2. **RBAC Tegas untuk Admin (`Fase 13`):**
   - Guard terpusat `requireAdmin()` memeriksa `session.user.role === "ADMIN"` sebelum menjalankan mutasi atau query `DRAFT`. Pengguna `LEARNER` selalu menerima `403 FORBIDDEN`.
3. **Anti-Duplikasi & Anti-Manipulasi XP:**
   - Mutasi reward (`lessonComplete`, `questComplete`, `achievementUnlocked`) selalu berjalan di dalam `prisma.$transaction`.
   - Unique index `(userId, idempotencyKey)` pada `XPTransaction` dan `(userId, achievementId)` pada `UserAchievement` menjamin concurrency/race condition (klik ganda cepat atau replay request API) tidak dapat menggandakan XP.
   - Nilai `xpReward` dan bonus achievement selalu dibaca dari **server/database** — bukan dari body request klien.
   - `POST /api/v1/quests/[questSlug]/submit` memverifikasi prasyarat terbukanya dunia quest tersebut terlebih dahulu sebelum menerima kelulusan.

---

## 3. Validasi Input, Sanitasi & Proteksi Lintas Situs

1. **Validasi Skema (`zod`) di Batas API:**
   - Seluruh endpoint memvalidasi body JSON memakai skema `.strict()` (menolak field asing seperti `role`, `totalXp`, atau `isAdmin` secara tegas).
   - Batas payload eksplisit:
     - Ukuran request JSON total dibatasi (mis. maks `64 KB` untuk endpoint draft/submit, `8 KB` untuk auth/profile).
     - `htmlCode` & `cssCode` masing-masing dibatasi `<= 20.000` karakter.
   - Sanitasi server-side menerapkan `sanitizeEvaluatorInputs` (`lib/sandbox.ts`) dan membersihkan angle brackets pada `displayName` / `roleLabel` / `bio`.
2. **Proteksi CSRF Berlapis:**
   - Kombinasi cookie `SameSite=Lax` + pemeriksaan header `Origin` / `Referer` terhadap `Host` (atau daftar `APP_ORIGIN` tepercaya) pada seluruh HTTP method mutasi (`POST`, `PUT`, `PATCH`, `DELETE`).
3. **Isolasi Preview & Evaluator Tetap Berlaku Penuh:**
   - Kode HTML/CSS user yang disimpan ke database dan dimuat kembali di playground tetap dirender ke `<iframe sandbox="" srcDoc={...} />` untuk preview dan `<iframe sandbox="allow-scripts">` (tanpa `allow-same-origin`) untuk evaluator.

---

## 4. Rate Limiting, Error Handling & Logging

1. **Rate Limiting Terukur:**
   - Antarmuka `RateLimiter` abstrak di `lib/server/rate-limit.ts` (implementasi in-memory sliding window untuk dev/single-node, dapat diganti adapter Redis/Upstash saat skala produksi tanpa mengubah route handlers):
     - `POST /api/v1/auth/login`: maks `10` percobaan / `15 menit` per IP+email.
     - `POST /api/v1/auth/register`: maks `5` registrasi / `1 jam` per IP.
     - `POST /api/v1/quests/[slug]/submit`: maks `30` submit / `1 menit` per user.
     - `PUT /api/v1/quests/[slug]/draft`: maks `60` simpan / `1 menit` per user.
     - Permintaan yang melampaui batas mengembalikan `429 RATE_LIMITED` dengan header `Retry-After`.
2. **Structured Logging & Redaksi Rahasia:**
   - Logger server (`lib/server/logger.ts`) mencatat format JSON ringkas (`timestamp`, `level`, `event`, `requestId`, `route`, `userId?`, `statusCode`, `durationMs`).
   - Wajib melakukan **redaksi otomatis** pada kunci `password`, `passwordHash`, `cookie`, `token`, `authorization`, serta tidak pernah mencatat isi lengkap `htmlCode`/`cssCode` ke log error.
   - Error 500 ke klien selalu mengembalikan kode referensi/pesan umum tanpa membocorkan query Prisma atau stack trace.
3. **Manajemen Secret & Environment:**
   - Variabel sensitif (`DATABASE_URL`, `AUTH_SECRET`) disimpan hanya di `.env.local` / env provider deploy; hanya berkas template `.env.example` yang masuk ke Git.
   - Tidak ada variabel `NEXT_PUBLIC_*` yang berisi kunci rahasia atau koneksi database sehingga bundle frontend bersih dari secret (`Verification Fase 12`).
