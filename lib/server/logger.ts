type LogLevel = "info" | "warn" | "error";

const REDACTED_KEYS = new Set([
  "password",
  "passwordhash",
  "cookie",
  "set-cookie",
  "token",
  "tokenhash",
  "authorization",
  "secret",
  "auth_secret",
  "database_url",
  "htmlcode",
  "csscode",
]);

function redactValue(value: unknown, depth = 0): unknown {
  if (depth > 4) {
    return "[TRUNCATED]";
  }
  if (value === null || value === undefined) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactValue(item, depth + 1));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (REDACTED_KEYS.has(k.toLowerCase())) {
        out[k] = "[REDACTED]";
      } else {
        out[k] = redactValue(v, depth + 1);
      }
    }
    return out;
  }
  return value;
}

function writeStructuredLog(
  level: LogLevel,
  event: string,
  meta: Record<string, unknown> = {},
): void {
  if (process.env.NODE_ENV === "test") {
    return;
  }

  const payload = {
    timestamp: new Date().toISOString(),
    level,
    event,
    ...(redactValue(meta) as Record<string, unknown>),
  };

  const line = JSON.stringify(payload);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.info(line);
  }
}

export function logInfo(event: string, meta?: Record<string, unknown>): void {
  writeStructuredLog("info", event, meta);
}

export function logWarn(event: string, meta?: Record<string, unknown>): void {
  writeStructuredLog("warn", event, meta);
}

export function logError(event: string, meta?: Record<string, unknown>): void {
  writeStructuredLog("error", event, meta);
}
