import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  ApiClientError,
  authLogin,
  authMe,
  getProgressSummaryApi,
  isApiClientError,
} from "@/lib/api-client";
import {
  clearGuestProgressStorage,
  dispatchCompleteLesson,
  dispatchCompleteQuest,
  getGuestProgressPayloadForMerge,
  getGuestQuestDraft,
  saveGuestQuestDraft,
} from "@/lib/progress-store";

describe("ApiClientError & typed API client envelope parsing", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("mengembalikan payload data saat envelope ok bernilai true", async () => {
    globalThis.fetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          ok: true,
          data: {
            authenticated: false,
            user: null,
            profile: null,
          },
        }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      ),
    );

    const data = await authMe();
    expect(data).toEqual({
      authenticated: false,
      user: null,
      profile: null,
    });
    expect(globalThis.fetch).toHaveBeenCalledWith(
      "/api/v1/auth/me",
      expect.objectContaining({
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      }),
    );
  });

  it("melempar ApiClientError terstruktur saat server mengembalikan 401 atau 400 dengan details", async () => {
    globalThis.fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ok: false,
          error: {
            code: "UNAUTHORIZED",
            message: "Sesi berakhir.",
          },
        }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      ),
    );

    let caught: unknown;
    try {
      await getProgressSummaryApi();
    } catch (err) {
      caught = err;
    }

    expect(isApiClientError(caught)).toBe(true);
    expect(caught).toBeInstanceOf(ApiClientError);
    expect((caught as ApiClientError).status).toBe(401);
    expect((caught as ApiClientError).code).toBe("UNAUTHORIZED");
    expect((caught as ApiClientError).message).toBe("Sesi berakhir.");

    globalThis.fetch = vi.fn().mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          ok: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Data tidak valid.",
            details: { email: ["Format email tidak valid."] },
          },
        }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      ),
    );

    try {
      await authLogin({ email: "salah", password: "123" });
      expect.unreachable("Harus melempar error validasi");
    } catch (err) {
      expect((err as ApiClientError).status).toBe(400);
      expect((err as ApiClientError).code).toBe("VALIDATION_ERROR");
      expect((err as ApiClientError).details?.email?.[0]).toContain("Format");
    }
  });

  it("menangani network error secara aman sebagai NETWORK_ERROR status 0", async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error("ECONNREFUSED"));

    await expect(authMe()).rejects.toMatchObject({
      status: 0,
      code: "NETWORK_ERROR",
    });
  });
});

describe("guest progress merge helper dengan window.localStorage tersimulasi", () => {
  const memoryStorage = new Map<string, string>();
  const originalWindow = globalThis.window;

  beforeEach(() => {
    memoryStorage.clear();
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        localStorage: {
          getItem: (k: string) => memoryStorage.get(k) ?? null,
          setItem: (k: string, v: string) => {
            memoryStorage.set(k, v);
          },
          removeItem: (k: string) => {
            memoryStorage.delete(k);
          },
        },
        addEventListener: vi.fn(),
      },
    });
    clearGuestProgressStorage();
  });

  afterEach(() => {
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: originalWindow,
    });
  });

  it("mengembalikan null saat tamu belum punya progres lalu mengumpulkan lesson, quest, dan draft secara bersih", () => {
    expect(getGuestProgressPayloadForMerge()).toBeNull();

    dispatchCompleteLesson("html-struktur-dokumen");
    dispatchCompleteQuest("quest-html-struktur-dokumen");
    saveGuestQuestDraft(
      "quest-html-struktur-dokumen",
      "<!doctype html><html><body><h1>Halo</h1></body></html>",
      "",
    );

    expect(getGuestQuestDraft("quest-html-struktur-dokumen")?.htmlCode).toContain(
      "<h1>Halo</h1>",
    );

    const payload = getGuestProgressPayloadForMerge();
    expect(payload).toEqual({
      completedLessonSlugs: ["html-struktur-dokumen"],
      completedQuestSlugs: ["quest-html-struktur-dokumen"],
      drafts: [
        {
          questSlug: "quest-html-struktur-dokumen",
          htmlCode: "<!doctype html><html><body><h1>Halo</h1></body></html>",
          cssCode: "",
        },
      ],
    });

    clearGuestProgressStorage();
    expect(getGuestProgressPayloadForMerge()).toBeNull();
    expect(getGuestQuestDraft("quest-html-struktur-dokumen")).toBeNull();
  });
});
