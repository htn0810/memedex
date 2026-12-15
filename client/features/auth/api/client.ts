// Build fails if a client module imports this: AUTH_SERVICE_URL (no NEXT_PUBLIC_) would be undefined in the browser.
import "server-only";
import { AUTH_PROBLEM_CODES, type AuthProblem, type ProblemDetail } from "@/features/auth/types/api";

const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL ?? "http://localhost:8080";
const TIMEOUT_MS = 5_000;

export type ApiResult<T, Field extends string = string> =
  | { ok: true; data: T, setCookies: string[] }
  | { ok: false; problem: AuthProblem<Field> };

export async function postJson<T, Field extends string = string>(
  path: string,
  body: unknown,
  extraHeaders: Record<string, string> = {},
): Promise<ApiResult<T, Field>> {
  let response: Response;
  try {
    response = await fetch(`${AUTH_SERVICE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json, application/problem+json", ...extraHeaders },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    // Never log `body`: it can hold a password.
    console.error(`[auth-api] POST ${path} failed before a response`, error);
    return { ok: false, problem: { code: "unavailable" } };
  }

  if (response.ok) {
    // 202 from resend and 204 from verify have no body.
    const text = await response.text();
    return { ok: true, data: (text ? JSON.parse(text) : undefined) as T, setCookies: response.headers.getSetCookie() };
  }

  return { ok: false, problem: await readProblem<Field>(path, response) };
}

export async function getJson<T>(path: string, accessToken: string): Promise<ApiResult<T>> {
  let response: Response;
  try {
    response = await fetch(`${AUTH_SERVICE_URL}${path}`, {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json, application/problem+json" },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    console.error(`[auth-api] GET ${path} failed before a response`, error);
    return { ok: false, problem: { code: "unavailable" } };
  }
  if (!response.ok) return { ok: false, problem: await readProblem(path, response) };
  return { ok: true, data: (await response.json()) as T, setCookies: [] };
}

async function readProblem<Field extends string>(path: string, response: Response): Promise<AuthProblem<Field>> {
  if (response.status >= 500) {
    console.error(`[auth-api] POST ${path} → ${response.status}`);
    return { code: "unavailable" };
  }

  const body: unknown = await response.json().catch(() => undefined);
  if (isKnownProblem(body)) {
    return body as ProblemDetail<Field>;
  }

  console.warn(`[auth-api] POST ${path} → ${response.status} without a known problem code`);
  return { code: "unexpected" };
}

function isKnownProblem(body: unknown): body is ProblemDetail {
  return (
    typeof body === "object" &&
    body !== null &&
    "code" in body &&
    (AUTH_PROBLEM_CODES as readonly unknown[]).includes(body.code)
  );
}
