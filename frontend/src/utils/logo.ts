/**
 * Derives a company domain (using an explicit website URL only if it matches the
 * company name or when companyName is blank) and returns a high-res favicon URL.
 */
export function getAutoLogoUrl(companyName: string, website?: string): string {
  const trimmedName = (companyName || '').trim().toLowerCase();
  const words = trimmedName
    .replace(/\b(inc|llc|ltd|corp|corporation|pvt|limited|co)\b\.?/gi, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  const initials = words.map((w) => w[0]).join('');

  const rawSite = (website || '').trim();
  if (rawSite) {
    try {
      const normalized = /^https?:\/\//i.test(rawSite) ? rawSite : `https://${rawSite}`;
      const host = new URL(normalized).hostname.replace(/^www\./i, '').toLowerCase();
      const siteMatchesName =
        !trimmedName ||
        words.some((w) => w.length >= 3 && host.includes(w)) ||
        (initials.length >= 2 && host.includes(initials));

      if (host && host.includes('.') && siteMatchesName) {
        return `https://www.google.com/s2/favicons?domain=${host}&sz=128`;
      }
    } catch {
      // Fall back to companyName below
    }
  }

  if (!trimmedName) return '';

  // Preserve explicit domain if user typed e.g. "linear.app"
  if (/^[a-z0-9-]+\.[a-z]{2,}$/i.test(trimmedName)) {
    return `https://www.google.com/s2/favicons?domain=${trimmedName}&sz=128`;
  }

  const cleaned = words.join('');
  return cleaned ? `https://www.google.com/s2/favicons?domain=${cleaned}.com&sz=128` : '';
}
