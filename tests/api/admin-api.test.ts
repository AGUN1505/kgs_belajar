import { NextRequest } from "next/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ALL_QUESTS } from "@/data/quests";
import { prisma } from "@/lib/server/prisma";
import { serverRateLimiter } from "@/lib/server/rate-limit";
import { seedDatabase } from "@/lib/server/seed-curriculum";
import {
  cleanupIsolatedTestSchema,
  type IsolatedSchemaHandle,
  prepareIsolatedTestSchema,
} from "../helpers/test-db";

import { GET as adminWorldsGet, POST as adminWorldsPost } from "@/app/api/v1/admin/worlds/route";
import { PATCH as adminWorldPatch } from "@/app/api/v1/admin/worlds/[id]/route";
import { POST as adminChaptersPost } from "@/app/api/v1/admin/chapters/route";
import {
  DELETE as adminChapterDelete,
  PATCH as adminChapterPatch,
} from "@/app/api/v1/admin/chapters/[id]/route";
import { POST as adminLessonsPost } from "@/app/api/v1/admin/lessons/route";
import {
  GET as adminLessonGet,
  PATCH as adminLessonPatch,
} from "@/app/api/v1/admin/lessons/[id]/route";
import { POST as adminQuestsPost } from "@/app/api/v1/admin/quests/route";
import {
  GET as adminQuestGet,
  PATCH as adminQuestPatch,
} from "@/app/api/v1/admin/quests/[id]/route";
import { POST as adminQuestPublishPost } from "@/app/api/v1/admin/quests/[id]/publish/route";
import { POST as adminTestCasesPost } from "@/app/api/v1/admin/quests/[id]/test-cases/route";
import { DELETE as adminTestCaseDelete } from "@/app/api/v1/admin/test-cases/[tcId]/route";
import { POST as loginPost } from "@/app/api/v1/auth/login/route";
import { POST as completeLessonPost } from "@/app/api/v1/lessons/[lessonSlug]/complete/route";
import { GET as summaryGet } from "@/app/api/v1/progress/summary/route";
import { GET as questPublicGet } from "@/app/api/v1/quests/[questSlug]/route";
import { POST as questSubmitPost } from "@/app/api/v1/quests/[questSlug]/submit/route";

function makeRequest(
  pathname: string,
  options: {
    method?: string;
    body?: unknown;
    cookie?: string;
    origin?: string;
  } = {},
): NextRequest {
  const headers = new Headers();
  if (options.body !== undefined) {
    headers.set("content-type", "application/json");
  }
  if (options.cookie) {
    headers.set("cookie", options.cookie);
  }
  if (options.origin) {
    headers.set("origin", options.origin);
  }
  headers.set("x-forwarded-for", "127.0.0.1");

  return new NextRequest(`http://localhost:3000${pathname}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
}

function extractSessionCookiePair(response: Response): string {
  const setCookie = response.headers.get("set-cookie");
  if (!setCookie) return "";
  return setCookie.split(";")[0] ?? "";
}

async function loginAs(email: string): Promise<string> {
  const res = await loginPost(
    makeRequest("/api/v1/auth/login", {
      method: "POST",
      body: { email, password: "DemoBelajar123!" },
    }),
  );
  expect(res.status).toBe(200);
  return extractSessionCookiePair(res);
}

describe("Admin CMS API v1 integration tests", () => {
  let dbHandle: IsolatedSchemaHandle | undefined;
  const prevAppOrigin = process.env.APP_ORIGIN;

  beforeAll(async () => {
    dbHandle = await prepareIsolatedTestSchema("vitest_admin_api");
    process.env.APP_ORIGIN = "http://localhost:3000";

    await seedDatabase(prisma, { includeDemoUsers: true });
  });

  beforeEach(() => {
    serverRateLimiter.reset();
  });

  afterAll(async () => {
    await cleanupIsolatedTestSchema(dbHandle, prisma);
    if (prevAppOrigin === undefined) {
      delete process.env.APP_ORIGIN;
    } else {
      process.env.APP_ORIGIN = prevAppOrigin;
    }
  });

  it("menolak akses non-admin (401/403) dan CSRF cross-origin", async () => {
    const unauthRes = await adminWorldsGet(makeRequest("/api/v1/admin/worlds"));
    expect(unauthRes.status).toBe(401);

    const learnerCookie = await loginAs("demo-learner@example.invalid");
    const learnerGet = await adminWorldsGet(
      makeRequest("/api/v1/admin/worlds", { cookie: learnerCookie }),
    );
    expect(learnerGet.status).toBe(403);

    const learnerCreate = await adminChaptersPost(
      makeRequest("/api/v1/admin/chapters", {
        method: "POST",
        cookie: learnerCookie,
        body: {
          worldId: "fake",
          order: 99,
          title: "Forbidden Chapter",
          topicTag: "tag",
        },
      }),
    );
    expect(learnerCreate.status).toBe(403);

    const adminCookie = await loginAs("demo-admin@example.invalid");
    const csrfRes = await adminChaptersPost(
      makeRequest("/api/v1/admin/chapters", {
        method: "POST",
        cookie: adminCookie,
        origin: "https://evil.example",
        body: {
          worldId: "fake",
          order: 99,
          title: "CSRF",
          topicTag: "csrf",
        },
      }),
    );
    expect(csrfRes.status).toBe(403);
  });

  it("menegakkan validasi konten ketat: circular prerequisite, skrip berbahaya, quiz invalid, dan publish quest 0 test case", async () => {
    const adminCookie = await loginAs("demo-admin@example.invalid");
    const listRes = await adminWorldsGet(
      makeRequest("/api/v1/admin/worlds", { cookie: adminCookie }),
    );
    expect(listRes.status).toBe(200);
    const listJson = (await listRes.json()) as {
      data: {
        worlds: Array<{
          id: string;
          slug: string;
          chapters: Array<{ id: string; order: number; quest: { id: string } | null }>;
        }>;
      };
    };

    const htmlWorld = listJson.data.worlds.find((w) => w.slug === "html-village")!;

    // 1. Circular prerequisite: css-workshop already requires html-village -> setting html-village prerequisite = css-workshop must fail
    const circularRes = await adminWorldPatch(
      makeRequest(`/api/v1/admin/worlds/${htmlWorld.id}`, {
        method: "PATCH",
        cookie: adminCookie,
        body: { prerequisiteWorldSlug: "css-workshop" },
      }),
      { params: Promise.resolve({ id: htmlWorld.id }) },
    );
    expect(circularRes.status).toBe(400);

    // 2. Buat chapter sementara lalu uji validasi lesson & quest
    const chRes = await adminChaptersPost(
      makeRequest("/api/v1/admin/chapters", {
        method: "POST",
        cookie: adminCookie,
        body: {
          worldId: htmlWorld.id,
          order: 10,
          title: "Chapter Validasi",
          topicTag: "validasi",
          publishStatus: "DRAFT",
        },
      }),
    );
    expect(chRes.status).toBe(201);
    const chJson = (await chRes.json()) as { data: { chapter: { id: string } } };
    const chId = chJson.data.chapter.id;

    // Lesson tanpa isCorrect = true harus gagal 400
    const badLessonRes = await adminLessonsPost(
      makeRequest("/api/v1/admin/lessons", {
        method: "POST",
        cookie: adminCookie,
        body: {
          chapterId: chId,
          slug: "lesson-invalid-quiz",
          title: "Materi Invalid",
          estimatedMinutes: 5,
          xpReward: 10,
          publishStatus: "DRAFT",
          content: {
            storyIntro: {
              settingTag: "TES",
              title: "Intro Tes",
              narrative: "Narasi pengantar cukup panjang.",
            },
            dialogue: [
              { speaker: "Aria", role: "Pemandu", characterId: "aria", text: "Halo pembelajar!" },
            ],
            objectives: ["Memahami validasi"],
            explanations: [
              { heading: "Dasar", paragraphs: ["Paragraf penjelasan validasi."] },
            ],
            codeExample: {
              title: "Contoh",
              caption: "Caption contoh kode.",
              htmlCode: "<p>Halo</p>",
            },
            quickPractice: {
              prompt: "Pertanyaan tanpa jawaban benar?",
              options: [
                { id: "a", label: "Opsi A", isCorrect: false, feedback: "Salah." },
                { id: "b", label: "Opsi B", isCorrect: false, feedback: "Juga salah." },
              ],
              hint: "Petunjuk kuis.",
            },
          },
        },
      }),
    );
    expect(badLessonRes.status).toBe(400);

    // Quest dengan <script> di starterHtml harus gagal 400
    const xssQuestRes = await adminQuestsPost(
      makeRequest("/api/v1/admin/quests", {
        method: "POST",
        cookie: adminCookie,
        body: {
          chapterId: chId,
          slug: "quest-xss-blocked",
          title: "Quest XSS",
          summary: "Ringkasan quest valid.",
          xpReward: 50,
          estimatedMinutes: 8,
          previewTheme: "dark",
          scenarioTag: "Tes XSS",
          brief: "Brief quest cukup panjang untuk validasi.",
          starterHtml: "<script>alert(1)</script><p>Halo</p>",
          starterCss: "",
          criteria: [{ id: "c1", label: "Kriteria 1", detail: "Detail kriteria 1." }],
          hints: ["Petunjuk pertama minimal empat huruf."],
        },
      }),
    );
    expect(xssQuestRes.status).toBe(400);

    // Buat Quest valid (otomatis DRAFT) -> uji publish saat 0 test case -> harus ditolak 400
    const goodQuestRes = await adminQuestsPost(
      makeRequest("/api/v1/admin/quests", {
        method: "POST",
        cookie: adminCookie,
        body: {
          chapterId: chId,
          slug: "quest-validasi-draft",
          title: "Quest Validasi",
          summary: "Ringkasan quest valid.",
          xpReward: 50,
          estimatedMinutes: 8,
          previewTheme: "dark",
          scenarioTag: "Tes Validasi",
          brief: "Brief quest cukup panjang untuk validasi.",
          starterHtml: "<main><h1>Halo</h1></main>",
          starterCss: "main { padding: 12px; }",
          criteria: [{ id: "c1", label: "Ada main", detail: "Elemen main tersedia." }],
          hints: ["Pertahankan elemen main."],
        },
      }),
    );
    expect(goodQuestRes.status).toBe(201);
    const questJson = (await goodQuestRes.json()) as {
      data: { quest: { id: string; publishStatus: string } };
    };
    expect(questJson.data.quest.publishStatus).toBe("DRAFT");
    const qId = questJson.data.quest.id;

    const failPublishRes = await adminQuestPublishPost(
      makeRequest(`/api/v1/admin/quests/${qId}/publish`, {
        method: "POST",
        cookie: adminCookie,
        body: { publishStatus: "PUBLISHED" },
      }),
      { params: Promise.resolve({ id: qId }) },
    );
    expect(failPublishRes.status).toBe(400);

    // Rule invalid pada test case harus ditolak 400
    const badTcRes = await adminTestCasesPost(
      makeRequest(`/api/v1/admin/quests/${qId}/test-cases`, {
        method: "POST",
        cookie: adminCookie,
        body: {
          codeId: "tc-invalid",
          order: 1,
          title: "Rule Rusak",
          description: "Rule tidak valid.",
          category: "dom",
          rule: { kind: "element_exists", selector: "" },
          failureHint: "Hint minimal.",
        },
      }),
      { params: Promise.resolve({ id: qId }) },
    );
    expect(badTcRes.status).toBe(400);

    // Tambah 1 test case valid -> publish sukses 200 -> hapus test case terakhir saat PUBLISHED ditolak 409
    const goodTcRes = await adminTestCasesPost(
      makeRequest(`/api/v1/admin/quests/${qId}/test-cases`, {
        method: "POST",
        cookie: adminCookie,
        body: {
          codeId: "tc-main-ok",
          order: 1,
          title: "Elemen main ada",
          description: "Cek main tersedia.",
          category: "dom",
          rule: { kind: "element_exists", selector: "main" },
          failureHint: "Jangan hapus tag main.",
        },
      }),
      { params: Promise.resolve({ id: qId }) },
    );
    expect(goodTcRes.status).toBe(201);
    const tcId = ((await goodTcRes.json()) as { data: { testCase: { id: string } } }).data.testCase.id;

    const okPublishRes = await adminQuestPublishPost(
      makeRequest(`/api/v1/admin/quests/${qId}/publish`, {
        method: "POST",
        cookie: adminCookie,
        body: { publishStatus: "PUBLISHED" },
      }),
      { params: Promise.resolve({ id: qId }) },
    );
    expect(okPublishRes.status).toBe(200);

    const forbidDeleteTcRes = await adminTestCaseDelete(
      makeRequest(`/api/v1/admin/test-cases/${tcId}`, {
        method: "DELETE",
        cookie: adminCookie,
      }),
      { params: Promise.resolve({ tcId }) },
    );
    expect(forbidDeleteTcRes.status).toBe(409);

    // Hapus chapter uji coba (0 progres siswa) harus sukses 200
    const cleanDeleteChRes = await adminChapterDelete(
      makeRequest(`/api/v1/admin/chapters/${chId}`, {
        method: "DELETE",
        cookie: adminCookie,
      }),
      { params: Promise.resolve({ id: chId }) },
    );
    expect(cleanDeleteChRes.status).toBe(200);
  });

  it("melindungi progres pengguna saat admin memperbarui konten dan menolak hapus chapter/ganti slug berprogres", async () => {
    const learnerCookie = await loginAs("demo-learner@example.invalid");

    // 1. Learner selesaikan Lesson 1 & Quest 1 (80 XP)
    const l1Res = await completeLessonPost(
      makeRequest("/api/v1/lessons/html-struktur-dokumen/complete", {
        method: "POST",
        cookie: learnerCookie,
        body: {},
      }),
      { params: Promise.resolve({ lessonSlug: "html-struktur-dokumen" }) },
    );
    expect(l1Res.status).toBe(200);

    const q1Def = ALL_QUESTS[0]!;
    const q1Res = await questSubmitPost(
      makeRequest(`/api/v1/quests/${q1Def.slug}/submit`, {
        method: "POST",
        cookie: learnerCookie,
        body: {
          htmlCode: "<main><h1>Selamat Datang</h1><p>Paragraf warga desa web aktif.</p></main>",
          cssCode: q1Def.starterCss,
          allPassed: true,
          testResults: q1Def.testCases.map((tc) => ({
            testCaseId: tc.id,
            status: "passed",
            actualSummary: "Lolos",
          })),
        },
      }),
      { params: Promise.resolve({ questSlug: q1Def.slug }) },
    );
    expect(q1Res.status).toBe(200);

    // 2. Admin update judul & brief Quest 1 -> sukses & live di API publik tanpa merusak progres siswa
    const adminCookie = await loginAs("demo-admin@example.invalid");
    const worldsRes = await adminWorldsGet(
      makeRequest("/api/v1/admin/worlds", { cookie: adminCookie }),
    );
    const worldsJson = (await worldsRes.json()) as {
      data: { worlds: Array<{ slug: string; chapters: Array<{ id: string; order: number; lesson: { id: string } | null; quest: { id: string } | null }> }> };
    };
    const ch1 = worldsJson.data.worlds
      .find((w) => w.slug === "html-village")!
      .chapters.find((c) => c.order === 1)!;

    const updatedTitle = "Membangun Gerbang Desa HTML v2";
    const patchQuestRes = await adminQuestPatch(
      makeRequest(`/api/v1/admin/quests/${ch1.quest!.id}`, {
        method: "PATCH",
        cookie: adminCookie,
        body: {
          title: updatedTitle,
          brief: "Instruksi baru dari kurator untuk Gerbang Desa HTML.",
        },
      }),
      { params: Promise.resolve({ id: ch1.quest!.id }) },
    );
    expect(patchQuestRes.status).toBe(200);

    // Ganti slug quest yang sudah ada submission harus ditolak 409
    const renameSlugRes = await adminQuestPatch(
      makeRequest(`/api/v1/admin/quests/${ch1.quest!.id}`, {
        method: "PATCH",
        cookie: adminCookie,
        body: { slug: "slug-berubah-bahaya" },
      }),
      { params: Promise.resolve({ id: ch1.quest!.id }) },
    );
    expect(renameSlugRes.status).toBe(409);

    // Ganti slug lesson yang sudah diselesaikan siswa harus ditolak 409
    const renameLessonSlugRes = await adminLessonPatch(
      makeRequest(`/api/v1/admin/lessons/${ch1.lesson!.id}`, {
        method: "PATCH",
        cookie: adminCookie,
        body: { slug: "lesson-berubah-bahaya" },
      }),
      { params: Promise.resolve({ id: ch1.lesson!.id }) },
    );
    expect(renameLessonSlugRes.status).toBe(409);

    // Hapus chapter 1 yang berprogres harus ditolak 409
    const deleteCh1Res = await adminChapterDelete(
      makeRequest(`/api/v1/admin/chapters/${ch1.id}`, {
        method: "DELETE",
        cookie: adminCookie,
      }),
      { params: Promise.resolve({ id: ch1.id }) },
    );
    expect(deleteCh1Res.status).toBe(409);

    // Verifikasi live di API publik & progres learner tetap 80 XP utuh!
    const publicQ1Res = await questPublicGet(
      makeRequest(`/api/v1/quests/${q1Def.slug}`, { cookie: learnerCookie }),
      { params: Promise.resolve({ questSlug: q1Def.slug }) },
    );
    expect(publicQ1Res.status).toBe(200);
    const publicQ1Json = (await publicQ1Res.json()) as {
      data: { quest: { title: string; brief: string } };
    };
    expect(publicQ1Json.data.quest.title).toBe(updatedTitle);

    const summaryRes = await summaryGet(
      makeRequest("/api/v1/progress/summary", { cookie: learnerCookie }),
    );
    const summaryJson = (await summaryRes.json()) as {
      data: {
        profile: { totalXp: number };
        completedLessonSlugs: string[];
        completedQuestSlugs: string[];
      };
    };
    expect(summaryJson.data.profile.totalXp).toBe(80);
    expect(summaryJson.data.completedLessonSlugs).toContain("html-struktur-dokumen");
    expect(summaryJson.data.completedQuestSlugs).toContain(q1Def.slug);

    // Tambahan smoke test getAdminLesson/Quest & updateChapter
    const getLessonRes = await adminLessonGet(
      makeRequest(`/api/v1/admin/lessons/${ch1.lesson!.id}`, { cookie: adminCookie }),
      { params: Promise.resolve({ id: ch1.lesson!.id }) },
    );
    expect(getLessonRes.status).toBe(200);

    const getQuestRes = await adminQuestGet(
      makeRequest(`/api/v1/admin/quests/${ch1.quest!.id}`, { cookie: adminCookie }),
      { params: Promise.resolve({ id: ch1.quest!.id }) },
    );
    expect(getQuestRes.status).toBe(200);

    const patchCh1Res = await adminChapterPatch(
      makeRequest(`/api/v1/admin/chapters/${ch1.id}`, {
        method: "PATCH",
        cookie: adminCookie,
        body: { title: "Struktur Dokumen HTML" },
      }),
      { params: Promise.resolve({ id: ch1.id }) },
    );
    expect(patchCh1Res.status).toBe(200);

    const createNewWorldRes = await adminWorldsPost(
      makeRequest("/api/v1/admin/worlds", {
        method: "POST",
        cookie: adminCookie,
        body: {
          slug: "flexbox-arena-draft",
          order: 9,
          name: "Flexbox Arena",
          subtitle: "Draft Dunia Ekstra",
          focusSummary: "Ringkasan fokus dunia ekstra.",
          learningOutcome: "Hasil belajar dunia ekstra.",
          topics: ["Flexbox"],
          xpTotal: 100,
          landingStatus: "coming_soon",
          prerequisiteWorldSlug: "css-workshop",
          prerequisiteText: "Selesaikan CSS Workshop.",
          accentTone: "secondary",
          artworkSrc: "/assets/pixel/worlds/css-workshop.svg",
          artworkAlt: "Ilustrasi Flexbox Arena",
          mapCoordinate: { x: 85, y: 20 },
          publishStatus: "DRAFT",
        },
      }),
    );
    expect(createNewWorldRes.status).toBe(201);
  });
});
