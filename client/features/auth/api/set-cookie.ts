import "server-only";

export type ParsedSetCookie = { value: string; maxAge?: number };

/** Reads one cookie out of the backend's Set-Cookie headers (from Headers.getSetCookie(), one entry per cookie). */
export function findSetCookie(setCookies: string[], name: string): ParsedSetCookie | undefined {
  for (const header of setCookies) {
    const [pair, ...attributes] = header.split(";").map((part) => part.trim());
    const separator = pair.indexOf("=");
    if (separator < 0 || pair.slice(0, separator) !== name) continue;

    // Max-Age, not Expires: relative, so clock skew between the two servers doesn't matter.
    const maxAge = attributes.find((a) => a.toLowerCase().startsWith("max-age="));
    return {
      value: pair.slice(separator + 1),
      maxAge: maxAge ? Number(maxAge.slice("max-age=".length)) : undefined,
    };
  }
  return undefined;
}
