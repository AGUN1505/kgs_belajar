import { MAX_PLAYGROUND_CODE_LENGTH } from "@/lib/sandbox";
import type { QuestDefinition } from "@/types/curriculum";
import type {
  QuestEvaluationReport,
  QuestTestCase,
  QuestTestCaseResult,
} from "@/types/evaluator";
import { aggregateEvaluationReport } from "./rules";
import { buildEvaluatorDocument } from "./sandbox-document";

export interface EvaluateQuestOptions {
  timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 3500;
const DEFAULT_VIEWPORT_WIDTH = 1024;
const SANDBOX_IFRAME_HEIGHT = 720;

interface EvaluatorMessagePayload {
  type?: string;
  runId?: string;
  results?: QuestTestCaseResult[];
  message?: string;
}

function createRunId(viewportWidth: number): string {
  const rand =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `kgs-${viewportWidth}-${rand}`;
}

function runViewportBatchInIframe(options: {
  html: string;
  css: string;
  theme: "dark" | "light";
  testCases: readonly QuestTestCase[];
  viewportWidth: number;
  timeoutMs: number;
}): Promise<{
  results: QuestTestCaseResult[];
  blockedScriptDetected: boolean;
}> {
  const { html, css, theme, testCases, viewportWidth, timeoutMs } = options;
  const runId = createRunId(viewportWidth);
  const { srcDoc, hasBlockedScriptTag, hasBlockedUnsafeMarkup } =
    buildEvaluatorDocument({
      html,
      css,
      theme,
      testCases,
      runId,
      viewportWidth,
    });

  return new Promise((resolve, reject) => {
    const iframe = document.createElement("iframe");
    iframe.setAttribute("sandbox", "allow-scripts");
    iframe.setAttribute("aria-hidden", "true");
    iframe.setAttribute("tabindex", "-1");
    iframe.style.position = "fixed";
    iframe.style.left = "0";
    iframe.style.top = "0";
    iframe.style.width = `${viewportWidth}px`;
    iframe.style.height = `${SANDBOX_IFRAME_HEIGHT}px`;
    iframe.style.opacity = "0";
    iframe.style.pointerEvents = "none";
    iframe.style.zIndex = "-1";
    iframe.style.border = "0";

    let finished = false;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
      window.removeEventListener("message", handleMessage);
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    };

    const handleMessage = (event: MessageEvent<unknown>) => {
      if (event.source !== iframe.contentWindow) {
        return;
      }
      if (!event.data || typeof event.data !== "object") {
        return;
      }
      const data = event.data as EvaluatorMessagePayload;
      if (data.runId !== runId) {
        return;
      }

      if (data.type === "KGS_EVAL_RESULT" && Array.isArray(data.results)) {
        finished = true;
        cleanup();
        resolve({
          results: data.results,
          blockedScriptDetected: hasBlockedScriptTag || hasBlockedUnsafeMarkup,
        });
      } else if (data.type === "KGS_EVAL_ERROR") {
        finished = true;
        cleanup();
        reject(
          new Error(
            data.message ||
              "Evaluator sandbox tidak dapat menyelesaikan pemeriksaan dokumen.",
          ),
        );
      }
    };

    timerId = setTimeout(() => {
      if (!finished) {
        finished = true;
        cleanup();
        reject(
          new Error(
            `Pemeriksaan melewati batas waktu (${timeoutMs} ms). Silakan coba periksa kembali.`,
          ),
        );
      }
    }, timeoutMs);

    window.addEventListener("message", handleMessage);
    document.body.appendChild(iframe);
    iframe.srcdoc = srcDoc;
  });
}

/**
 * Menjalankan seluruh test case quest pada iframe sandbox terisolasi (`allow-scripts` tanpa `allow-same-origin`).
 * Mengelompokkan evaluasi berdasarkan viewportWidth agar uji responsif 375px akurat.
 */
export async function evaluateQuestInSandbox(
  quest: QuestDefinition,
  html: string,
  css: string,
  options: EvaluateQuestOptions = {},
): Promise<QuestEvaluationReport> {
  const startedAt =
    typeof performance !== "undefined" ? performance.now() : Date.now();
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  const elapsed = () =>
    Math.max(
      1,
      Math.round(
        (typeof performance !== "undefined" ? performance.now() : Date.now()) -
          startedAt,
      ),
    );

  if (
    html.length > MAX_PLAYGROUND_CODE_LENGTH ||
    css.length > MAX_PLAYGROUND_CODE_LENGTH
  ) {
    return aggregateEvaluationReport(quest.slug, [], elapsed(), {
      errorMessage: `Panjang kode melebihi batas maksimal ${MAX_PLAYGROUND_CODE_LENGTH.toLocaleString("id-ID")} karakter. Ringkas kode atau gunakan Reset Kode sebelum memeriksa quest.`,
    });
  }

  if (html.trim().length === 0) {
    return aggregateEvaluationReport(quest.slug, [], elapsed(), {
      errorMessage:
        "Editor index.html masih kosong. Tambahkan elemen HTML sebelum menjalankan pemeriksaan quest.",
    });
  }

  if (typeof window === "undefined" || typeof document === "undefined") {
    return aggregateEvaluationReport(quest.slug, [], elapsed(), {
      errorMessage:
        "Evaluator browser tidak tersedia di lingkungan non-klien saat ini.",
    });
  }

  if (quest.testCases.length === 0) {
    return aggregateEvaluationReport(quest.slug, [], elapsed(), {
      errorMessage: "Quest ini belum memiliki daftar test case untuk dijalankan.",
    });
  }

  const groupedByViewport = new Map<number, QuestTestCase[]>();
  for (const tc of quest.testCases) {
    const vp = tc.viewportWidth ?? DEFAULT_VIEWPORT_WIDTH;
    const bucket = groupedByViewport.get(vp);
    if (bucket) {
      bucket.push(tc);
    } else {
      groupedByViewport.set(vp, [tc]);
    }
  }

  try {
    const resultByTestId = new Map<string, QuestTestCaseResult>();
    let blockedScriptDetected = false;

    for (const [viewportWidth, batch] of groupedByViewport.entries()) {
      const batchOutcome = await runViewportBatchInIframe({
        html,
        css,
        theme: quest.previewTheme,
        testCases: batch,
        viewportWidth,
        timeoutMs,
      });

      if (batchOutcome.blockedScriptDetected) {
        blockedScriptDetected = true;
      }

      for (const item of batchOutcome.results) {
        resultByTestId.set(item.testCaseId, item);
      }
    }

    const orderedResults: QuestTestCaseResult[] = quest.testCases.map((tc) => {
      const matched = resultByTestId.get(tc.id);
      if (matched) {
        return matched;
      }
      return {
        testCaseId: tc.id,
        title: tc.title,
        category: tc.category,
        viewportWidth: tc.viewportWidth ?? DEFAULT_VIEWPORT_WIDTH,
        status: "error",
        actualSummary: "Hasil tidak diterima",
        reason: "Test case tidak mengembalikan hasil dari sandbox evaluator.",
        hint: tc.failureHint,
      };
    });

    return aggregateEvaluationReport(quest.slug, orderedResults, elapsed(), {
      blockedScriptDetected,
    });
  } catch (err) {
    return aggregateEvaluationReport(quest.slug, [], elapsed(), {
      errorMessage:
        err instanceof Error
          ? err.message
          : "Test tidak dapat dijalankan karena terjadi kegagalan di iframe sandbox.",
    });
  }
}
