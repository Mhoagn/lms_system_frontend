import type { Role } from "./api";

export function homeFor(role: Role): string {
  return role === "ADMIN" ? "/admin/invites" : "/courses";
}

/** Only accepts paths on this site, so a login link cannot send people somewhere else. */
export function safeNext(next: string | null): string | null {
  if (!next || !next.startsWith("/")) {
    return null;
  }
  try {
    const base = "https://this-site.invalid";
    const url = new URL(next, base);
    return url.origin === base ? url.pathname + url.search : null;
  } catch {
    return null;
  }
}
