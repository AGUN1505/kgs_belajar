import crypto from "node:crypto";
import type { NextResponse } from "next/server";
import { apiError } from "./http";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "kgs_session";
export const SESSION_TTL_DAYS = 14;

const SCRYPT_N = 16_384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEYLEN = 64;

export interface AuthenticatedSession {
  sessionId: string;
  user: {
    id: string;
    email: string;
    role: string;
  };
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Meng-hash password memakai Node built-in `crypto.scrypt` + 16-byte random salt.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(
      password,
      salt,
      SCRYPT_KEYLEN,
      { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P },
      (err, key) => {
        if (err) reject(err);
        else resolve(key);
      },
    );
  });

  return `scrypt:${salt}:${derivedKey.toString("hex")}`;
}

/**
 * Memverifikasi password secara constant-time menggunakan `crypto.timingSafeEqual`.
 */
export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }

  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) {
    return false;
  }

  let expectedBuffer: Buffer;
  try {
    expectedBuffer = Buffer.from(hashHex, "hex");
  } catch {
    return false;
  }

  const derivedKey = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(
      password,
      salt,
      expectedBuffer.length,
      { N: SCRYPT_N, r: SCRYPT_R, p: SCRYPT_P },
      (err, key) => {
        if (err) reject(err);
        else resolve(key);
      },
    );
  });

  if (derivedKey.length !== expectedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(derivedKey, expectedBuffer);
}

export function hashSessionToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

function shouldUseSecureCookie(request?: Request): boolean {
  if (request) {
    const forwardedProto = request.headers
      .get("x-forwarded-proto")
      ?.split(",")[0]
      ?.trim();
    if (forwardedProto) {
      return forwardedProto === "https";
    }
    if (request.url.startsWith("https://")) {
      return true;
    }
    if (request.url.startsWith("http://")) {
      return false;
    }
  }
  return Boolean(process.env.APP_ORIGIN?.startsWith("https://"));
}

export function extractSessionToken(request: Request): string | null {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) {
    return null;
  }

  const pairs = cookieHeader.split(";");
  for (const pair of pairs) {
    const eqIndex = pair.indexOf("=");
    if (eqIndex === -1) continue;
    const key = pair.slice(0, eqIndex).trim();
    if (key === SESSION_COOKIE_NAME) {
      const value = pair.slice(eqIndex + 1).trim();
      if (!value) return null;
      try {
        return decodeURIComponent(value);
      } catch {
        return value;
      }
    }
  }

  return null;
}

export async function createUserSession(
  userId: string,
  db = prisma,
): Promise<{ token: string; expiresAt: Date }> {
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(
    Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  );

  await db.session.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
    },
  });

  return { token, expiresAt };
}

export async function revokeSessionByToken(
  rawToken: string,
  db = prisma,
): Promise<void> {
  const tokenHash = hashSessionToken(rawToken);
  await db.session.deleteMany({
    where: { tokenHash },
  });
}

export function attachSessionCookie(
  response: NextResponse,
  token: string,
  expiresAt: Date,
  request?: Request,
): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: shouldUseSecureCookie(request),
    expires: expiresAt,
  });
}

export function clearSessionCookie(
  response: NextResponse,
  request?: Request,
): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: shouldUseSecureCookie(request),
    maxAge: 0,
  });
}

export async function getSessionFromRequest(
  request: Request,
  db = prisma,
): Promise<AuthenticatedSession | null> {
  const rawToken = extractSessionToken(request);
  if (!rawToken) {
    return null;
  }

  const tokenHash = hashSessionToken(rawToken);
  const record = await db.session.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          role: true,
        },
      },
    },
  });

  if (!record) {
    return null;
  }

  if (record.expiresAt <= new Date()) {
    await db.session
      .delete({ where: { id: record.id } })
      .catch(() => undefined);
    return null;
  }

  return {
    sessionId: record.id,
    user: record.user,
  };
}

export async function requireSession(
  request: Request,
  db = prisma,
): Promise<
  | { session: AuthenticatedSession }
  | { response: NextResponse }
> {
  const session = await getSessionFromRequest(request, db);
  if (!session) {
    return {
      response: apiError(
        401,
        "UNAUTHORIZED",
        "Silakan masuk terlebih dahulu untuk mengakses data ini.",
      ),
    };
  }
  return { session };
}

export async function requireAdmin(
  request: Request,
  db = prisma,
): Promise<
  | { session: AuthenticatedSession }
  | { response: NextResponse }
> {
  const auth = await requireSession(request, db);
  if ("response" in auth) {
    return auth;
  }

  if (auth.session.user.role !== "ADMIN") {
    return {
      response: apiError(
        403,
        "FORBIDDEN",
        "Akses ditolak. Diperlukan hak akses admin.",
      ),
    };
  }

  return auth;
}
