import { NextResponse, type NextRequest } from "next/server";
import { needsRefresh, refreshSession, SESSION_COOKIES } from "@/features/auth/session";

const PRIVATE_ROUTES = ["/me"];
const GUEST_ONLY_ROUTES = ["/auth/sign-in", "/auth/sign-up"];

const matches = (path: string, routes: string[]): boolean =>
  routes.some((route) => path === route || path.startsWith(`${route}/`));

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  // Optimistic: the cookie may be stale. Pages and actions still verify with requireUser().
  const signedIn = request.cookies.has(SESSION_COOKIES.refresh);

  if (!signedIn && matches(pathname, PRIVATE_ROUTES)) {
    const url = new URL("/auth/sign-in", request.url);
    url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }

  if (signedIn && matches(pathname, GUEST_ONLY_ROUTES)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return needsRefresh(request) ? refreshSession(request) : NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|svg|webp|gif)$).*)"],
};
