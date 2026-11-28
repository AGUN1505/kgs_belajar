import type { NextRequest } from "next/server";
import {
  clearSessionCookie,
  extractSessionToken,
  revokeSessionByToken,
} from "@/lib/server/auth";
import { apiOk, assertSameOrigin } from "@/lib/server/http";
import { prisma } from "@/lib/server/prisma";

export async function POST(request: NextRequest) {
  const csrfError = assertSameOrigin(request);
  if (csrfError) return csrfError;

  const rawToken = extractSessionToken(request);
  if (rawToken) {
    await revokeSessionByToken(rawToken, prisma);
  }

  const response = apiOk({ loggedOut: true });
  clearSessionCookie(response, request);
  return response;
}
