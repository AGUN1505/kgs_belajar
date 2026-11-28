# Referensi Environment Variables

Dokumen ini mendefinisikan seluruh variabel lingkungan yang digunakan oleh `kgs_web` beserta kebijakan secret management per lingkungan (`development`, `staging`, `production`). **Jangan pernah menyertakan nilai secret nyata di source code, repositori Git, maupun berkas `NEXT_PUBLIC_*`.**

---

## 1. Daftar Variabel Aplikasi Runtime

| Nama Variabel | Wajib di Produksi | Contoh Nilai Aman (Non-Secret) | Deskripsi & Dampak |
| :--- | :---: | :--- | :--- |
| `DATABASE_URL` | Ya | `postgresql://postgres.<REF>:<PASS>@aws-0-<region>.pooler.supabase.com:6543/postgres?pgbouncer=true` | String koneksi runtime Prisma ORM ([lib/server/prisma.ts](file:///D:/laragon/www/kgs/kgs_web/lib/server/prisma.ts)) melalui Transaction Pooler (`port 6543`). Helper `normalizePrismaDatabaseUrl` otomatis menambahkan `?pgbouncer=true` bila memakai port 6543. |
| `DIRECT_URL` | Ya (Migrasi) | `postgresql://postgres.<REF>:<PASS>@aws-0-<region>.pooler.supabase.com:5432/postgres` | Koneksi Session Pooler (`port 5432`) atau koneksi langsung non-pgbouncer untuk perintah CLI (`npx prisma migrate deploy`, `db:seed`, `db:bootstrap-admin`). |
| `AUTH_SECRET` | Ya | `openssl rand -hex 32` *(minimal 32 karakter acak, bukan placeholder)* | Kunci rahasia sisi server (>= 32 karakter). Diperiksa kesiapannya oleh [lib/server/env.ts](file:///D:/laragon/www/kgs/kgs_web/lib/server/env.ts) dan dilaporkan status boolean-nya di `GET /api/v1/health`. Jangan pernah diekspos ke client. |
| `APP_ORIGIN` | Ya | `https://belajar-html-css.example` (`http://localhost:3000` saat lokal) | Origin utama aplikasi. Dipakai oleh `assertSameOrigin` ([lib/server/http.ts](file:///D:/laragon/www/kgs/kgs_web/lib/server/http.ts)) untuk proteksi CSRF, penentu flag `Secure` pada session cookie `kgs_session`, dan pengaktifan header `Strict-Transport-Security` di [next.config.ts](file:///D:/laragon/www/kgs/kgs_web/next.config.ts). |
| `NODE_ENV` | Otomatis | `development` / `production` / `test` | Disetel otomatis oleh Next.js/hosting. Bila bernilai `"production"`, `prisma/seed.ts` melewati pembuatan akun demo development dan healthcheck memperketat peringatan kesiapan environment. |

---

## 2. Daftar Variabel Operator CLI (Opsional, Hanya Saat Eksekusi Perintah)

Variabel di bawah **tidak** dibaca oleh runtime Next.js aplikasi web maupun Route Handlers:

| Nama Variabel | Digunakan Oleh | Contoh Nilai Aman | Keterangan |
| :--- | :--- | :--- | :--- |
| `BOOTSTRAP_ADMIN_EMAIL` | `npm run db:bootstrap-admin` | `admin@domain-anda.example` | Email akun admin yang akan dibuat atau dipromosikan ke role `ADMIN`. |
| `BOOTSTRAP_ADMIN_PASSWORD` | `npm run db:bootstrap-admin` | *(minimal 12 karakter, isi via shell/secret prompt)* | Password admin perdana untuk hashing `scrypt`; tidak pernah dicetak ke stdout/stderr. |
| `BOOTSTRAP_ADMIN_NAME` | `npm run db:bootstrap-admin` | `Admin Kurikulum` | Nama tampilan opsional pada profil admin. |
| `SMOKE_BASE_URL` | `npm run smoke` | `http://127.0.0.1:3060` / `https://staging.example.com` | URL target saat menjalankan skrip verifikasi `scripts/smoke-test.mjs`. |

---

## 3. Kebijakan Secret Manager & Matriks Lingkungan

| Aspek | Development (Lokal) | Staging | Production |
| :--- | :--- | :--- | :--- |
| **Sumber Env** | File `.env` lokal (di-ignore Git via `.gitignore`) | Secret Manager platform hosting (Vercel Preview / Staging Env) | Secret Manager platform hosting (Vercel Production Env / KMS) |
| **Database** | SQLite lokal (`file:./dev.db`) | PostgreSQL staging terpisah | PostgreSQL produksi terkelola + SSL + automated backup |
| **Origin / HTTPS** | `http://localhost:3000` | `https://staging-...` (cookie `Secure` + HSTS aktif) | `https://<domain-resmi>` (cookie `Secure` + HSTS aktif) |
| **Akun Demo Seed** | Boleh (`demo-learner@example.invalid` / `demo-admin@example.invalid`) | **Nonaktif** (`NODE_ENV=production`) | **Nonaktif** (`NODE_ENV=production`); admin dibuat via `db:bootstrap-admin` |
| **Rotasi Secret** | Bebas di lokal | Setiap pergantian anggota / insiden | Rotasi `AUTH_SECRET` dan kredensial DB berkala atau saat indikasi kebocoran |

---

## 4. Pedoman Pembuatan & Verifikasi Secret Aman

1. Buat `AUTH_SECRET` acak minimal 32 byte:
   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```
2. Simpan langsung di dashboard secret manager hosting (misalnya **Vercel Project Settings -> Environment Variables** atau secret manager VPS), bukan di repositori.
3. Setelah server aktif, panggil `GET /api/v1/health` untuk memastikan respons menunjukkan:
   - `data.status === "healthy"`
   - `data.database === "connected"`
   - `data.environment.hasProductionAuthSecret === true`
   - `data.environment.hasValidAppOrigin === true`
   - `data.environment.isHttpsOrigin === true` (untuk staging/production)
