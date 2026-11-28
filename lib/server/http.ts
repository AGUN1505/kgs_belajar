import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { logWarn } from "./logger";

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "INVALID_JSON"
  | "PAYLOAD_TOO_LARGE"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR"
  | "SERVICE_UNAVAILABLE";

export function apiOk<T>(
  data: T,
  init: { status?: number; headers?: HeadersInit } = {},
): NextResponse {
  const headers = new Headers(init.headers);
  if (!headers.has("Cache-Control")) {
    headers.set("Cache-Control", "no-store");
  }

  return NextResponse.json(
    {
      ok: true,
      data,
      meta: {
        timestamp: new Date().toISOString(),
      },
    },
    {
      status: init.status ?? 200,
      headers,
    },
  );
}

export function apiError(
  status: number,
  code: ApiErrorCode,
  message: string,
  details?: Record<string, string[]>,
  extraHeaders?: HeadersInit,
): NextResponse {
  const headers = new Headers(extraHeaders);
  headers.set("Cache-Control", "no-store");

  return NextResponse.json(
    {
      ok: false,
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
    },
    {
      status,
      headers,
    },
  );
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }
  return request.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

function resolveAllowedOrigins(request: Request): Set<string> {
  const allowed = new Set<string>();
  const envOrigin = process.env.APP_ORIGIN?.trim();
  if (envOrigin) {
    try {
      allowed.add(new URL(envOrigin).origin);
    } catch {
      // Abaikan APP_ORIGIN tidak valid
    }
  }

  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host")?.trim();
  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    (request.url.startsWith("https://") ? "https" : "http");

  if (host) {
    allowed.add(`${proto}://${host}`);
    allowed.add(`http://${host}`);
    allowed.add(`https://${host}`);
  }

  try {
    allowed.add(new URL(request.url).origin);
  } catch {
    // Abaikan bila URL relatif
  }

  return allowed;
}

/**
 * Validasi CSRF berbasis Origin / Referer terhadap Host / APP_ORIGIN untuk endpoint mutasi.
 */
export function assertSameOrigin(request: Request): NextResponse | null {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const candidate = origin ?? referer;

  if (!candidate) {
    return null;
  }

  let parsedOrigin: string;
  try {
    parsedOrigin = new URL(candidate).origin;
  } catch {
    logWarn("csrf_invalid_origin", { route: request.url });
    return apiError(403, "FORBIDDEN", "Origin permintaan tidak valid.");
  }

  const allowed = resolveAllowedOrigins(request);
  if (!allowed.has(parsedOrigin)) {
    logWarn("csrf_origin_mismatch", {
      route: request.url,
      parsedOrigin,
    });
    return apiError(
      403,
      "FORBIDDEN",
      "Permintaan ditolak karena asal origin tidak diizinkan.",
    );
  }

  return null;
}

function formatZodIssues(err: ZodError): Record<string, string[]> {
  const grouped: Record<string, string[]> = {};
  for (const issue of err.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_root";
    if (!grouped[key]) {
      grouped[key] = [];
    }
    grouped[key].push(issue.message);
  }
  return grouped;
}

export async function parseJsonBody<T>(
  request: Request,
  schema: ZodType<T>,
  maxBytes = 65_536,
): Promise<
  | { success: true; data: T }
  | { success: false; response: NextResponse }
> {
  const declaredLen = request.headers.get("content-length");
  if (declaredLen) {
    const num = Number.parseInt(declaredLen, 10);
    if (!Number.isNaN(num) && num > maxBytes) {
      return {
        success: false,
        response: apiError(
          413,
          "PAYLOAD_TOO_LARGE",
          "Ukuran payload melebihi batas yang diizinkan.",
        ),
      };
    }
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return {
      success: false,
      response: apiError(400, "INVALID_JSON", "Body permintaan tidak dapat dibaca."),
    };
  }

  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    return {
      success: false,
      response: apiError(
        413,
        "PAYLOAD_TOO_LARGE",
        "Ukuran payload melebihi batas yang diizinkan.",
      ),
    };
  }

  let parsedRaw: unknown;
  try {
    parsedRaw = rawText.trim().length === 0 ? {} : JSON.parse(rawText);
  } catch {
    return {
      success: false,
      response: apiError(
        400,
        "INVALID_JSON",
        "Format JSON tidak valid. Periksa sintaks permintaanmu.",
      ),
    };
  }

  const checked = schema.safeParse(parsedRaw);
  if (!checked.success) {
    const details = formatZodIssues(checked.error);
    const firstMsg =
      checked.error.issues[0]?.message ?? "Data masukan belum memenuhi aturan validasi.";
    return {
      success: false,
      response: apiError(400, "VALIDATION_ERROR", firstMsg, details),
    };
  }

  return { success: true, data: checked.data };
}
