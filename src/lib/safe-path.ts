const HOME = "/devices";

/** The page to open after sign-in. Anything that is not a path on this site becomes the landing page. */
export function safePath(next: unknown): string {
  if (typeof next !== "string" || !next.startsWith("/")) return HOME;
  const base = "http://internal";
  let url: URL;
  try {
    url = new URL(next, base);
  } catch {
    return HOME;
  }
  // "/.//host" normalises to "//host", which browsers treat as another site.
  if (url.origin !== base || url.pathname.startsWith("//")) return HOME;
  return url.pathname + url.search;
}
