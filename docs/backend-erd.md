# Domain Model, ERD, Migrasi & Strategi Backup

Dokumen ini mendefinisikan model data relasional **Fase 10** untuk memenuhi seluruh daftar entitas pada PRD Bagian 15 (*User, PlayerProfile, World, Chapter, Lesson, Quest, QuestTestCase, LessonProgress, QuestSubmission, Achievement, UserAchievement, XPTransaction*) ditambah entitas `Session` untuk autentikasi HTTP-only cookie yang aman.

---

## 1. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
  User ||--o{ Session : "memiliki"
  User ||--|| PlayerProfile : "memiliki"
  User ||--o{ LessonProgress : "mencatat"
  User ||--o{ QuestSubmission : "mengirim"
  User ||--o{ UserAchievement : "membuka"
  User ||--o{ XPTransaction : "menerima"

  World ||--o{ Chapter : "berisi"
  Chapter ||--o| Lesson : "memuat"
  Chapter ||--o| Quest : "memuat"
  Quest ||--o{ QuestTestCase : "diuji oleh"

  Lesson ||--o{ LessonProgress : "dilacak di"
  Quest ||--o{ QuestSubmission : "memiliki"
  Achievement ||--o{ UserAchievement : "diraih di"

  User {
    string id PK
    string email UK
    string passwordHash
    string role
    datetime createdAt
    datetime updatedAt
  }

  Session {
    string id PK
    string userId FK
    string tokenHash UK
    datetime expiresAt
    datetime createdAt
  }

  PlayerProfile {
    string id PK
    string userId FK
    string displayName
    string roleLabel
    string avatarId
    string bio
    int totalXp
    int level
    datetime updatedAt
  }

  World {
    string id PK
    string slug UK
    int order
    string name
    string subtitle
    string focusSummary
    string learningOutcome
    string topicsJson
    int xpTotal
    string landingStatus
    string prerequisiteWorldSlug
    string publishStatus
    datetime updatedAt
  }

  Chapter {
    string id PK
    string worldId FK
    int order
    string title
    string topicTag
    string publishStatus
  }

  Lesson {
    string id PK
    string chapterId FK
    string slug UK
    string title
    int estimatedMinutes
    int xpReward
    string contentJson
    string publishStatus
    datetime updatedAt
  }

  Quest {
    string id PK
    string chapterId FK
    string slug UK
    string title
    string summary
    int xpReward
    int estimatedMinutes
    string previewTheme
    string scenarioTag
    string brief
    string starterHtml
    string starterCss
    string criteriaJson
    string hintsJson
    string publishStatus
    datetime updatedAt
  }

  QuestTestCase {
    string id PK
    string questId FK
    string codeId
    int order
    string title
    string description
    string category
    int viewportWidth
    string ruleJson
    string failureHint
  }

  LessonProgress {
    string id PK
    string userId FK
    string lessonId FK
    string status
    datetime completedAt
    datetime updatedAt
  }

  QuestSubmission {
    string id PK
    string userId FK
    string questId FK
    string status
    string htmlCode
    string cssCode
    boolean passed
    int passedTests
    int totalTests
    string resultsJson
    boolean isLatestDraft
    boolean isPassingSnapshot
    datetime submittedAt
    datetime updatedAt
  }

  Achievement {
    string id PK
    string code UK
    string slug UK
    string title
    string description
    string criteriaText
    string ruleType
    string ruleTarget
    int ruleThreshold
    int xpBonus
    string tone
    string iconName
    string publishStatus
  }

  UserAchievement {
    string id PK
    string userId FK
    string achievementId FK
    datetime unlockedAt
  }

  XPTransaction {
    string id PK
    string userId FK
    string idempotencyKey
    string sourceType
    string sourceSlug
    string title
    int xpAmount
    datetime createdAt
  }
```

---

## 2. Detail Tabel, Constraint & Aturan Bisnis

### 2.1 Autentikasi & Identitas Pemain
1. **`User`**
   - `id` (`String @id @default(cuid())`), `email` (`@unique`, selalu dinormalisasi lowercase + trim), `passwordHash` (format `scrypt:<saltHex>:<hashHex>`), `role` (`"LEARNER" | "ADMIN"`, default `"LEARNER"`).
   - Relasi ke `Session` dan `PlayerProfile` menggunakan `onDelete: Cascade`.
2. **`Session`**
   - `id` (`cuid`), `userId` (index), `tokenHash` (`@unique`, SHA-256 hex dari token random 32-byte pada HTTP-only cookie), `expiresAt` (index untuk cleanup sesi kadaluwarsa).
3. **`PlayerProfile`**
   - `userId` (`@unique` -> relasi 1:1 dengan `User`), `displayName` (`2..32` karakter), `roleLabel` (`1..36` karakter), `avatarId` (`"coder-emerald" | "coder-sky" | "coder-gold" | "coder-purple"`), `bio` (`0..160` karakter).
   - `totalXp` & `level`: cache denormalisasi untuk pembacaan cepat HUD, yang **selalu diperbarui secara atomik** bersamaan dengan penambahan baris di `XPTransaction`.

### 2.2 Kurikulum & Admin CMS (Fase 13 Safe-Edit)
4. **`World`**, **`Chapter`**, **`Lesson`**, **`Quest`**, **`QuestTestCase`**
   - Seluruh entitas kurikulum memiliki `publishStatus` (`"DRAFT" | "PUBLISHED"`) kecuali `QuestTestCase` yang mengikuti induk `Quest`.
   - **Proteksi Progres (Anti-Rusak saat Admin Edit di Fase 13):**
     - Relasi dari `Lesson -> LessonProgress` dan `Quest -> QuestSubmission` memakai **`onDelete: Restrict`** (bukan `Cascade`) sehingga admin tidak bisa menghapus Lesson/Quest yang sudah pernah diselesaikan/dikerjakan siswa secara tidak sengaja; konten yang ingin pensiun cukup diubah menjadi `publishStatus: "DRAFT"` (arsip).
     - `World` memiliki unique constraint pada `(slug)` dan `(order)`; `Chapter` memiliki unique constraint pada `(worldId, order)`.
     - `QuestTestCase` memiliki unique constraint pada `(questId, codeId)`.

### 2.3 Progres, Penyimpanan Kode & Gamifikasi Idempotent
5. **`LessonProgress`**
   - Unique constraint: **`@@unique([userId, lessonId])`**.
   - `status`: `"not_started" | "in_progress" | "completed"`.
6. **`QuestSubmission` (Kebijakan Simpan Kode Terakhir & Snapshot Lulus)**
   - Index pencarian utama: `@@index([userId, questId, updatedAt])`.
   - Batas ukuran server: `htmlCode` maks `20.000` karakter, `cssCode` maks `20.000` karakter.
   - Kebijakan 2-peran tanpa membengkakkan ukuran DB per ketikan:
     - **Baris Draft Terbaru (`isLatestDraft: true`):** hanya ada maks **1 baris draft aktif per `(userId, questId)`** yang di-upsert saat `PUT /draft` atau `POST /submit`.
     - **Baris Snapshot Lulus (`isPassingSnapshot: true`):** diperbarui/disimpan saat submit pertama kali lolos (atau solusi terbaru yang lolos), sehingga tombol *"Muat Solusi Lulus Terakhir"* & *"Reset ke Starter"* keduanya tersedia tanpa menyimpan ratusan duplikat ketikan.
7. **`Achievement` & `UserAchievement`**
   - `Achievement` menyimpan aturan terukur (`ruleType`: `"QUEST_COMPLETED" | "WORLD_QUEST_COUNT" | "WORLD_UNLOCKED"`, `ruleTarget`, `ruleThreshold`, `xpBonus`).
   - `UserAchievement` memiliki unique constraint **`@@unique([userId, achievementId])`** sehingga bonus achievement mustahil diberikan dua kali walau request paralel masuk bersamaan.
8. **`XPTransaction` (Ledger & Idempotency Guard)**
   - Unique constraint: **`@@unique([userId, idempotencyKey])`**.
   - Format `idempotencyKey`:
     - Penyelesaian lesson: `"lesson:<lessonId>"`
     - Penyelesaian quest: `"quest:<questId>"`
     - Pembukaan achievement: `"achievement:<achievementId>"`
   - Seluruh mutasi XP dibungkus dalam `prisma.$transaction`: bila `P2002` (unique constraint violation) atau record sudah ada ditemukan di transaksi, XP tambahan **0** (`alreadyCompleted: true`).

---

## 3. Strategi Migrasi & Seed Data

1. **Lingkungan Development (Fase 11–12 — SQLite Lokal):**
   - `npx prisma migrate dev --name init` membuat migrasi terversi di `prisma/migrations/`.
   - File DB lokal (`prisma/dev.db`) berada di `.gitignore` — hanya file `prisma/schema.prisma`, `prisma/migrations/*`, dan `prisma/seed.ts` yang masuk Git.
   - Uji migrasi bersih wajib dijalankan dengan menghapus salinan test DB dan memastikan `migrate deploy` + `seed` sukses dari nol.
2. **Lingkungan Produksi (Deploy Vercel + PostgreSQL):**
   - Saat beralih dari SQLite ke PostgreSQL menjelang rilis (belum dilakukan pada Fase 10–11):
     - Perbarui `datasource db { provider = "postgresql" url = env("DATABASE_URL") }`.
     - Buat migrasi awal PostgreSQL, lalu jalankan `npx prisma migrate deploy` pada pipeline pre-deploy sebelum lalu lintas baru masuk.
     - Jalankan seed kurikulum secara idempotent (`upsert` berbasis `slug`/`code`), tanpa menyentuh tabel `User`, `PlayerProfile`, `LessonProgress`, `QuestSubmission`, maupun `XPTransaction`.
3. **Seed Data Development Tanpa PII:**
   - `prisma/seed.ts` menanam 5 dunia, 10 lesson & 10 quest lengkap beserta seluruh `QuestTestCase`, 6 `Achievement`, plus 1 akun demo learner (`demo-learner@example.invalid`) & 1 akun demo admin hanya pada environment `NODE_ENV !== "production"` dengan kredensial placeholder yang didokumentasikan secara lokal.

---

## 4. Strategi Backup & Pemulihan (Tanpa Layanan Berbayar Saat Ini)

| Lingkungan | Mekanisme Backup | Frekuensi & Retensi | Prosedur Restore |
| :--- | :--- | :--- | :--- |
| **Lokal Dev (SQLite)** | Skrip snapshot file (`Copy-Item prisma/dev.db prisma/backups/dev-<timestamp>.db`) sebelum eksperimen migrasi berisiko. | Ad-hoc / pra-migrasi lokal | Hentikan dev server, salin snapshot kembali ke `prisma/dev.db`. |
| **Produksi (PostgreSQL Terkelola)** | Point-in-time recovery (PITR) + snapshot harian otomatis dari penyedia PostgreSQL terkelola, ditambah `pg_dump --format=custom` sebelum menjalankan `prisma migrate deploy`. | Harian + setiap pra-migrasi skema | Uji restore pada database staging terlebih dahulu, verifikasi konsistensi `XPTransaction` vs `PlayerProfile.totalXp`, lalu arahkan koneksi/restore. |
| **Data Konten Kurikulum** | File `data/worlds.ts`, `data/lessons/*`, `data/quests/*`, dan `prisma/seed.ts` di Git sebagai sumber pemulihan katalog awal. | Setiap rilis di Git | Jalankan `prisma db seed` idempotent jika katalog kurikulum perlu dipulihkan. |
