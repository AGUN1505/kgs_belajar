import { describe, expect, it } from "vitest";
import { ALL_QUESTS } from "@/data/quests";
import {
  buildEvaluatorDocument,
  evaluateTestCasesInContext,
  type EvaluatorDocumentLike,
  type EvaluatorElementLike,
  type EvaluatorWindowLike,
} from "@/lib/evaluator";
import { sanitizeEvaluatorInputs } from "@/lib/sandbox";
import type { QuestTestCase } from "@/types/evaluator";

interface MockNodeConfig {
  text?: string;
  attrs?: Record<string, string>;
  styles?: Record<string, string>;
}

function createMockDom(
  nodesBySelector: Record<string, MockNodeConfig[]>,
  viewport = { scrollWidth: 375, clientWidth: 375 },
): { doc: EvaluatorDocumentLike; win: EvaluatorWindowLike } {
  const styleMap = new Map<EvaluatorElementLike, Record<string, string>>();

  const elementMap = new Map<string, EvaluatorElementLike[]>();
  for (const [selector, list] of Object.entries(nodesBySelector)) {
    const built = list.map((cfg) => {
      const attrs = cfg.attrs ?? {};
      const el: EvaluatorElementLike = {
        textContent: cfg.text ?? "",
        getAttribute: (name: string) => (name in attrs ? attrs[name] : null),
      };
      styleMap.set(el, cfg.styles ?? {});
      return el;
    });
    elementMap.set(selector, built);
  }

  const doc: EvaluatorDocumentLike = {
    querySelector(selector: string) {
      if (selector === "invalid[[[selector") {
        throw new Error("SyntaxError: invalid selector");
      }
      return elementMap.get(selector)?.[0] ?? null;
    },
    querySelectorAll(selector: string) {
      if (selector === "invalid[[[selector") {
        throw new Error("SyntaxError: invalid selector");
      }
      return elementMap.get(selector) ?? [];
    },
    documentElement: viewport,
  };

  const win: EvaluatorWindowLike = {
    getComputedStyle(element) {
      const map = styleMap.get(element) ?? {};
      return {
        getPropertyValue(prop: string) {
          return map[prop] ?? "";
        },
      };
    },
  };

  return { doc, win };
}

describe("sanitizeEvaluatorInputs", () => {
  it("strips script, event attributes, javascript: URI, embedded tags, and </style breakout", () => {
    const dirtyHtml = `<main onclick="evil()"><script>window.__xss=1</script><img src="ok.svg" onerror=evil() alt="Logo" /><a href="javascript:alert(1)">Link</a><iframe src="https://evil.test"></iframe><meta http-equiv="refresh" content="0;url=evil"></main>`;
    const dirtyCss = `main { color: red; } </style><script>evil()</script>`;

    const result = sanitizeEvaluatorInputs(dirtyHtml, dirtyCss);
    expect(result.hasBlockedScriptTag).toBe(true);
    expect(result.hasBlockedUnsafeMarkup).toBe(true);
    expect(result.sanitizedHtml).not.toMatch(/<script/i);
    expect(result.sanitizedHtml).not.toMatch(/on(?:click|error)\s*=/i);
    expect(result.sanitizedHtml).not.toMatch(/javascript:/i);
    expect(result.sanitizedHtml).not.toMatch(/<(?:iframe|meta)/i);
    expect(result.sanitizedCss).not.toMatch(/<\/style/i);
  });

  it("preserves benign prose text containing words like onload", () => {
    const cleanHtml = `<main><p>Materi tentang event onload dan HTML semantik.</p></main>`;
    const result = sanitizeEvaluatorInputs(cleanHtml, "main { padding: 12px; }");
    expect(result.hasBlockedUnsafeMarkup).toBe(false);
    expect(result.sanitizedHtml).toContain("event onload");
  });
});

describe("buildEvaluatorDocument", () => {
  it("escapes closing script sequences in serialized test payload JSON", () => {
    const { srcDoc } = buildEvaluatorDocument({
      html: `<main><h1>Halo</h1></main>`,
      css: `main { padding: 12px; }`,
      theme: "dark",
      runId: "test-run-1",
      viewportWidth: 1024,
      testCases: [
        {
          id: "breakout-guard",
          title: "Guard </script> breakout",
          description: "Test",
          category: "dom",
          rule: { kind: "element_exists", selector: "main" },
          failureHint: "Jangan rusak </script>",
        },
      ],
    });

    expect(srcDoc).not.toContain(`"Jangan rusak </script>"`);
    expect(srcDoc).toContain("\\u003c/script\\u003e");
    expect(srcDoc).toContain("KGS_EVAL_RESULT");
    expect(srcDoc).not.toMatch(/\beval\s*\(/);
  });
});

describe("evaluateTestCasesInContext (all 11 declarative rules)", () => {
  const sampleTests: QuestTestCase[] = [
    {
      id: "r1",
      title: "element_exists",
      description: "check main",
      category: "dom",
      rule: { kind: "element_exists", selector: "main" },
      failureHint: "Add main",
    },
    {
      id: "r2",
      title: "element_count",
      description: "check h2",
      category: "dom",
      rule: { kind: "element_count", selector: "h2", min: 2, max: 3 },
      failureHint: "Need 2-3 h2",
    },
    {
      id: "r3",
      title: "text_min_length",
      description: "check p",
      category: "dom",
      rule: { kind: "text_min_length", selector: "main p", minLength: 10 },
      failureHint: "Need longer text",
    },
    {
      id: "r4",
      title: "attribute_non_empty",
      description: "check href",
      category: "dom",
      rule: { kind: "attribute_non_empty", selector: "a", attribute: "href" },
      failureHint: "Need href",
    },
    {
      id: "r5",
      title: "attribute_min_length",
      description: "check alt",
      category: "dom",
      rule: {
        kind: "attribute_min_length",
        selector: "img",
        attribute: "alt",
        minLength: 5,
      },
      failureHint: "Need descriptive alt",
    },
    {
      id: "r6",
      title: "computed_style_min_px",
      description: "check padding",
      category: "style",
      rule: {
        kind: "computed_style_min_px",
        selector: ".card",
        property: "padding-top",
        minPx: 16,
      },
      failureHint: "Padding >= 16px",
    },
    {
      id: "r7",
      title: "computed_style_min_number",
      description: "check weight",
      category: "style",
      rule: {
        kind: "computed_style_min_number",
        selector: "#bold",
        property: "font-weight",
        minNumber: 600,
      },
      failureHint: "Weight >= 600",
    },
    {
      id: "r8",
      title: "computed_style_not",
      description: "check bg",
      category: "style",
      rule: {
        kind: "computed_style_not",
        selector: ".card",
        property: "background-color",
        disallowedValues: ["rgba(0, 0, 0, 0)", "transparent"],
      },
      failureHint: "Set solid bg",
    },
    {
      id: "r9",
      title: "computed_style_differs",
      description: "check color diff",
      category: "style",
      rule: {
        kind: "computed_style_differs",
        selector: "#bold",
        compareSelector: ".normal",
        property: "color",
      },
      failureHint: "Different color",
    },
    {
      id: "r10",
      title: "computed_style_line_height_ratio",
      description: "check line height",
      category: "style",
      rule: {
        kind: "computed_style_line_height_ratio",
        selector: "p",
        minRatio: 1.5,
      },
      failureHint: "Line height >= 1.5",
    },
    {
      id: "r11",
      title: "no_horizontal_overflow",
      description: "check 375px",
      category: "responsive",
      viewportWidth: 375,
      rule: { kind: "no_horizontal_overflow" },
      failureHint: "Fix overflow",
    },
  ];

  it("passes all 11 rules deterministically when valid DOM and styles match", () => {
    const { doc, win } = createMockDom(
      {
        main: [{ text: "Main wrapper" }],
        h2: [{ text: "Satu" }, { text: "Dua" }],
        "main p": [{ text: "Paragraf sambutan lebih dari sepuluh huruf" }],
        a: [{ text: "Panduan", attrs: { href: "#panduan" } }],
        img: [{ attrs: { src: "img.svg", alt: "Kartu pos desa" } }],
        ".card": [
          {
            styles: {
              "padding-top": "20px",
              "background-color": "rgb(31, 41, 55)",
            },
          },
        ],
        "#bold": [
          { styles: { "font-weight": "bold", color: "rgb(244, 201, 107)" } },
        ],
        ".normal": [{ styles: { color: "rgb(249, 250, 251)" } }],
        p: [{ styles: { "font-size": "16px", "line-height": "24px" } }],
      },
      { scrollWidth: 375, clientWidth: 375 },
    );

    const runA = evaluateTestCasesInContext(doc, win, sampleTests);
    const runB = evaluateTestCasesInContext(doc, win, sampleTests);
    expect(runA).toEqual(runB);
    expect(runA.every((item) => item.status === "passed")).toBe(true);
  });

  it("fails with specific reasons and hints when requirements are not met", () => {
    const { doc, win } = createMockDom(
      {
        h2: [{ text: "Hanya satu" }],
        "main p": [{ text: "Pendek" }],
        img: [{ attrs: { src: "img.svg", alt: "" } }],
        ".card": [
          {
            styles: {
              "padding-top": "4px",
              "background-color": "rgba(0, 0, 0, 0)",
            },
          },
        ],
        "#bold": [
          { styles: { "font-weight": "400", color: "rgb(249, 250, 251)" } },
        ],
        ".normal": [{ styles: { color: "rgb(249, 250, 251)" } }],
        p: [{ styles: { "font-size": "16px", "line-height": "17.6px" } }],
      },
      { scrollWidth: 520, clientWidth: 375 },
    );

    const results = evaluateTestCasesInContext(doc, win, sampleTests);
    expect(results.every((item) => item.status === "failed")).toBe(true);
    expect(results.find((item) => item.testCaseId === "r11")?.reason).toContain(
      "520px",
    );
    expect(results.find((item) => item.testCaseId === "r6")?.hint).toBe(
      "Padding >= 16px",
    );
  });

  it("returns error status safely on invalid CSS selector", () => {
    const { doc, win } = createMockDom({});
    const results = evaluateTestCasesInContext(doc, win, [
      {
        id: "bad-sel",
        title: "Bad selector",
        description: "Test error handling",
        category: "dom",
        rule: { kind: "element_exists", selector: "invalid[[[selector" },
        failureHint: "Check selector",
      },
    ]);
    expect(results[0]?.status).toBe("error");
    expect(results[0]?.reason).toContain("invalid selector");
  });
});

describe("ALL_QUESTS curriculum evaluator integrity", () => {
  it("defines 20 quests across all 5 worlds with >= 3 unique test cases, safe starters, and 375px responsive checks", () => {
    expect(ALL_QUESTS).toHaveLength(20);

    for (const quest of ALL_QUESTS) {
      expect(quest.testCases.length).toBeGreaterThanOrEqual(3);
      const ids = quest.testCases.map((tc) => tc.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const tc of quest.testCases) {
        expect(tc.failureHint.trim().length).toBeGreaterThan(0);
      }

      const safeCheck = sanitizeEvaluatorInputs(
        quest.starterHtml,
        quest.starterCss,
      );
      expect(safeCheck.hasBlockedUnsafeMarkup).toBe(false);
    }

    const responsiveCheckSlugs = [
      "quest-css-margin-padding",
      "quest-layout-flexbox-dasar",
      "quest-layout-css-grid",
      "quest-responsive-unit-relatif",
      "quest-responsive-media-queries",
      "quest-responsive-navigasi-adaptif",
      "quest-creator-audit-responsivitas",
    ];
    for (const slug of responsiveCheckSlugs) {
      const quest = ALL_QUESTS.find((q) => q.slug === slug);
      expect(quest, `Missing quest ${slug}`).toBeDefined();
      expect(
        quest?.testCases.some(
          (tc) =>
            tc.viewportWidth === 375 &&
            tc.rule.kind === "no_horizontal_overflow",
        ),
        `Missing 375px overflow check on ${slug}`,
      ).toBe(true);
    }
  });
});
