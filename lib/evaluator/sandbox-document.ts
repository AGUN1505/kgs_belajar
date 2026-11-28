import { sanitizeEvaluatorInputs } from "@/lib/sandbox";
import type { QuestTestCase } from "@/types/evaluator";
import { escapeJsonForHtmlScript } from "./rules";

export interface BuildEvaluatorDocumentOptions {
  html: string;
  css: string;
  theme: "dark" | "light";
  testCases: readonly QuestTestCase[];
  runId: string;
  viewportWidth: number;
}

const STATIC_SANDBOX_HARNESS = String.raw`(function () {
  function norm(raw) {
    return String(raw || "").trim().toLowerCase().replace(/\s+/g, " ");
  }

  function parseWeight(raw) {
    var n = norm(raw);
    if (n === "bold") return 700;
    if (n === "normal") return 400;
    var parsed = parseFloat(n);
    return isNaN(parsed) ? 0 : parsed;
  }

  function evalOne(tc, defaultVp) {
    var vp = typeof tc.viewportWidth === "number" ? tc.viewportWidth : defaultVp;
    var r = tc.rule;

    function pass(actual, reason) {
      return {
        testCaseId: tc.id,
        title: tc.title,
        category: tc.category,
        viewportWidth: vp,
        status: "passed",
        actualSummary: actual,
        reason: reason
      };
    }

    function fail(actual, reason) {
      return {
        testCaseId: tc.id,
        title: tc.title,
        category: tc.category,
        viewportWidth: vp,
        status: "failed",
        actualSummary: actual,
        reason: reason,
        hint: tc.failureHint
      };
    }

    try {
      switch (r.kind) {
        case "element_exists": {
          var el = document.querySelector(r.selector);
          return el
            ? pass("Elemen ditemukan", 'Elemen "' + r.selector + '" berhasil ditemukan di DOM.')
            : fail("Elemen tidak ditemukan", 'Belum ada elemen "' + r.selector + '" pada hasil render.');
        }
        case "element_count": {
          var list = document.querySelectorAll(r.selector);
          var count = list.length;
          var okMin = count >= r.min;
          var okMax = typeof r.max !== "number" || count <= r.max;
          if (okMin && okMax) {
            return pass(count + " elemen ditemukan", 'Jumlah elemen "' + r.selector + '" (' + count + ') memenuhi syarat.');
          }
          var expectedDesc =
            typeof r.max === "number" && r.min === r.max
              ? "tepat " + r.min
              : typeof r.max === "number"
                ? r.min + " sampai " + r.max
                : "minimal " + r.min;
          return fail(count + " elemen ditemukan", 'Ditemukan ' + count + ' elemen "' + r.selector + '", seharusnya ' + expectedDesc + '.');
        }
        case "text_min_length": {
          var els = Array.prototype.slice.call(document.querySelectorAll(r.selector));
          if (els.length === 0) {
            return fail("Elemen belum ada", 'Elemen "' + r.selector + '" belum ditemukan sehingga panjang teks tidak dapat diperiksa.');
          }
          var longest = 0;
          for (var i = 0; i < els.length; i++) {
            var len = String(els[i].textContent || "").trim().length;
            if (len > longest) longest = len;
          }
          return longest >= r.minLength
            ? pass(longest + " karakter teks", 'Teks pada "' + r.selector + '" terisi jelas (' + longest + ' karakter).')
            : fail(longest + " karakter teks", 'Isi teks "' + r.selector + '" baru ' + longest + ' karakter (minimal ' + r.minLength + ' karakter).');
        }
        case "attribute_non_empty": {
          var attrs = Array.prototype.slice.call(document.querySelectorAll(r.selector));
          if (attrs.length === 0) {
            return fail("Elemen belum ada", 'Elemen "' + r.selector + '" belum ditemukan di halaman.');
          }
          var missing = 0;
          for (var j = 0; j < attrs.length; j++) {
            var val = attrs[j].getAttribute(r.attribute);
            if (!val || !String(val).trim().length) missing++;
          }
          return missing === 0
            ? pass("Atribut " + r.attribute + " terisi", 'Seluruh elemen "' + r.selector + '" (' + attrs.length + ') memiliki atribut "' + r.attribute + '" yang terisi.')
            : fail(missing + " elemen kosong", 'Ada ' + missing + ' elemen "' + r.selector + '" yang atribut "' + r.attribute + '"-nya masih kosong.');
        }
        case "attribute_min_length": {
          var elsMin = Array.prototype.slice.call(document.querySelectorAll(r.selector));
          if (elsMin.length === 0) {
            return fail("Elemen belum ada", 'Elemen "' + r.selector + '" belum ditemukan di halaman.');
          }
          var minLen = Infinity;
          for (var k = 0; k < elsMin.length; k++) {
            var attrVal = String(elsMin[k].getAttribute(r.attribute) || "").trim().length;
            if (attrVal < minLen) minLen = attrVal;
          }
          return minLen >= r.minLength
            ? pass(minLen + " karakter (" + r.attribute + ")", 'Atribut "' + r.attribute + '" pada "' + r.selector + '" sudah deskriptif (' + minLen + ' karakter).')
            : fail(minLen + " karakter (" + r.attribute + ")", 'Atribut "' + r.attribute + '" pada "' + r.selector + '" baru ' + minLen + ' karakter (minimal ' + r.minLength + ' karakter).');
        }
        case "computed_style_min_px": {
          var targetPx = document.querySelector(r.selector);
          if (!targetPx) {
            return fail("Elemen belum ada", 'Elemen "' + r.selector + '" tidak ditemukan untuk memeriksa "' + r.property + '".');
          }
          var rawPx = window.getComputedStyle(targetPx).getPropertyValue(r.property);
          var px = parseFloat(rawPx);
          if (isNaN(px)) {
            return fail(rawPx || "kosong", 'Nilai computed style "' + r.property + '" pada "' + r.selector + '" tidak terbaca sebagai piksel.');
          }
          return px >= r.minPx
            ? pass(px + "px", 'Computed "' + r.property + '" pada "' + r.selector + '" terukur ' + px + 'px (>= ' + r.minPx + 'px).')
            : fail(px + "px", 'Computed "' + r.property + '" pada "' + r.selector + '" baru ' + px + 'px (minimal ' + r.minPx + 'px).');
        }
        case "computed_style_min_number": {
          var targetNum = document.querySelector(r.selector);
          if (!targetNum) {
            return fail("Elemen belum ada", 'Elemen "' + r.selector + '" tidak ditemukan untuk memeriksa "' + r.property + '".');
          }
          var rawNum = window.getComputedStyle(targetNum).getPropertyValue(r.property);
          var numeric = norm(r.property) === "font-weight" ? parseWeight(rawNum) : parseFloat(rawNum);
          if (isNaN(numeric)) numeric = 0;
          return numeric >= r.minNumber
            ? pass(String(numeric), 'Computed "' + r.property + '" pada "' + r.selector + '" bernilai ' + numeric + ' (>= ' + r.minNumber + ').')
            : fail(numeric + " (" + String(rawNum).trim() + ")", 'Computed "' + r.property + '" pada "' + r.selector + '" bernilai ' + numeric + ' (minimal ' + r.minNumber + ').');
        }
        case "computed_style_not": {
          var targetNot = document.querySelector(r.selector);
          if (!targetNot) {
            return fail("Elemen belum ada", 'Elemen "' + r.selector + '" tidak ditemukan untuk memeriksa "' + r.property + '".');
          }
          var rawNot = window.getComputedStyle(targetNot).getPropertyValue(r.property);
          var normActual = norm(rawNot);
          var blocked = false;
          for (var d = 0; d < r.disallowedValues.length; d++) {
            if (norm(r.disallowedValues[d]) === normActual) {
              blocked = true;
              break;
            }
          }
          return !blocked
            ? pass(String(rawNot).trim(), 'Computed "' + r.property + '" pada "' + r.selector + '" aktif (' + String(rawNot).trim() + ').')
            : fail(String(rawNot).trim() || "default", 'Nilai "' + r.property + '" pada "' + r.selector + '" masih memakai nilai bawaan/kosong (' + String(rawNot).trim() + ').');
        }
        case "computed_style_differs": {
          var elA = document.querySelector(r.selector);
          var elB = document.querySelector(r.compareSelector);
          if (!elA || !elB) {
            return fail("Pasangan elemen belum lengkap", 'Butuh kedua elemen "' + r.selector + '" dan "' + r.compareSelector + '" untuk membandingkan "' + r.property + '".');
          }
          var valA = norm(window.getComputedStyle(elA).getPropertyValue(r.property));
          var valB = norm(window.getComputedStyle(elB).getPropertyValue(r.property));
          return valA !== valB
            ? pass(valA + " != " + valB, 'Nilai "' + r.property + '" pada "' + r.selector + '" (' + valA + ') berbeda nyata dari "' + r.compareSelector + '" (' + valB + ').')
            : fail(valA + " = " + valB, 'Nilai "' + r.property + '" pada "' + r.selector + '" masih sama dengan "' + r.compareSelector + '" (' + valA + ').');
        }
        case "computed_style_line_height_ratio": {
          var elLh = document.querySelector(r.selector);
          if (!elLh) {
            return fail("Elemen belum ada", 'Elemen "' + r.selector + '" tidak ditemukan untuk memeriksa rasio line-height.');
          }
          var st = window.getComputedStyle(elLh);
          var fs = parseFloat(st.getPropertyValue("font-size"));
          var rawLh = norm(st.getPropertyValue("line-height"));
          if (!fs || isNaN(fs)) {
            return fail(rawLh, 'Ukuran font "' + r.selector + '" tidak dapat dibaca untuk menghitung rasio line-height.');
          }
          var ratio = 1.2;
          if (rawLh.slice(-2) === "px") {
            var lhPx = parseFloat(rawLh);
            ratio = isNaN(lhPx) ? 1.2 : lhPx / fs;
          } else if (rawLh !== "normal") {
            var parsedUnitless = parseFloat(rawLh);
            ratio = isNaN(parsedUnitless) ? 1.2 : parsedUnitless;
          }
          var rounded = Number(ratio.toFixed(2));
          return ratio + 0.001 >= r.minRatio
            ? pass("rasio " + rounded, 'Rasio line-height pada "' + r.selector + '" terukur ' + rounded + ' (>= ' + r.minRatio + ').')
            : fail("rasio " + rounded, 'Rasio line-height pada "' + r.selector + '" baru ' + rounded + ' (minimal ' + r.minRatio + ').');
        }
        case "no_horizontal_overflow": {
          var sw = document.documentElement.scrollWidth;
          var cw = document.documentElement.clientWidth;
          return sw <= cw + 1
            ? pass(sw + "px / " + cw + "px", "Tidak ada overflow horizontal pada viewport " + vp + "px.")
            : fail(sw + "px > " + cw + "px", "Lebar konten (" + sw + "px) meluber melewati lebar viewport (" + cw + "px).");
        }
      }
      return {
        testCaseId: tc.id,
        title: tc.title,
        category: tc.category,
        viewportWidth: vp,
        status: "error",
        actualSummary: "Tipe test case tidak dikenal",
        reason: "Rule test tidak dikenali oleh harness.",
        hint: tc.failureHint
      };
    } catch (err) {
      return {
        testCaseId: tc.id,
        title: tc.title,
        category: tc.category,
        viewportWidth: vp,
        status: "error",
        actualSummary: "Selector gagal dievaluasi",
        reason: err && err.message ? String(err.message) : "Gagal memeriksa DOM.",
        hint: tc.failureHint
      };
    }
  }

  function runEvaluation() {
    var payloadEl = document.getElementById("__kgs_eval_payload");
    var payload = JSON.parse(payloadEl ? payloadEl.textContent || "{}" : "{}");
    var tests = Array.isArray(payload.testCases) ? payload.testCases : [];
    var results = [];
    for (var i = 0; i < tests.length; i++) {
      results.push(evalOne(tests[i], payload.viewportWidth || 1024));
    }
    window.parent.postMessage(
      {
        type: "KGS_EVAL_RESULT",
        runId: payload.runId,
        results: results
      },
      "*"
    );
  }

  function runAfterLayout() {
    window.setTimeout(function () {
      try {
        void document.documentElement.scrollWidth;
        runEvaluation();
      } catch (err) {
        var payloadEl = document.getElementById("__kgs_eval_payload");
        var runId = "";
        try {
          runId = JSON.parse(payloadEl ? payloadEl.textContent || "{}" : "{}").runId || "";
        } catch (_) {}
        window.parent.postMessage(
          {
            type: "KGS_EVAL_ERROR",
            runId: runId,
            message: err && err.message ? String(err.message) : "Gagal mengeksekusi harness."
          },
          "*"
        );
      }
    }, 16);
  }

  if (document.readyState === "complete") {
    runAfterLayout();
  } else {
    window.addEventListener("load", runAfterLayout, { once: true });
  }
})();`;

/**
 * Menyusun dokumen HTML terisolasi untuk iframe evaluator (`sandbox="allow-scripts"`).
 */
export function buildEvaluatorDocument(options: BuildEvaluatorDocumentOptions): {
  srcDoc: string;
  hasBlockedScriptTag: boolean;
  hasBlockedUnsafeMarkup: boolean;
} {
  const { html, css, theme, testCases, runId, viewportWidth } = options;
  const {
    sanitizedHtml,
    sanitizedCss,
    hasBlockedScriptTag,
    hasBlockedUnsafeMarkup,
  } = sanitizeEvaluatorInputs(html, css);

  const background = theme === "light" ? "#F8FAFC" : "#0F172A";
  const foreground = theme === "light" ? "#0F172A" : "#F9FAFB";
  const serializedPayload = escapeJsonForHtmlScript({
    runId,
    viewportWidth,
    testCases,
  });

  const srcDoc = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 14px;
      min-height: 100%;
      background-color: ${background};
      color: ${foreground};
      font-family: system-ui, -apple-system, sans-serif;
      line-height: 1.5;
    }
    ${sanitizedCss}
  </style>
</head>
<body>
  ${sanitizedHtml}
  <script id="__kgs_eval_payload" type="application/json">${serializedPayload}</script>
  <script>${STATIC_SANDBOX_HARNESS}</script>
</body>
</html>`;

  return {
    srcDoc,
    hasBlockedScriptTag,
    hasBlockedUnsafeMarkup,
  };
}
