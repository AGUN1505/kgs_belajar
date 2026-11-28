export const MAX_PLAYGROUND_CODE_LENGTH = 20_000;

export interface SafePreviewOptions {
  theme?: "dark" | "light";
  bodyPadding?: string;
}

export interface SandboxAnalysisResult {
  isEmptyHtml: boolean;
  htmlLength: number;
  cssLength: number;
  exceedsLimit: boolean;
  exceedsHtmlLimit: boolean;
  exceedsCssLimit: boolean;
  hasBlockedScriptTag: boolean;
  hasBlockedUnsafeMarkup: boolean;
  srcDoc: string;
}

export interface EvaluatorSanitizationResult {
  sanitizedHtml: string;
  sanitizedCss: string;
  hasBlockedScriptTag: boolean;
  hasBlockedUnsafeMarkup: boolean;
}

const SCRIPT_PAIR_RE = /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi;
const SCRIPT_STRAY_RE = /<\/?\s*script\b[^>]*>/gi;
const EMBEDDED_PAIR_RE = /<(iframe|object)\b[\s\S]*?<\/\1>/gi;
const EMBEDDED_TAG_RE = /<\/?\s*(iframe|object|embed)\b[^>]*>/gi;
const META_REFRESH_RE = /<meta\b[^>]*http-equiv\s*=\s*(?:"refresh"|'refresh'|refresh)[^>]*>/gi;
const EVENT_ATTR_RE = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const JS_PROTOCOL_ATTR_RE =
  /(\s+(?:href|src|action|formaction|xlink:href)\s*=\s*)(?:"\s*javascript:[^"]*"|'\s*javascript:[^']*'|\s*javascript:[^\s>]+)/gi;

function sanitizeTagAttributes(html: string): {
  cleaned: string;
  strippedUnsafeAttrs: boolean;
} {
  let strippedUnsafeAttrs = false;

  const cleaned = html.replace(/<([a-zA-Z][\w:-]*)(\s[^>]*)?>/g, (full, tagName: string, attrs = "") => {
    if (!attrs) {
      return full;
    }

    let nextAttrs = attrs;
    if (EVENT_ATTR_RE.test(nextAttrs)) {
      strippedUnsafeAttrs = true;
      nextAttrs = nextAttrs.replace(EVENT_ATTR_RE, "");
    }
    EVENT_ATTR_RE.lastIndex = 0;

    if (JS_PROTOCOL_ATTR_RE.test(nextAttrs)) {
      strippedUnsafeAttrs = true;
      nextAttrs = nextAttrs.replace(JS_PROTOCOL_ATTR_RE, '$1"#blocked-uri"');
    }
    JS_PROTOCOL_ATTR_RE.lastIndex = 0;

    return `<${tagName}${nextAttrs}>`;
  });

  return { cleaned, strippedUnsafeAttrs };
}

/**
 * Sanitasi ketat tunggal untuk pratinjau maupun evaluator sandbox:
 * menghapus `<script>`, tag tersemat berbahaya (`<iframe>`, `<object>`, `<embed>`, `<meta refresh>`),
 * event handler inline (`on*=`), skema `javascript:`, dan penutup `</style>`.
 */
export function sanitizeEvaluatorInputs(
  html: string,
  css: string,
): EvaluatorSanitizationResult {
  const hasBlockedScriptTag =
    /<\s*script\b/i.test(html) || /<\s*script\b/i.test(css);
  const hasCssStyleBreakout = /<\/\s*style/i.test(css);
  const noScriptHtml = html
    .replace(SCRIPT_PAIR_RE, "")
    .replace(SCRIPT_STRAY_RE, "");

  let sanitizedCss = css
    .replace(SCRIPT_PAIR_RE, "")
    .replace(SCRIPT_STRAY_RE, "");
  let previousCss = "";
  while (sanitizedCss !== previousCss) {
    previousCss = sanitizedCss;
    sanitizedCss = sanitizedCss
      .replace(/<\/\s*style\b[^>]*>/gi, "")
      .replace(/<\/style/gi, "");
  }

  let hasBlockedUnsafeMarkup = hasBlockedScriptTag || hasCssStyleBreakout;
  let cleanedHtml = noScriptHtml;

  for (const pattern of [EMBEDDED_PAIR_RE, EMBEDDED_TAG_RE, META_REFRESH_RE]) {
    if (pattern.test(cleanedHtml)) {
      hasBlockedUnsafeMarkup = true;
      cleanedHtml = cleanedHtml.replace(pattern, "");
    }
    pattern.lastIndex = 0;
  }

  const attrPass = sanitizeTagAttributes(cleanedHtml);
  if (attrPass.strippedUnsafeAttrs) {
    hasBlockedUnsafeMarkup = true;
  }

  return {
    sanitizedHtml: attrPass.cleaned,
    sanitizedCss,
    hasBlockedScriptTag,
    hasBlockedUnsafeMarkup,
  };
}

/**
 * Alias sanitasi pratinjau aman agar live preview & evaluator berbagi aturan keamanan yang sama.
 */
export function sanitizePreviewInputs(
  html: string,
  css: string,
): EvaluatorSanitizationResult {
  return sanitizeEvaluatorInputs(html, css);
}

/**
 * Merangkai dokumen HTML terisolasi (tanpa script) untuk pratinjau aman di dalam iframe sandbox.
 */
export function buildSafePreviewDocument(
  html: string,
  css = "",
  options: SafePreviewOptions = {},
): string {
  const { theme = "dark", bodyPadding = "14px" } = options;
  const { sanitizedHtml, sanitizedCss } = sanitizePreviewInputs(html, css);

  const background = theme === "light" ? "#F8FAFC" : "#0F172A";
  const foreground = theme === "light" ? "#0F172A" : "#F9FAFB";

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: ${bodyPadding};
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
</body>
</html>`;
}

/**
 * Menganalisis input HTML/CSS playground (panjang maksimal, kondisi kosong, dan blokir script)
 * serta menghasilkan dokumen sandbox siap render.
 */
export function preparePlaygroundPreview(
  html: string,
  css: string,
  options: SafePreviewOptions = {},
): SandboxAnalysisResult {
  const htmlLength = html.length;
  const cssLength = css.length;
  const isEmptyHtml = html.trim().length === 0;
  const exceedsHtmlLimit = htmlLength > MAX_PLAYGROUND_CODE_LENGTH;
  const exceedsCssLimit = cssLength > MAX_PLAYGROUND_CODE_LENGTH;
  const exceedsLimit = exceedsHtmlLimit || exceedsCssLimit;
  const {
    sanitizedHtml,
    sanitizedCss,
    hasBlockedScriptTag,
    hasBlockedUnsafeMarkup,
  } = sanitizePreviewInputs(html, css);

  const srcDoc =
    isEmptyHtml || exceedsLimit
      ? ""
      : buildSafePreviewDocument(sanitizedHtml, sanitizedCss, options);

  return {
    isEmptyHtml,
    htmlLength,
    cssLength,
    exceedsLimit,
    exceedsHtmlLimit,
    exceedsCssLimit,
    hasBlockedScriptTag,
    hasBlockedUnsafeMarkup,
    srcDoc,
  };
}
