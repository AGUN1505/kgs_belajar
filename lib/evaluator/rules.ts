import type {
  QuestEvaluationReport,
  QuestTestCase,
  QuestTestCaseResult,
} from "@/types/evaluator";

export interface EvaluatorElementLike {
  textContent: string | null;
  getAttribute(name: string): string | null;
}

export interface EvaluatorStyleDeclarationLike {
  getPropertyValue(property: string): string;
}

export interface EvaluatorDocumentLike {
  querySelector(selector: string): EvaluatorElementLike | null;
  querySelectorAll(selector: string): ArrayLike<EvaluatorElementLike>;
  documentElement: {
    scrollWidth: number;
    clientWidth: number;
  };
}

export interface EvaluatorWindowLike {
  getComputedStyle(element: EvaluatorElementLike): EvaluatorStyleDeclarationLike;
}

export function normalizeCssValue(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, " ");
}

export function parseFontWeightValue(raw: string): number {
  const normalized = normalizeCssValue(raw);
  if (normalized === "bold") {
    return 700;
  }
  if (normalized === "normal") {
    return 400;
  }
  const parsed = Number.parseFloat(normalized);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function escapeJsonForHtmlScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

/**
 * Mengevaluasi satu QuestTestCase secara deterministik terhadap abstraksi DOM & computed style.
 * Terpisah total dari React UI agar dapat diuji langsung lewat unit test maupun sandbox harness.
 */
export function evaluateTestCaseInContext(
  doc: EvaluatorDocumentLike,
  win: EvaluatorWindowLike,
  testCase: QuestTestCase,
  defaultViewportWidth = 1024,
): QuestTestCaseResult {
  const viewportWidth = testCase.viewportWidth ?? defaultViewportWidth;
  const { rule } = testCase;

  const pass = (actualSummary: string, reason: string): QuestTestCaseResult => ({
    testCaseId: testCase.id,
    title: testCase.title,
    category: testCase.category,
    viewportWidth,
    status: "passed",
    actualSummary,
    reason,
  });

  const fail = (actualSummary: string, reason: string): QuestTestCaseResult => ({
    testCaseId: testCase.id,
    title: testCase.title,
    category: testCase.category,
    viewportWidth,
    status: "failed",
    actualSummary,
    reason,
    hint: testCase.failureHint,
  });

  try {
    switch (rule.kind) {
      case "element_exists": {
        const el = doc.querySelector(rule.selector);
        return el
          ? pass("Elemen ditemukan", `Elemen "${rule.selector}" berhasil ditemukan di DOM.`)
          : fail("Elemen tidak ditemukan", `Belum ada elemen "${rule.selector}" pada hasil render.`);
      }

      case "element_count": {
        const count = doc.querySelectorAll(rule.selector).length;
        const meetsMin = count >= rule.min;
        const meetsMax = rule.max === undefined || count <= rule.max;
        if (meetsMin && meetsMax) {
          return pass(
            `${count} elemen ditemukan`,
            `Jumlah elemen "${rule.selector}" (${count}) memenuhi syarat.`,
          );
        }
        const expectedDesc =
          rule.max !== undefined && rule.min === rule.max
            ? `tepat ${rule.min}`
            : rule.max !== undefined
              ? `${rule.min} sampai ${rule.max}`
              : `minimal ${rule.min}`;
        return fail(
          `${count} elemen ditemukan`,
          `Ditemukan ${count} elemen "${rule.selector}", seharusnya ${expectedDesc}.`,
        );
      }

      case "text_min_length": {
        const elements = Array.from(doc.querySelectorAll(rule.selector));
        if (elements.length === 0) {
          return fail(
            "Elemen belum ada",
            `Elemen "${rule.selector}" belum ditemukan sehingga panjang teks tidak dapat diperiksa.`,
          );
        }
        const lengths = elements.map((el) => (el.textContent ?? "").trim().length);
        const longest = Math.max(...lengths);
        return longest >= rule.minLength
          ? pass(
              `${longest} karakter teks`,
              `Teks pada "${rule.selector}" terisi jelas (${longest} karakter).`,
            )
          : fail(
              `${longest} karakter teks`,
              `Isi teks "${rule.selector}" baru ${longest} karakter (minimal ${rule.minLength} karakter).`,
            );
      }

      case "attribute_non_empty": {
        const elements = Array.from(doc.querySelectorAll(rule.selector));
        if (elements.length === 0) {
          return fail(
            "Elemen belum ada",
            `Elemen "${rule.selector}" belum ditemukan di halaman.`,
          );
        }
        const missingCount = elements.filter(
          (el) => (el.getAttribute(rule.attribute) ?? "").trim().length === 0,
        ).length;
        return missingCount === 0
          ? pass(
              `Atribut ${rule.attribute} terisi`,
              `Seluruh elemen "${rule.selector}" (${elements.length}) memiliki atribut "${rule.attribute}" yang terisi.`,
            )
          : fail(
              `${missingCount} elemen kosong`,
              `Ada ${missingCount} elemen "${rule.selector}" yang atribut "${rule.attribute}"-nya masih kosong.`,
            );
      }

      case "attribute_min_length": {
        const elements = Array.from(doc.querySelectorAll(rule.selector));
        if (elements.length === 0) {
          return fail(
            "Elemen belum ada",
            `Elemen "${rule.selector}" belum ditemukan di halaman.`,
          );
        }
        const lengths = elements.map(
          (el) => (el.getAttribute(rule.attribute) ?? "").trim().length,
        );
        const minFound = Math.min(...lengths);
        return minFound >= rule.minLength
          ? pass(
              `${minFound} karakter (${rule.attribute})`,
              `Atribut "${rule.attribute}" pada "${rule.selector}" sudah deskriptif (${minFound} karakter).`,
            )
          : fail(
              `${minFound} karakter (${rule.attribute})`,
              `Atribut "${rule.attribute}" pada "${rule.selector}" baru ${minFound} karakter (minimal ${rule.minLength} karakter).`,
            );
      }

      case "computed_style_min_px": {
        const el = doc.querySelector(rule.selector);
        if (!el) {
          return fail(
            "Elemen belum ada",
            `Elemen "${rule.selector}" tidak ditemukan untuk memeriksa "${rule.property}".`,
          );
        }
        const raw = win.getComputedStyle(el).getPropertyValue(rule.property);
        const px = Number.parseFloat(raw);
        if (Number.isNaN(px)) {
          return fail(
            raw || "kosong",
            `Nilai computed style "${rule.property}" pada "${rule.selector}" tidak terbaca sebagai piksel.`,
          );
        }
        return px >= rule.minPx
          ? pass(
              `${px}px`,
              `Computed "${rule.property}" pada "${rule.selector}" terukur ${px}px (>= ${rule.minPx}px).`,
            )
          : fail(
              `${px}px`,
              `Computed "${rule.property}" pada "${rule.selector}" baru ${px}px (minimal ${rule.minPx}px).`,
            );
      }

      case "computed_style_min_number": {
        const el = doc.querySelector(rule.selector);
        if (!el) {
          return fail(
            "Elemen belum ada",
            `Elemen "${rule.selector}" tidak ditemukan untuk memeriksa "${rule.property}".`,
          );
        }
        const raw = win.getComputedStyle(el).getPropertyValue(rule.property);
        const numeric =
          rule.property.toLowerCase() === "font-weight"
            ? parseFontWeightValue(raw)
            : Number.parseFloat(raw);
        return numeric >= rule.minNumber
          ? pass(
              `${numeric}`,
              `Computed "${rule.property}" pada "${rule.selector}" bernilai ${numeric} (>= ${rule.minNumber}).`,
            )
          : fail(
              `${numeric} (${raw.trim()})`,
              `Computed "${rule.property}" pada "${rule.selector}" bernilai ${numeric} (minimal ${rule.minNumber}).`,
            );
      }

      case "computed_style_not": {
        const el = doc.querySelector(rule.selector);
        if (!el) {
          return fail(
            "Elemen belum ada",
            `Elemen "${rule.selector}" tidak ditemukan untuk memeriksa "${rule.property}".`,
          );
        }
        const raw = win.getComputedStyle(el).getPropertyValue(rule.property);
        const normalizedActual = normalizeCssValue(raw);
        const disallowedNormalized = new Set(
          rule.disallowedValues.map((val) => normalizeCssValue(val)),
        );
        return !disallowedNormalized.has(normalizedActual)
          ? pass(
              raw.trim(),
              `Computed "${rule.property}" pada "${rule.selector}" aktif (${raw.trim()}).`,
            )
          : fail(
              raw.trim() || "default",
              `Nilai "${rule.property}" pada "${rule.selector}" masih memakai nilai bawaan/kosong (${raw.trim()}).`,
            );
      }

      case "computed_style_differs": {
        const elA = doc.querySelector(rule.selector);
        const elB = doc.querySelector(rule.compareSelector);
        if (!elA || !elB) {
          return fail(
            "Pasangan elemen belum lengkap",
            `Butuh kedua elemen "${rule.selector}" dan "${rule.compareSelector}" untuk membandingkan "${rule.property}".`,
          );
        }
        const valA = normalizeCssValue(
          win.getComputedStyle(elA).getPropertyValue(rule.property),
        );
        const valB = normalizeCssValue(
          win.getComputedStyle(elB).getPropertyValue(rule.property),
        );
        return valA !== valB
          ? pass(
              `${valA} ≠ ${valB}`,
              `Nilai "${rule.property}" pada "${rule.selector}" (${valA}) berbeda nyata dari "${rule.compareSelector}" (${valB}).`,
            )
          : fail(
              `${valA} = ${valB}`,
              `Nilai "${rule.property}" pada "${rule.selector}" masih sama dengan "${rule.compareSelector}" (${valA}).`,
            );
      }

      case "computed_style_line_height_ratio": {
        const el = doc.querySelector(rule.selector);
        if (!el) {
          return fail(
            "Elemen belum ada",
            `Elemen "${rule.selector}" tidak ditemukan untuk memeriksa rasio line-height.`,
          );
        }
        const styles = win.getComputedStyle(el);
        const fontSize = Number.parseFloat(styles.getPropertyValue("font-size"));
        const rawLineHeight = normalizeCssValue(styles.getPropertyValue("line-height"));
        if (!fontSize || Number.isNaN(fontSize)) {
          return fail(
            rawLineHeight,
            `Ukuran font "${rule.selector}" tidak dapat dibaca untuk menghitung rasio line-height.`,
          );
        }
        let ratio = 1.2;
        if (rawLineHeight.endsWith("px")) {
          const lhPx = Number.parseFloat(rawLineHeight);
          ratio = Number.isNaN(lhPx) ? 1.2 : lhPx / fontSize;
        } else if (rawLineHeight !== "normal") {
          const parsedUnitless = Number.parseFloat(rawLineHeight);
          ratio = Number.isNaN(parsedUnitless) ? 1.2 : parsedUnitless;
        }
        const roundedRatio = Number(ratio.toFixed(2));
        return ratio + 0.001 >= rule.minRatio
          ? pass(
              `rasio ${roundedRatio}`,
              `Rasio line-height pada "${rule.selector}" terukur ${roundedRatio} (>= ${rule.minRatio}).`,
            )
          : fail(
              `rasio ${roundedRatio}`,
              `Rasio line-height pada "${rule.selector}" baru ${roundedRatio} (minimal ${rule.minRatio}).`,
            );
      }

      case "no_horizontal_overflow": {
        const scrollWidth = doc.documentElement.scrollWidth;
        const clientWidth = doc.documentElement.clientWidth;
        return scrollWidth <= clientWidth + 1
          ? pass(
              `${scrollWidth}px / ${clientWidth}px`,
              `Tidak ada overflow horizontal pada viewport ${viewportWidth}px.`,
            )
          : fail(
              `${scrollWidth}px > ${clientWidth}px`,
              `Lebar konten (${scrollWidth}px) meluber melewati lebar viewport (${clientWidth}px).`,
            );
      }
    }
  } catch (err) {
    return {
      testCaseId: testCase.id,
      title: testCase.title,
      category: testCase.category,
      viewportWidth,
      status: "error",
      actualSummary: "Selector atau aturan gagal dijalankan",
      reason:
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengevaluasi test case.",
      hint: testCase.failureHint,
    };
  }
}

export function evaluateTestCasesInContext(
  doc: EvaluatorDocumentLike,
  win: EvaluatorWindowLike,
  testCases: readonly QuestTestCase[],
  defaultViewportWidth = 1024,
): QuestTestCaseResult[] {
  return testCases.map((tc) =>
    evaluateTestCaseInContext(doc, win, tc, defaultViewportWidth),
  );
}

export function aggregateEvaluationReport(
  questSlug: string,
  results: readonly QuestTestCaseResult[],
  durationMs: number,
  extras?: {
    blockedScriptDetected?: boolean;
    errorMessage?: string;
  },
): QuestEvaluationReport {
  const passedCount = results.filter((r) => r.status === "passed").length;
  const failedCount = results.filter((r) => r.status === "failed").length;
  const errorCount = results.filter((r) => r.status === "error").length;
  const totalCount = results.length;

  let status: QuestEvaluationReport["status"] = "failed";
  if (extras?.errorMessage || errorCount > 0 || totalCount === 0) {
    status = "error";
  } else if (passedCount === totalCount) {
    status = "passed";
  }

  return {
    questSlug,
    status,
    passedCount,
    failedCount,
    errorCount,
    totalCount,
    durationMs,
    evaluatedAtIso: new Date().toISOString(),
    errorMessage: extras?.errorMessage,
    blockedScriptDetected: extras?.blockedScriptDetected,
    results,
  };
}
