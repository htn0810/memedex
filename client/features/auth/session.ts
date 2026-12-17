import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import type { ApiResult } from "@/features/auth/api/client";
import { refreshTokens } from "@/features/auth/api/endpoint";
import { findSetCookie } from "@/features/auth/api/set-cookie";
import { SESSION_COOKIES } from "@/features/auth/session-cookies";
import type { SignInResponse } from "@/features/auth/types/api";

export { SESSION_COOKIES };

/** Refresh this long before expiry, so the token can't lapse halfway through a render. */
const REFRESH_EARLY_MS = 30_000;

export type IssuedSession = {
  accessToken: string;
  accessMaxAge: number;
  refreshToken: string;
  refreshMaxAge: number;
};

type CookieOptions = { httpOnly: true; secure: true; sameSite: "lax"; path: "/"; maxAge: number };

/** Matches both cookies() in server actions and NextResponse.cookies in the proxy. */
type CookieWriter = {
  set(name: string, value: string, options: CookieOptions): unknown;
  delete(name: string): unknown;
};

const cookieOptions = (maxAge: number): CookieOptions => ({ httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge });

/** Null when a 2xx token response lacks the refresh cookie: a broken backend contract, handled like an outage. */
export function toSession(result: Extract<ApiResult<SignInResponse>, { ok: true }>): IssuedSession | null {
  const refresh = findSetCookie(result.setCookies, SESSION_COOKIES.refresh);
  if (!refresh?.maxAge) return null;

  return {
    accessToken: result.data.accessToken,
    accessMaxAge: result.data.expiresIn,
    refreshToken: refresh.value,
    refreshMaxAge: refresh.maxAge,
  };
}

export function writeSession(store: CookieWriter, session: IssuedSession) {
  const expiresAt = Date.now() + session.accessMaxAge * 1000;
  store.set(SESSION_COOKIES.access, session.accessToken, cookieOptions(session.accessMaxAge));
  store.set(SESSION_COOKIES.expiresAt, String(expiresAt), cookieOptions(session.accessMaxAge));
  store.set(SESSION_COOKIES.refresh, session.refreshToken, cookieOptions(session.refreshMaxAge));
}

export function clearSession(store: CookieWriter) {
  store.delete(SESSION_COOKIES.access);
  store.delete(SESSION_COOKIES.expiresAt);
  store.delete(SESSION_COOKIES.refresh);
}

export function needsRefresh(request: NextRequest): boolean {
  const { cookies } = request;
  if (!cookies.has(SESSION_COOKIES.refresh)) return false;

  // Prefetches fire in parallel with the navigation: refreshing in each would replay one rotated token and trip reuse detection.
  if (request.headers.has("next-router-prefetch")) return false;

  const expiresAt = Number(cookies.get(SESSION_COOKIES.expiresAt)?.value);
  return !cookies.has(SESSION_COOKIES.access) || !Number.isFinite(expiresAt) || expiresAt - Date.now() < REFRESH_EARLY_MS;
}

export async function refreshSession(request: NextRequest): Promise<NextResponse> {
  const refreshToken = request.cookies.get(SESSION_COOKIES.refresh)?.value;
  if (!refreshToken) return NextResponse.next();

  // Navigations send no Origin header, so we state our own. Behind a reverse proxy nextUrl.origin can be an internal
  // host the backend doesn't allow-list, hence APP_ORIGIN (the public origin) when it is set.
  const result = await refreshTokens(refreshToken, process.env.APP_ORIGIN ?? request.nextUrl.origin);
  const session = result.ok ? toSession(result) : null;

  if (!session) {
    // Backend down: keep the session and retry on the next request rather than logging everyone out.
    if (!result.ok && result.problem.code === "unavailable") return NextResponse.next();

    // Expired, revoked or reused refresh token: sign out for this render and in the browser.
    request.cookies.delete(SESSION_COOKIES.access);
    request.cookies.delete(SESSION_COOKIES.expiresAt);
    request.cookies.delete(SESSION_COOKIES.refresh);
    const response = NextResponse.next({ request: { headers: request.headers } });
    clearSession(response.cookies);
    return response;
  }

  // Request cookies: this render already sees the new token. Response cookies: the browser keeps it.
  request.cookies.set(SESSION_COOKIES.access, session.accessToken);
  request.cookies.set(SESSION_COOKIES.refresh, session.refreshToken);
  const response = NextResponse.next({ request: { headers: request.headers } });
  writeSession(response.cookies, session);

  return response;
}
