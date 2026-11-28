import { NextRequest } from "next/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ALL_QUESTS } from "@/data/quests";
import { requireAdmin } from "@/lib/server/auth";
import { prisma } from "@/lib/server/prisma";
import { serverRateLimiter } from "@/lib/server/rate-limit";
import { seedDatabase } from "@/lib/server/seed-curriculum";
import {
  cleanupIsolatedTestSchema,
  type IsolatedSchemaHandle,
  prepareIsolatedTestSchema,
} from "../helpers/test-db";

import { POST as loginPost } from "@/app/api/v1/auth/login/route";
import { POST as logoutPost } from "@/app/api/v1/auth/logout/route";
import { GET as meGet } from "@/app/api/v1/auth/me/route";
import { POST as registerPost } from "@/app/api/v1/auth/register/route";
import { GET as achievementsGet } from "@/app/api/v1/achievements/route";
import { POST as completeLessonPost } from "@/app/api/v1/lessons/[lessonSlug]/complete/route";
import { GET as lessonGet } from "@/app/api/v1/lessons/[lessonSlug]/route";
import { GET as profileGet, PATCH as profilePatch } from "@/app/api/v1/profile/route";
import { GET as historyGet } from "@/app/api/v1/progress/history/route";
import { POST as mergeGuestPost } from "@/app/api/v1/progress/merge-guest/route";
import { GET as summaryGet } from "@/app/api/v1/progress/summary/route";
import { PUT as questDraftPut } from "@/app/api/v1/quests/[questSlug]/draft/route";
import { GET as questGet } from "@/app/api/v1/quests/[questSlug]/route";
import { POST as questSubmitPost } from "@/app/api/v1/quests/[questSlug]/submit/route";
import { GET as worldDetailGet } from "@/app/api/v1/worlds/[worldSlug]/route";
import { GET as worldsGet } from "@/app/api/v1/worlds/route";

function makeRequest(
  pathname: string,
  options: {
    method?: string;
    body?: unknown;
    cookie?: string;
    origin?: string;
    ip?: string;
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
  headers.set("x-forwarded-for", options.ip ?? "127.0.0.1");

  return new NextRequest(`http://localhost:3000${pathname}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });
}

function extractSessionCookiePair(response: Response): string {
  const setCookie = response.headers.get("set-cookie");
  if (!setCookie) {
    return "";
  }
  return setCookie.split(";")[0] ?? "";
}

describe("Backend API v1 integration tests (Prisma + PostgreSQL)", () => {
  let dbHandle: IsolatedSchemaHandle | undefined;
  const prevAppOrigin = process.env.APP_ORIGIN;

  beforeAll(async () => {
    dbHandle = await prepareIsolatedTestSchema("vitest_backend_api");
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

  it("registers user, checks /me, logs out & invalidates session cleanly", async () => {
    const regRes = await registerPost(
      makeRequest("/api/v1/auth/register", {
        method: "POST",
        body: {
          email: "Siti.Pemula@Example.Test",
          password: "PasswordAman123",
          displayName: "Siti Kode",
        },
        ip: "10.0.0.1",
      }),
    );

    expect(regRes.status).toBe(201);
    const setCookieHeader = regRes.headers.get("set-cookie") ?? "";
    expect(setCookieHeader.toLowerCase()).toContain("httponly");
    const cookie = extractSessionCookiePair(regRes);
    expect(cookie).toContain("kgs_session=");

    const regJson = await regRes.json();
    expect(regJson.ok).toBe(true);
    expect(regJson.data.user.email).toBe("siti.pemula@example.test");
    expect(regJson.data.user.passwordHash).toBeUndefined();

    // Duplicate email rejected
    const dupRes = await registerPost(
      makeRequest("/api/v1/auth/register", {
        method: "POST",
        body: {
          email: "siti.pemula@example.test",
          password: "PasswordAman123",
        },
        ip: "10.0.0.2",
      }),
    );
    expect(dupRes.status).toBe(409);

    // Session valid on /auth/me
    const meRes = await meGet(
      makeRequest("/api/v1/auth/me", { cookie }),
    );
    expect(meRes.status).toBe(200);
    const meJson = await meRes.json();
    expect(meJson.data.authenticated).toBe(true);
    expect(meJson.data.user.email).toBe("siti.pemula@example.test");

    // Logout clears session in DB
    const outRes = await logoutPost(
      makeRequest("/api/v1/auth/logout", { method: "POST", cookie }),
    );
    expect(outRes.status).toBe(200);

    // Subsequent call with revoked cookie fails / shows unauthenticated
    const afterOutProfile = await profileGet(
      makeRequest("/api/v1/profile", { cookie }),
    );
    expect(afterOutProfile.status).toBe(401);
  });

  it("rejects unauthorized access, cross-origin CSRF, non-admin role, and rate-limits bad logins", async () => {
    const unauthSummary = await summaryGet(
      makeRequest("/api/v1/progress/summary"),
    );
    expect(unauthSummary.status).toBe(401);

    const unauthComplete = await completeLessonPost(
      makeRequest("/api/v1/lessons/html-struktur-dokumen/complete", {
        method: "POST",
      }),
      { params: Promise.resolve({ lessonSlug: "html-struktur-dokumen" }) },
    );
    expect(unauthComplete.status).toBe(401);

    // Cross-origin CSRF blocked
    const csrfRes = await loginPost(
      makeRequest("/api/v1/auth/login", {
        method: "POST",
        origin: "https://evil-attacker.invalid",
        body: { email: "demo-learner@example.invalid", password: "wrong" },
      }),
    );
    expect(csrfRes.status).toBe(403);

    // Wrong password rejected with 401 and rate limited after 10 attempts
    for (let i = 0; i < 10; i += 1) {
      const failRes = await loginPost(
        makeRequest("/api/v1/auth/login", {
          method: "POST",
          ip: "10.0.0.99",
          body: {
            email: "demo-learner@example.invalid",
            password: "SalahPassword",
          },
        }),
      );
      expect(failRes.status).toBe(401);
    }

    const throttledRes = await loginPost(
      makeRequest("/api/v1/auth/login", {
        method: "POST",
        ip: "10.0.0.99",
        body: {
          email: "demo-learner@example.invalid",
          password: "SalahPassword",
        },
      }),
    );
    expect(throttledRes.status).toBe(429);
    expect(throttledRes.headers.get("Retry-After")).toBeTruthy();

    // RBAC check: learner forbidden on requireAdmin, demo-admin allowed
    serverRateLimiter.reset();
    const learnerLogin = await loginPost(
      makeRequest("/api/v1/auth/login", {
        method: "POST",
        body: {
          email: "demo-learner@example.invalid",
          password: "DemoBelajar123!",
        },
      }),
    );
    const learnerCookie = extractSessionCookiePair(learnerLogin);
    const learnerAdminCheck = await requireAdmin(
      makeRequest("/api/v1/admin/worlds", { cookie: learnerCookie }),
      prisma,
    );
    expect("response" in learnerAdminCheck && learnerAdminCheck.response.status).toBe(
      403,
    );

    const adminLogin = await loginPost(
      makeRequest("/api/v1/auth/login", {
        method: "POST",
        body: {
          email: "demo-admin@example.invalid",
          password: "DemoBelajar123!",
        },
      }),
    );
    const adminCookie = extractSessionCookiePair(adminLogin);
    const adminCheck = await requireAdmin(
      makeRequest("/api/v1/admin/worlds", { cookie: adminCookie }),
      prisma,
    );
    expect("session" in adminCheck && adminCheck.session.user.role).toBe("ADMIN");
  });

  it("enforces anti-IDOR isolation, strict profile schema validation, & locked world blocking", async () => {
    const userARes = await registerPost(
      makeRequest("/api/v1/auth/register", {
        method: "POST",
        ip: "10.0.1.1",
        body: {
          email: "user-a@example.test",
          password: "PasswordAman123",
          displayName: "Pemain A",
        },
      }),
    );
    const cookieA = extractSessionCookiePair(userARes);

    const userBRes = await registerPost(
      makeRequest("/api/v1/auth/register", {
        method: "POST",
        ip: "10.0.1.2",
        body: {
          email: "user-b@example.test",
          password: "PasswordAman123",
          displayName: "Pemain B",
        },
      }),
    );
    const cookieB = extractSessionCookiePair(userBRes);

    // Reject strict foreign fields like totalXp / role on PATCH /profile
    const tamperRes = await profilePatch(
      makeRequest("/api/v1/profile", {
        method: "PATCH",
        cookie: cookieA,
        body: { displayName: "Hacker", totalXp: 99999 },
      }),
    );
    expect(tamperRes.status).toBe(400);

    // Save draft for User A -> User B cannot see it
    const saveDraftRes = await questDraftPut(
      makeRequest("/api/v1/quests/quest-html-struktur-dokumen/draft", {
        method: "PUT",
        cookie: cookieA,
        body: {
          htmlCode: "<main><h1>Milik A</h1><p>Draft rahasia A.</p></main>",
          cssCode: "main { color: #69d391; }",
        },
      }),
      { params: Promise.resolve({ questSlug: "quest-html-struktur-dokumen" }) },
    );
    expect(saveDraftRes.status).toBe(200);

    const questForB = await questGet(
      makeRequest("/api/v1/quests/quest-html-struktur-dokumen", { cookie: cookieB }),
      { params: Promise.resolve({ questSlug: "quest-html-struktur-dokumen" }) },
    );
    const questForBJson = await questForB.json();
    expect(questForB.status).toBe(200);
    expect(questForBJson.data.submission.latestDraft).toBeNull();

    // Draft over 20,000 chars rejected
    const hugeDraftRes = await questDraftPut(
      makeRequest("/api/v1/quests/quest-html-struktur-dokumen/draft", {
        method: "PUT",
        cookie: cookieA,
        body: {
          htmlCode: "a".repeat(20_005),
          cssCode: "",
        },
      }),
      { params: Promise.resolve({ questSlug: "quest-html-struktur-dokumen" }) },
    );
    expect(hugeDraftRes.status).toBe(400);

    // Locked world CSS Workshop rejected before HTML Village complete
    const lockedQuestSubmit = await questSubmitPost(
      makeRequest("/api/v1/quests/quest-css-menghubungkan-css/submit", {
        method: "POST",
        cookie: cookieA,
        body: {
          htmlCode: "<section class='papan-bengkel'><h1>Tes</h1></section>",
          cssCode: ".papan-bengkel { padding: 16px; }",
          allPassed: true,
          testResults: [
            { testCaseId: "q6-border", status: "passed", actualSummary: "ok" },
            { testCaseId: "q6-padding", status: "passed", actualSummary: "ok" },
            { testCaseId: "q6-background", status: "passed", actualSummary: "ok" },
            { testCaseId: "q6-h1-color", status: "passed", actualSummary: "ok" },
          ],
        },
      }),
      { params: Promise.resolve({ questSlug: "quest-css-menghubungkan-css" }) },
    );
    expect(lockedQuestSubmit.status).toBe(403);
  });

  it("enforces idempotent lesson + quest + achievement rewards, snapshot storage, & guest progress merge", async () => {
    const reg = await registerPost(
      makeRequest("/api/v1/auth/register", {
        method: "POST",
        ip: "10.0.2.1",
        body: {
          email: "reward-tester@example.test",
          password: "PasswordAman123",
          displayName: "Rani Reward",
        },
      }),
    );
    const cookie = extractSessionCookiePair(reg);

    // Public curriculum endpoints work cleanly
    const worldsRes = await worldsGet(makeRequest("/api/v1/worlds", { cookie }));
    expect(worldsRes.status).toBe(200);
    const detailRes = await worldDetailGet(
      makeRequest("/api/v1/worlds/html-village", { cookie }),
      { params: Promise.resolve({ worldSlug: "html-village" }) },
    );
    expect(detailRes.status).toBe(200);
    const lessonInfoRes = await lessonGet(
      makeRequest("/api/v1/lessons/html-struktur-dokumen", { cookie }),
      { params: Promise.resolve({ lessonSlug: "html-struktur-dokumen" }) },
    );
    expect(lessonInfoRes.status).toBe(200);

    // Lesson complete twice -> +10 XP once only
    const l1First = await completeLessonPost(
      makeRequest("/api/v1/lessons/html-struktur-dokumen/complete", {
        method: "POST",
        cookie,
      }),
      { params: Promise.resolve({ lessonSlug: "html-struktur-dokumen" }) },
    );
    const l1FirstJson = await l1First.json();
    expect(l1First.status).toBe(200);
    expect(l1FirstJson.data.xpAwarded).toBe(10);
    expect(l1FirstJson.data.totalXp).toBe(10);

    const l1Repeat = await completeLessonPost(
      makeRequest("/api/v1/lessons/html-struktur-dokumen/complete", {
        method: "POST",
        cookie,
      }),
      { params: Promise.resolve({ lessonSlug: "html-struktur-dokumen" }) },
    );
    const l1RepeatJson = await l1Repeat.json();
    expect(l1RepeatJson.data.alreadyCompleted).toBe(true);
    expect(l1RepeatJson.data.totalXpAwarded).toBe(0);
    expect(l1RepeatJson.data.totalXp).toBe(10);

    // Submit Quest 1 -> +50 XP + Achievement "Langkah Pertama" (+20 XP) = 80 XP total
    const q1 = ALL_QUESTS[0];
    const q1Submit = await questSubmitPost(
      makeRequest(`/api/v1/quests/${q1.slug}/submit`, {
        method: "POST",
        cookie,
        body: {
          htmlCode:
            "<main><h1>Gerbang Web</h1><p>Selamat datang di HTML Village.</p><script>window.__xss=1</script></main>",
          cssCode: "main { padding: 16px; }",
          allPassed: true,
          testResults: q1.testCases.map((tc) => ({
            testCaseId: tc.id,
            status: "passed",
            actualSummary: "Terpenuhi",
          })),
        },
      }),
      { params: Promise.resolve({ questSlug: q1.slug }) },
    );
    const q1Json = await q1Submit.json();
    expect(q1Submit.status).toBe(200);
    expect(q1Json.data.alreadyCompleted).toBe(false);
    expect(q1Json.data.xpAwarded).toBe(50);
    expect(q1Json.data.achievementBonusXp).toBe(20);
    expect(q1Json.data.totalXp).toBe(80);
    expect(q1Json.data.newlyUnlockedAchievements[0].id).toBe("ach-first-step");

    // Verify passingSnapshot persisted and <script> stripped
    const q1Fetch = await questGet(
      makeRequest(`/api/v1/quests/${q1.slug}`, { cookie }),
      { params: Promise.resolve({ questSlug: q1.slug }) },
    );
    const q1FetchJson = await q1Fetch.json();
    expect(q1FetchJson.data.submission.passingSnapshot.htmlCode).not.toContain(
      "<script>",
    );

    // Replay Quest 1 -> 0 duplicate XP
    const q1Replay = await questSubmitPost(
      makeRequest(`/api/v1/quests/${q1.slug}/submit`, {
        method: "POST",
        cookie,
        body: {
          htmlCode: "<main><h1>Gerbang Web</h1><p>Versi ulang rapi.</p></main>",
          cssCode: "main { padding: 16px; }",
          allPassed: true,
          testResults: q1.testCases.map((tc) => ({
            testCaseId: tc.id,
            status: "passed",
            actualSummary: "Terpenuhi",
          })),
        },
      }),
      { params: Promise.resolve({ questSlug: q1.slug }) },
    );
    const q1ReplayJson = await q1Replay.json();
    expect(q1ReplayJson.data.alreadyCompleted).toBe(true);
    expect(q1ReplayJson.data.totalXpAwarded).toBe(0);
    expect(q1ReplayJson.data.totalXp).toBe(80);

    // Guest merge imports remaining HTML Village items & skips already completed without duplicating XP
    const mergeRes = await mergeGuestPost(
      makeRequest("/api/v1/progress/merge-guest", {
        method: "POST",
        cookie,
        body: {
          completedLessonSlugs: [
            "html-struktur-dokumen",
            "html-heading-paragraf",
          ],
          completedQuestSlugs: [
            "quest-html-struktur-dokumen",
            "quest-html-heading-paragraf",
          ],
        },
      }),
    );
    const mergeJson = await mergeRes.json();
    expect(mergeRes.status).toBe(200);
    expect(mergeJson.data.mergedLessons).toBe(1);
    expect(mergeJson.data.mergedQuests).toBe(1);
    expect(mergeJson.data.totalXpAwarded).toBe(60);
    expect(mergeJson.data.summary.profile.totalXp).toBe(140);

    // History & Achievements endpoints reflect persisted state
    const [histRes, achRes] = await Promise.all([
      historyGet(makeRequest("/api/v1/progress/history", { cookie })),
      achievementsGet(makeRequest("/api/v1/achievements", { cookie })),
    ]);
    const histJson = await histRes.json();
    const achJson = await achRes.json();
    expect(histRes.status).toBe(200);
    expect(histJson.data.items.length).toBe(5);
    expect(achRes.status).toBe(200);
    expect(
      achJson.data.achievements.find(
        (a: { id: string }) => a.id === "ach-first-step",
      )?.unlocked,
    ).toBe(true);
  });
});
