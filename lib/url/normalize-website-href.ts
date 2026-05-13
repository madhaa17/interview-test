/**
 * Canonical URL prefix for externally displayed websites.
 */

export function normalizeWebsiteHref(site: string): string {
  const trimmed = site.trim();
  if (!trimmed) return "";
  return trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
}
