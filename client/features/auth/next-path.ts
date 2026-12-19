const SAME_ORIGIN = "http://memedex.internal";

/** Keeps `?next=` on this site: "//evil.com" and "/\evil.com" resolve to another origin and fall back to "/". */
export function safeNextPath(value: string | undefined): string {
  if (!value?.startsWith("/")) return "/";
  try {
    const url = new URL(value, SAME_ORIGIN);
    return url.origin === SAME_ORIGIN ? `${url.pathname}${url.search}${url.hash}` : "/";
  } catch {
    return "/";
  }
}
