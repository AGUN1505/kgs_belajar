# Spesifikasi Kontrak API (`/api/v1/*`)

Dokumen ini menetapkan kontrak antarmuka antara frontend Next.js (`Fase 12`) & Admin Panel (`Fase 13`) dengan Route Handlers (`Fase 11`).

---

## 1. Konvensi Umum

- **Base Path:** `/api/v1` (seluruh endpoint berbasis JSON UTF-8).
- **Header Wajib:**
  - `Content-Type: application/json` untuk request dengan body.
  - Response endpoint auth, profil, progres, submission, dan admin wajib menyertakan `Cache-Control: no-store`.
- **Envelope Sukses:**
  ```json
  {
    "ok": true,
    "data": { ... },
    "meta": { "timestamp": "2026-11-28T00:00:00.000Z" }
  }
  ```
- **Envelope Error:**
  ```json
  {
    "ok": false,
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Pesan ramah pengguna berbahasa Indonesia.",
      "details": { "field": ["Keterangan validasi"] }
    }
  }
  ```
- **Kode Error Standar:**
  - `400 VALIDATION_ERROR` / `INVALID_JSON` / `PAYLOAD_TOO_LARGE`
  - `401 UNAUTHORIZED` (sesi tidak ada, tidak valid, atau kedaluwarsa)
  - `403 FORBIDDEN` (akses dunia terkunci, bukan role `ADMIN`, atau origin CSRF tidak cocok)
  - `404 NOT_FOUND` (slug dunia/lesson/quest tidak ditemukan atau berstatus `DRAFT` untuk non-admin)
  - `409 CONFLICT` (email sudah terdaftar, urutan `order` bentrok, atau konten dipakai siswa tidak dapat dihapus permanen)
  - `429 RATE_LIMITED` (terlalu banyak percobaan; menyertakan header `Retry-After`)
  - `500 INTERNAL_ERROR` (tanpa membocorkan stack trace ke klien)

---

## 2. Endpoint Autentikasi & Sesi

| Method & Path | Akses | Request Body | Ringkasan Response (`200` / `201`) |
| :--- | :--- | :--- | :--- |
| `POST /api/v1/auth/register` | Publik | `{ email, password, displayName? }` (`password` min 8 maks 128; `displayName` opsional 2..32) | `201`: set cookie HTTP-only sesi baru, mengembalikan `{ user: { id, email, role }, profile }`. Menolak email duplikat (`409`). |
| `POST /api/v1/auth/login` | Publik | `{ email, password }` | `200`: set cookie HTTP-only sesi baru, mengembalikan `{ user, profile }`. Menolak kredensial salah dengan pesan generik (`401`). |
| `POST /api/v1/auth/logout` | Sesi / Publik | Kosong | `200`: menghapus baris sesi di DB + expire cookie sesi. |
| `GET /api/v1/auth/me` | Publik/Opsional | — | `200`: `{ authenticated: true, user, profile }` atau `{ authenticated: false, user: null }` tanpa error `401` agar UI tamu mulus. |

---

## 3. Endpoint Profil, Progres, & Guest Merge

| Method & Path | Akses | Request Body / Query | Ringkasan Response (`200`) |
| :--- | :--- | :--- | :--- |
| `GET /api/v1/profile` | Auth (`requireSession`) | — | Profil lengkap, ringkasan level (`getLevelProgress`), jumlah lesson/quest/achievement, serta status dunia. |
| `PATCH /api/v1/profile` | Auth (`requireSession`) | `{ displayName?, roleLabel?, avatarId?, bio? }` | Validasi & sanitasi `zod`, mengembalikan profil terbarui. Tidak menerima mutasi `totalXp` atau `role`. |
| `GET /api/v1/progress/summary` | Auth (`requireSession`) | — | Data terstruktur setara `PlayerProgressState` + view dashboard (`worldProgress`, `activeQuests`, `continueTarget`, `nextStep`). |
| `GET /api/v1/progress/history` | Auth (`requireSession`) | `?limit=20&cursor=...` | Daftar kronologis terbaru `XPTransaction` milik user yang login saja (`limit` maks 50). |
| `POST /api/v1/progress/merge-guest` | Auth (`requireSession`) | `{ completedLessonSlugs: string[], completedQuestSlugs: string[], drafts?: Array<{ questSlug, htmlCode, cssCode }> }` | Validasi slug & aturan unlock server-side; mencatat progres baru secara idempotent + mengembalikan `{ mergedLessons, mergedQuests, totalXpAwarded, newlyUnlockedAchievements, summary }`. |

---

## 4. Endpoint Kurikulum, Penyelesaian Lesson, & Coding Playground

| Method & Path | Akses | Detail Kontrak |
| :--- | :--- | :--- |
| `GET /api/v1/worlds` | Publik / Auth | Daftar 5 dunia terurut (`PUBLISHED`). Jika `authenticated`, menyertakan status per-user (`completed`/`available`/`in_progress`/`locked`); jika tamu, menggunakan aturan guest awal. |
| `GET /api/v1/worlds/[worldSlug]` | Publik / Auth | Detail dunia + daftar chapter dengan status lesson/quest masing-masing user (atau tamu). `404` bila slug tidak valid atau `DRAFT`. |
| `GET /api/v1/lessons/[lessonSlug]` | Publik / Auth | Isi lengkap Story Lesson + status penyelesaian user (`not_started`/`in_progress`/`completed`). Memperbolehkan tamu mencoba lesson di dunia terbuka (`HTML Village` & aturan unlock), menolak (`403`) bila dunia terkunci. |
| `POST /api/v1/lessons/[lessonSlug]/complete` | Auth (`requireSession`) | Body opsional `{}`. Menandai `LessonProgress` selesai + mencatat `XPTransaction` (`idempotencyKey: "lesson:<lessonId>"`) `+10 XP` sekali. |
| `GET /api/v1/quests/[questSlug]` | Publik / Auth | Mengembalikan `QuestDefinition`, `testCases`, plus bila `authenticated` & tersedia: `latestDraft` & `passingSnapshot` dari `QuestSubmission`. |
| `PUT /api/v1/quests/[questSlug]/draft` | Auth (`requireSession`) | Body `{ htmlCode: string, cssCode: string }` (`<= 20.000` per field). Upsert draft terbaru (`isLatestDraft: true`) milik user pada quest terkait. |
| `POST /api/v1/quests/[questSlug]/submit` | Auth (`requireSession`) | Body `{ htmlCode: string, cssCode: string, allPassed: boolean, testResults: Array<{ testCaseId: string, status: "passed" \| "failed" \| "error", actualSummary: string }> }`. |
| `GET /api/v1/achievements` | Publik / Auth | Katalog 6+ `Achievement` (`PUBLISHED`). Bila login, menyertakan `unlocked`, `unlockedAt`, `currentProgress`, `targetProgress`. |

### Contoh Response `POST /api/v1/quests/[questSlug]/submit` (`200 OK`)
```json
{
  "ok": true,
  "data": {
    "submissionId": "sub_01J...",
    "passed": true,
    "alreadyCompleted": false,
    "xpAwarded": 50,
    "achievementBonusXp": 20,
    "totalXpAwarded": 70,
    "previousTotalXp": 10,
    "totalXp": 80,
    "previousLevel": 1,
    "newLevel": 1,
    "leveledUp": false,
    "newlyUnlockedAchievements": [
      {
        "id": "ach-first-step",
        "title": "Langkah Pertama",
        "xpBonus": 20
      }
    ],
    "worldProgress": [ ... ]
  }
}
```
> **Catatan Idempotency Replay:** Bila quest yang sama di-submit lolos untuk kedua kalinya, `submission` tetap menyimpan snapshot terbaru jika diminta, sementara `alreadyCompleted: true`, `xpAwarded: 0`, `achievementBonusXp: 0`, `totalXpAwarded: 0`, dan `newlyUnlockedAchievements: []`.

---

## 5. Endpoint Admin CMS (Fase 13 — `role === "ADMIN"`)

Seluruh endpoint di bawah `/api/v1/admin/*` wajib melewati guard `requireAdmin()` (`401` bila belum login, `403` bila `role !== "ADMIN"`).

| Resource | Endpoint & Method | Perilaku & Guard Keamanan |
| :--- | :--- | :--- |
| **Worlds** | `GET /api/v1/admin/worlds`, `POST`, `PATCH /api/v1/admin/worlds/[id]` | Mengelola dunia (`DRAFT`/`PUBLISHED`), slug unik, validasi prerequisite tidak membentuk siklus (*circular prerequisite*). |
| **Chapters** | `POST /api/v1/admin/chapters`, `PATCH /api/v1/admin/chapters/[id]`, `DELETE /api/v1/admin/chapters/[id]` | Pengaturan `order` unik per dunia; `DELETE` ditolak (`409`) bila berisi lesson/quest yang sudah punya progres user. |
| **Lessons** | `GET /api/v1/admin/lessons/[id]`, `POST`, `PATCH /api/v1/admin/lessons/[id]` | Validasi struktur `storyIntro`, `dialogue`, `codeExample`, & `quickPractice` (`zod`). |
| **Quests** | `GET /api/v1/admin/quests/[id]`, `POST`, `PATCH /api/v1/admin/quests/[id]` | Validasi panjang `starterHtml`/`starterCss` (`<= 20.000`), `criteria`, `hints`, serta mode preview admin sebelum dipublish. |
| **Test Cases** | `POST /api/v1/admin/quests/[id]/test-cases`, `PATCH /api/v1/admin/test-cases/[tcId]`, `DELETE` | Validasi ketat 11 `QuestTestRule` diskriminasi tipe agar admin tidak menyimpan selector atau rule rusak. |
| **Preview / Publish** | `POST /api/v1/admin/quests/[id]/publish` | Mengubah `publishStatus` menjadi `"PUBLISHED"` **hanya jika** quest sudah memiliki `>= 1` `QuestTestCase` valid dan berelasi ke `Chapter` yang sah. |
