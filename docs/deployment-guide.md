# Panduan Deployment, Backup, Monitoring & Rollback

Panduan operasional resmi untuk merilis `kgs_web` ke lingkungan staging maupun production, termasuk target arsitektur hosting, migrasi database yang aman, verifikasi domain/HTTPS, pemantauan kesehatan sistem, pencadangan data, troubleshooting, serta rencana rollback.

---

## 1. Opsi Target Hosting & Estimasi Biaya

Sesuai keputusan arsitektur ([technical-decisions.md TD-10](file:///D:/laragon/www/kgs/kgs_web/docs/technical-decisions.md)):

| Opsi Hosting | Komponen | Estimasi Biaya Awal | Kapan Dipilih |
| :--- | :--- | :--- | :--- |
| **Opsi A (Direkomendasikan): Vercel + Managed PostgreSQL** | Next.js App Router di Vercel + PostgreSQL terkelola (Neon / Supabase / Vercel Postgres) | **$0/bulan** (Vercel Hobby + Neon/Supabase Free Tier untuk trafik MVP/uji coba); mulai **~$20/bulan** jika butuh tier Pro/SLA lebih tinggi | Target utama rilis publik zero-ops, HTTPS otomatis, Preview Environment per PR, dan Instant Rollback. *(Catatan multi-instance di Bagian 5).* |
| **Opsi B: Self-Hosted VPS Node.js (`>= 20`) + Reverse Proxy Nginx/Caddy** | `next build` + `next start` (single-node systemd/PM2) + SQLite persisten (`prisma/dev.db`) atau PostgreSQL lokal | **~$5–$12/bulan** (1 vCPU, 1–2 GB RAM) | Cocok bila ingin langsung memakai SQLite tanpa mengubah datasource, atau kebutuhan infrastruktur lokal institusi. |

---

## 2. Checklist Pra-Deploy

Pastikan seluruh pemeriksaan berikut lulus sebelum memicu rilis:

```bash
npm test && npm run lint && npm run typecheck && npm run build
```

Pastikan juga pemindaian secret di bundle klien bersih (nol temuan):

```bash
rg -n "AUTH_SECRET|DATABASE_URL|DemoBelajar123|passwordHash|BOOTSTRAP_ADMIN" .next/static
```

---

## 3. Matriks Lingkungan (`Development`, `Staging`, `Production`)

1. **Development:**
   - Memakai `.env` lokal (`DATABASE_URL="file:./dev.db"`, `APP_ORIGIN="http://localhost:3000"`).
   - Seed development (`npm run db:seed`) menanam kurikulum dan 2 akun demo uji coba.
2. **Staging & Production:**
   - Seluruh variabel disimpan di Secret Manager platform (lihat [environment-variables.md](file:///D:/laragon/www/kgs/kgs_web/docs/environment-variables.md)).
   - `NODE_ENV=production` dan `APP_ORIGIN="https://<domain>"` aktif agar validasi CSRF origin, cookie `Secure`, dan header `Strict-Transport-Security` aktif otomatis.
   - `prisma/seed.ts` secara otomatis **tidak** menanam user demo ketika `NODE_ENV="production"`.

---

## 4. Prosedur Migrasi & Deployment

### A. Konfigurasi Supabase PostgreSQL (Lokal & Vercel)

1. Skema [prisma/schema.prisma](file:///D:/laragon/www/kgs/kgs_web/prisma/schema.prisma) dan folder `prisma/migrations/` sudah dikonfigurasi untuk `provider = "postgresql"` dengan dukungan `url = env("DATABASE_URL")` dan `directUrl = env("DIRECT_URL")`.
2. Di secret manager platform (atau `.env` lokal), setel `DATABASE_URL` ke Supabase **Transaction Pooler** (`port 6543`, `?pgbouncer=true`) dan `DIRECT_URL` ke Supabase **Session Pooler** (`port 5432`).
3. Pada build/release command (CI/CD aman, **bukan** saat runtime request):
   ```bash
   npx prisma generate
   npx prisma migrate deploy
   ```
4. Tanam kurikulum publik awal (idempotent, tanpa user demo):
   ```bash
   NODE_ENV=production npx tsx prisma/seed.ts
   ```
5. Buat akun Admin kurikulum perdana tanpa meletakkan password di git:
   ```bash
   BOOTSTRAP_ADMIN_EMAIL="admin@domain-anda.example" \
   BOOTSTRAP_ADMIN_PASSWORD="<password-minimal-12-karakter>" \
   BOOTSTRAP_ADMIN_NAME="Admin Kurikulum" \
   npm run db:bootstrap-admin
   ```

### B. Bila Target Memakai Single-Node VPS + SQLite Persisten

1. Pastikan folder `prisma/` berada di volume persisten dan lakukan backup terlebih dahulu:
   ```bash
   npm run db:backup
   ```
2. Terapkan migrasi dan bangun aplikasi:
   ```bash
   npm ci
   npx prisma generate
   npx prisma migrate deploy
   NODE_ENV=production npx tsx prisma/seed.ts
   npm run build
   ```
3. Jalankan proses melalui systemd/PM2 dengan `npm run start` di belakang Caddy/Nginx (TLS/HTTPS aktif) serta `APP_ORIGIN="https://<domain>"`.

---

## 5. Verifikasi Domain, HTTPS, Logging & Monitoring

1. **Verifikasi Domain & HTTPS:**
   - Pastikan DNS (`A`/`CNAME`) mengarah ke platform hosting dengan sertifikat TLS aktif.
   - Pastikan redirect `http://` -> `https://` berjalan dan response header `Strict-Transport-Security` muncul saat `APP_ORIGIN` berawalan `https://`.
2. **Smoke Test Otomatis Pasca-Deploy:**
   ```bash
   SMOKE_BASE_URL="https://<domain-rilis>" npm run smoke
   ```
   Skrip [scripts/smoke-test.mjs](file:///D:/laragon/www/kgs/kgs_web/scripts/smoke-test.mjs) memverifikasi:
   - `GET /api/v1/health` mengembalikan `200`, `Cache-Control: no-store`, `database: "connected"`, `publishedWorlds >= 2`.
   - Security headers utama (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `X-DNS-Prefetch-Control: off`) aktif.
   - Seluruh 10+ rute inti (`/`, `/login`, `/register`, `/dashboard`, `/worlds`, `/worlds/html-village`, `/lessons/html-struktur-dokumen`, `/play/quest-html-struktur-dokumen`, `/achievements`, `/profile`, `/admin`) mengembalikan `200` dengan `<html lang="id">`.
   - Endpoint tamu `GET /api/v1/auth/me` mengembalikan `200` (`authenticated: false`, `Cache-Control: no-store`), sedangkan boundary auth & RBAC (`/api/v1/profile` dan `/api/v1/admin/worlds`) mengembalikan `401 UNAUTHORIZED` saat tanpa sesi.
   - Rute acak mengembalikan `404`.
3. **Logging & Monitoring Dasar:**
   - **Health Endpoint:** Arahkan uptime monitor (mis. Vercel Monitoring / UptimeRobot setiap 1–5 menit) ke `GET /api/v1/health` (harus `200`; `503` menandakan kegagalan koneksi DB).
   - **Structured Redacted Logs:** [lib/server/logger.ts](file:///D:/laragon/www/kgs/kgs_web/lib/server/logger.ts) mencatat event JSON (`auth_login_failed`, `auth_login_success`, `quest_submit_sanitized_markup`, `healthcheck_db_failed`, dll.) dan menyensor kunci sensitif (`password`, `token`, `cookie`, `auth_secret`, `database_url`, `htmlCode`, `cssCode`).
   - **Catatan Skalabilitas Rate Limiter:** Implementasi `serverRateLimiter` ([lib/server/rate-limit.ts](file:///D:/laragon/www/kgs/kgs_web/lib/server/rate-limit.ts)) bersifat *in-memory* (efektif untuk single-node VPS/dev). Untuk deployment serverless multi-instance produksi skala besar, aktifkan WAF/Rate Limiting bawaan edge (mis. Vercel Firewall / Upstash Redis).

---

## 6. Prosedur Backup Database

- **SQLite (Lokal / Single-Node VPS):**
  Jalankan sebelum migrasi maupun secara cron harian:
  ```bash
  npm run db:backup
  ```
  Snapshot tersimpan otomatis di `prisma/backups/<nama>-YYYYMMDD-HHMMSS.db` (sudah masuk `.gitignore`).
- **PostgreSQL (Staging / Production):**
  - Aktifkan Point-in-Time Recovery (PITR) atau daily snapshot pada provider managed Postgres (Neon/Supabase).
  - Untuk ekspor manual pra-migrasi:
    ```bash
    pg_dump "$DATABASE_URL" --format=custom --no-owner --no-acl -f "backup-$(date +%Y%m%d-%H%M%S).dump"
    ```

---

## 7. Rollback Plan (Rencana Pemulihan Rilis)

Jika ditemukan bug blocker/regression pasca-deploy atau kegagalan smoke test:

1. **Hentikan Promosi / Kembalikan Versi Aplikasi:**
   - *Vercel:* Buka tab **Deployments**, pilih deployment stabil sebelumnya, lalu klik **Instant Rollback**.
   - *Self-Hosted / Git:* Checkout tag/commit rilis sebelumnya, jalankan ulang `npm ci && npx prisma generate && npm run build`, lalu restart service (`pm2 restart` / `systemctl restart`).
2. **Rollback Database (Jika Rilis Menyertakan Perubahan Skema/Data Merusak):**
   - *PostgreSQL:* Pulihkan dari snapshot pra-deploy provider atau jalankan `pg_restore --clean --if-exists -d "$DATABASE_URL" <file-backup.dump>`.
   - *SQLite VPS:* Hentikan aplikasi sementara, salin kembali file cadangan `cp prisma/backups/<snapshot-terakhir>.db prisma/dev.db`, lalu jalankan ulang aplikasi.
3. **Verifikasi Pasca-Rollback:**
   - Jalankan `SMOKE_BASE_URL="https://<domain-rilis>" npm run smoke` dan verifikasi login + alur Playground bekerja normal.

---

## 8. Troubleshooting Umum

| Gejala | Penyebab Kemungkinan | Solusi |
| :--- | :--- | :--- |
| **`503 SERVICE_UNAVAILABLE` pada `/api/v1/health`** | `DATABASE_URL` salah, database down, atau file SQLite belum dimigrasi. | Cek koneksi/izin file database dan jalankan `npx prisma migrate deploy`. |
| **`403 FORBIDDEN` (`Origin tidak diizinkan`) saat login/submit** | `APP_ORIGIN` tidak cocok dengan domain HTTPS yang diakses browser. | Samakan `APP_ORIGIN` dengan skema+host persis (mis. `https://app.domain.com` tanpa trailing slash). |
| **Session login langsung hilang setelah refresh di produksi** | Proxy TLS meneruskan HTTP ke aplikasi tanpa header `x-forwarded-proto: https` sementara `APP_ORIGIN` HTTPS menandai cookie `Secure`. | Akses via HTTPS dan pastikan reverse proxy menyetel `X-Forwarded-Proto: https` dan `X-Forwarded-Host`. |
| **Akun demo gagal login di environment production** | `seed.ts` memang melewati akun demo saat `NODE_ENV=production`. | Buat akun admin resmi lewat `npm run db:bootstrap-admin` atau registrasi siswa lewat `/register`. |
| **Error Prisma Client setelah migrasi** | Client Prisma belum di-generate ulang setelah perubahan skema. | Jalankan `npx prisma generate` lalu `npm run build`. |
