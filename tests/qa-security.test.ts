import { describe, expect, it } from "vitest";
import {
  MAX_PLAYGROUND_CODE_LENGTH,
  preparePlaygroundPreview,
  sanitizeEvaluatorInputs,
} from "@/lib/sandbox";
import { serverRateLimiter } from "@/lib/server/rate-limit";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = relativeLuminance(foregroundHex);
  const l2 = relativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("WCAG 2.1 AA contrast compliance untuk seluruh token palet inti", () => {
  const pairs: Array<{ name: string; fg: string; bg: string; minRatio: number }> = [
    { name: "text on bg", fg: "#F9FAFB", bg: "#111827", minRatio: 4.5 },
    { name: "text on surface", fg: "#F9FAFB", bg: "#1F2937", minRatio: 4.5 },
    { name: "text on elevated", fg: "#F9FAFB", bg: "#283449", minRatio: 4.5 },
    { name: "muted on bg", fg: "#A1AAB8", bg: "#111827", minRatio: 4.5 },
    { name: "muted on surface", fg: "#A1AAB8", bg: "#1F2937", minRatio: 4.5 },
    { name: "primary-ink on primary", fg: "#0B1F14", bg: "#69D391", minRatio: 4.5 },
    { name: "secondary-ink on secondary", fg: "#091A29", bg: "#78BCEB", minRatio: 4.5 },
    { name: "gold-ink on gold", fg: "#1F1605", bg: "#F4C96B", minRatio: 4.5 },
    { name: "purple-ink on purple", fg: "#170F2B", bg: "#A78BFA", minRatio: 4.5 },
    { name: "danger on bg", fg: "#F87171", bg: "#111827", minRatio: 4.5 },
    { name: "danger on danger-surface", fg: "#F87171", bg: "#3B1A1E", minRatio: 4.5 },
  ];

  it("memenuhi rasio kontras >= 4.5:1 di seluruh pasangan teks dan latar tombol/badge", () => {
    for (const pair of pairs) {
      const ratio = contrastRatio(pair.fg, pair.bg);
      expect(ratio, `Kontras ${pair.name}: ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(
        pair.minRatio,
      );
    }
  });
});

describe("Sanitasi input berbahaya pada Playground HTML/CSS", () => {
  it("membersihkan <script>, inline event handler, svg onload, javascript:, iframe/object/embed, dan css break-out", () => {
    const dirtyHtml = `
      <main>
        <h1>Judul</h1>
        <script>window.__hack = 1;</script>
        <img src="x" onerror="alert(1)" alt="uji">
        <svg onload="fetch('https://evil.example')"></svg>
        <a href="javascript:alert(1)">Klik</a>
        <iframe src="https://evil.example"></iframe>
        <object data="x"></object>
        <embed src="x">
        <meta http-equiv="refresh" content="0;url=https://evil.example">
      </main>
    `;
    const dirtyCss = "body { color: red; } </style><script>alert(2)</script>";

    const res = sanitizeEvaluatorInputs(dirtyHtml, dirtyCss);
    expect(res.hasBlockedScriptTag).toBe(true);
    expect(res.hasBlockedUnsafeMarkup).toBe(true);
    expect(res.sanitizedHtml.toLowerCase()).not.toContain("<script");
    expect(res.sanitizedHtml.toLowerCase()).not.toContain("onerror");
    expect(res.sanitizedHtml.toLowerCase()).not.toContain("onload");
    expect(res.sanitizedHtml.toLowerCase()).not.toContain("javascript:");
    expect(res.sanitizedHtml.toLowerCase()).not.toContain("<iframe");
    expect(res.sanitizedHtml.toLowerCase()).not.toContain("<object");
    expect(res.sanitizedHtml.toLowerCase()).not.toContain("<embed");
    expect(res.sanitizedHtml.toLowerCase()).not.toContain("refresh");
    expect(res.sanitizedCss.toLowerCase()).not.toContain("</style");

    const preview = preparePlaygroundPreview(dirtyHtml, dirtyCss);
    expect(preview.exceedsLimit).toBe(false);
    expect(preview.hasBlockedScriptTag).toBe(true);
    expect(preview.hasBlockedUnsafeMarkup).toBe(true);
    expect(preview.srcDoc.toLowerCase()).not.toContain("<script");
  });

  it("mendeteksi batas panjang maksimal 20.000 karakter", () => {
    const oversized = "a".repeat(MAX_PLAYGROUND_CODE_LENGTH + 1);
    const htmlOverflow = preparePlaygroundPreview(oversized, "");
    expect(htmlOverflow.exceedsLimit).toBe(true);
    expect(htmlOverflow.exceedsHtmlLimit).toBe(true);
    expect(htmlOverflow.srcDoc).toBe("");

    const cssOverflow = preparePlaygroundPreview("<p>ok</p>", oversized);
    expect(cssOverflow.exceedsLimit).toBe(true);
    expect(cssOverflow.exceedsCssLimit).toBe(true);
    expect(cssOverflow.srcDoc).toBe("");
  });
});

describe("Sliding-window rate limiter security guard", () => {
  it("memblokir percobaan melebihi kuota lalu pulih setelah jendela waktu lewat", () => {
    serverRateLimiter.reset();
    const t0 = 1_700_000_000_000;

    for (let i = 0; i < 3; i += 1) {
      const check = serverRateLimiter.consume("qa:key", 3, 60_000, t0 + i * 100);
      expect(check.allowed).toBe(true);
    }

    const blocked = serverRateLimiter.consume("qa:key", 3, 60_000, t0 + 500);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);

    const recovered = serverRateLimiter.consume("qa:key", 3, 60_000, t0 + 61_000);
    expect(recovered.allowed).toBe(true);
  });
});
