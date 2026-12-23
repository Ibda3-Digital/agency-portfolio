import { getDomain } from "tldts";

/**
 * The registrable domain (eTLD+1, Public Suffix List incl. private suffixes such as vercel.app or github.io),
 * or the bare hostname for IP literals and hosts the list can't place.
 */
export function registrableDomain(host: string): string {
  const h = host.toLowerCase().replace(/\.$/, "");
  return getDomain(h, { allowPrivateDomains: true }) ?? h;
}

/** Do two URLs belong to the same website? www/subdomains and paths don't matter; another registrable domain does. */
export function sameSite(a: string, b: string): boolean {
  try {
    return registrableDomain(new URL(a).hostname) === registrableDomain(new URL(b).hostname);
  } catch {
    return false;
  }
}
